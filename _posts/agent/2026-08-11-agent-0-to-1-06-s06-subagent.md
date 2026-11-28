---
layout: post
title: "s06：Subagent——大任务拆小，干净上下文"
description: "\"大任务拆小，每个小任务干净的上下文。\" ——Subagent 用独立 messages[]，不污染主对话。"
author: sal
categories: agent
date: 2026-08-11 23:53:00 +0800
---

# s06：Subagent——大任务拆小，干净上下文

> "大任务拆小，每个小任务干净的上下文。" ——Subagent 用独立 messages[]，不污染主对话。

## 问题

Agent 在修一个 bug。它读了 30 个文件来追踪调用链，聊了 60 轮。messages 列表涨到 120 条，其中大部分是"追踪调用链"的中间过程，和"修 bug"这个最终目标无关。

这些中间过程占着上下文位置，让 Agent 越来越"健忘"——它记不住最初的问题是什么。

换个角度：你修 bug 的时候会"开一个新终端"来追踪调用链。追踪完了，终端关掉，结果写进笔记，回到原来的终端继续修 bug。Agent 也需要这个能力。

## 解决方案

新增 `task` 工具。调用它时，spawn 一个子 Agent，拥有全新的 `messages[]`，跑自己的循环，结束后只把摘要文本回传给主 Agent。

中间的对话上下文被丢弃，但文件系统的副作用（写文件、改文件、跑命令）保留。

三个关键设计决策：

| 决策 | 选择 | 原因 |
|------|------|------|
| 上下文隔离 | 全新 `messages[]` | 子 Agent 的中间过程不污染主 Agent |
| 只回传结论 | `extract_text(last_message)` | 不回传整个 messages 列表 |
| 禁止递归 | 子 Agent 无 task 工具 | 防止子 Agent 再 spawn 子 Agent |
| 安全不跳过 | 子 Agent 也走 PreToolUse hook | 上下文隔离不代表权限隔离 |

## 工作原理

```python
def spawn_subagent(description: str) -> str:
    # 子 Agent 的工具：基础工具，但没有 task（禁止递归）
    sub_tools = [
        {"name": "bash", ...}, {"name": "read_file", ...},
        {"name": "write_file", ...}, {"name": "edit_file", ...},
        {"name": "glob", ...},
    ]
    messages = [{"role": "user", "content": description}]  # 全新 messages[]

    for _ in range(30):  # 安全限制
        response = client.messages.create(
            model=MODEL, system=SUB_SYSTEM,
            messages=messages, tools=sub_tools, max_tokens=8000,
        )
        messages.append({"role": "assistant", "content": response.content})
        if response.stop_reason != "tool_use":
            break
        results = []
        for block in response.content:
            if block.type == "tool_use":
                blocked = trigger_hooks("PreToolUse", block)
                if blocked:
                    results.append({... "content": str(blocked)})
                    continue
                handler = SUB_HANDLERS.get(block.name)
                output = handler(**block.input) if handler else f"Unknown"
                trigger_hooks("PostToolUse", block, output)
                results.append({... "content": output})
        messages.append({"role": "user", "content": results})

    # 只返回最后的文本结论
    return extract_text(messages[-1]["content"])
```

主 Agent 调用时跟调其他工具一样：

```python
TOOL_HANDLERS["task"] = spawn_subagent
```

## 对比上一章

| 组件 | s05 | s06 |
|------|-----|-----|
| 工具数量 | 6 | 7 (+task) |
| 上下文隔离 | 全部在主对话中 | 子 Agent 用全新的 messages[] |
| 循环 | 不变 | dispatch 不变，子 Agent 有独立 SUB_SYSTEM 和 hook 保护的循环 |

## 试一下

```sh
python s06_subagent/code.py
```

试试：
1. `Use a subtask to find what testing framework this project uses`
2. `Delegate: read all .py files and summarize what each one does`

观察：是否出现 `[Subagent spawned]` / `[Subagent done]`？主 Agent 最后是否只继续处理子 Agent 返回的摘要？

## 接下来

Agent 现在能拆任务了。但每个任务需要的知识不一样：改前端需要 React 规范，写 SQL 需要表结构。这些知识全塞进 system prompt，上下文直接爆了。

s07 Skill Loading → 技能按需注入，不在 system prompt 里堆文档。用到的时候才加载。
