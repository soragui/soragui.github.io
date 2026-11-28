---
layout: post
title: "s15：Agent Teams——一个搞不定，组队来"
description: "\"一个搞不定，组队来。\" ——文件收件箱 + 队友线程，多 Agent 协作。"
author: sal
categories: agent
date: 2026-08-11 23:44:00 +0800
---

# s15：Agent Teams——一个搞不定，组队来

> "一个搞不定，组队来。" ——文件收件箱 + 队友线程，多 Agent 协作。

## 问题

"重构整个后端"涉及认证模块、数据库层、API 路由、测试。一个 Agent 在修 API 路由时，认证模块的细节已经不在上下文里了。上下文窗口就那么大，单个 Agent 的注意力覆盖不了所有模块。

s06 的子 Agent 是临时工，叫来干一件事就走了。但重构后端需要能通信、能协作的队友。

## 子 Agent vs 队友

| | s06 子 Agent | s15 队友 |
|---|---|---|
| 生命周期 | 一次性，用完销毁 | 多轮（可 idle loop） |
| 通信 | 只回传结论 | 异步收件箱，随时通信 |
| 上下文 | 完全隔离 | 通过消息共享信息 |
| 数量 | 一个主 Agent + 偶尔子 Agent | 一个 Lead + 多个队友 |

## 解决方案

新增三样：
- **MessageBus**：文件收件箱（每个 Agent 一个 `.jsonl` 邮箱）
- **spawn_teammate_thread**：启动队友线程
- **inbox 注入**：Lead 接收队友消息并注入 history

## 工作原理

### MessageBus: 文件收件箱

每个 Agent（Lead 和队友）有一个 `.jsonl` 邮箱。发消息 = 往对方的文件里 append 一行 JSON。读消息 = 读文件 + 删除（消费式）：

```python
class MessageBus:
    def send(self, from_agent: str, to_agent: str,
             content: str, msg_type: str = "message"):
        msg = {"from": from_agent, "to": to_agent,
               "content": content, "type": msg_type, "ts": time.time()}
        inbox = MAILBOX_DIR / f"{to_agent}.jsonl"
        with open(inbox, "a") as f:
            f.write(json.dumps(msg) + "\n")

    def read_inbox(self, agent: str) -> list[dict]:
        inbox = MAILBOX_DIR / f"{agent}.jsonl"
        if not inbox.exists():
            return []
        msgs = [json.loads(line) for line in inbox.read_text().splitlines()]
        inbox.unlink()  # 消费式：读完删除
        return msgs
```

为什么用文件而不是内存队列？直观、跨线程可观察。

### spawn_teammate_thread: 启动队友

Lead 调用 `spawn_teammate` 工具启动一个队友。队友跑在自己的 daemon 线程里：

```python
def spawn_teammate_thread(name: str, role: str, prompt: str) -> str:
    system = f"You are '{name}', a {role}. Use tools to complete tasks."

    def run():
        messages = [{"role": "user", "content": prompt}]
        sub_tools = [bash, read_file, write_file, send_message]
        for _ in range(10):  # 最多 10 轮
            inbox = BUS.read_inbox(name)
            if inbox:
                messages.append({"role": "user",
                    "content": f"<inbox>{json.dumps(inbox)}</inbox>"})
            response = client.messages.create(
                model=MODEL, system=system, messages=messages[-20:],
                tools=sub_tools, max_tokens=8000)
            # ... 执行工具
        BUS.send(name, "lead", summary, "result")

    threading.Thread(target=run, daemon=True).start()
```

关键设计：
- **队友有简化工具集**：bash、read、write、send_message
- **限 10 轮**：防止队友无限循环
- **完成后自动汇报**：把最终结果发到 Lead 的收件箱

### Lead 的 inbox 注入

每轮主循环结束后检查收件箱，队友发来的消息注入到 history：

```python
inbox = BUS.read_inbox("lead")
if inbox:
    inbox_text = "\n".join(
        f"From {m['from']}: {m['content'][:200]}" for m in inbox)
    history.append({"role": "user",
                    "content": f"[Inbox]\n{inbox_text}"})
```

## 完整流程

```
1. Lead: "搭建后端——组队吧"
2. Lead → spawn_teammate("alice", "backend dev", "创建数据库 schema")
3. Lead → spawn_teammate("bob", "frontend dev", "写 API 客户端")
4. alice 线程 → LLM 调用 → bash "python manage.py migrate"
5. bob 线程 → LLM 调用 → write_file("client.ts", ...)
6. alice 完成 → BUS.send("alice", "lead", "Schema done")
7. bob 完成 → BUS.send("bob", "lead", "Client written")
8. Lead 下轮循环 → inbox 注入 history → LLM 看到两队队友的结果
```

两个队友并行工作。

## 对比上一章

| 组件 | s14 | s15 |
|------|-----|-----|
| Agent 数量 | 1 | 1 Lead + N 队友线程 |
| 通信 | 无 | MessageBus + .mailboxes/*.jsonl |
| Lead 工具 | 11 | 14 (+spawn_teammate, send_message, check_inbox) |
| 队友工具 | — | bash, read_file, write_file, send_message (4) |

## 试一下

```sh
python s15_agent_teams/code.py
```

试试：
1. `Spawn alice as a backend developer. Ask her to create schema.sql.`
2. `Check your inbox for alice's result.`

观察：`.mailboxes/` 目录下的 JSONL 文件长什么样？队友完成后 Lead 的 inbox 有没有注入到 history？

## 接下来

队友能干活、能通信。但如果 Lead 想让 Alice 关机，直接杀线程会留下写到一半的文件。需要一个体面的关机协议。

s16 Team Protocols → 关机握手与消息约定。
