---
layout: post
title: "s20：Comprehensive Agent——机制很多，循环一个"
description: "\"机制很多，循环一个。\" ——工具、权限、记忆、任务、团队、插件都挂在同一个 while True 上。"
author: sal
categories: agent
date: 2026-08-11 23:39:00 +0800
---

# s20：Comprehensive Agent——机制很多，循环一个

> "机制很多，循环一个。" ——工具、权限、记忆、任务、团队、插件都挂在同一个 while True 上。

## 问题

前 19 章每章只加一个机制。这样适合学习，但真实 Agent 不会只带一个机制运行。

一个能长期工作的 coding agent 需要同时拥有：工具分发和权限边界、hooks 扩展点、todo 计划和任务图、技能和记忆、压缩和错误恢复、后台任务和 cron 调度、团队协作和自治认领、worktree 隔离、MCP 外部工具接入。

难点不是把功能堆起来，而是看清楚它们都挂在循环的哪个位置。

## 解决方案

S20 不是再发明一个新机制，而是把前面的教学组件合成一个完整 harness：

```text
用户输入
  → UserPromptSubmit hooks
  → cron/background 通知注入
  → context compact
  → memory + skills + MCP 状态组装 system prompt
  → LLM (with error recovery)
  → 没有 tool_use?
      是 → Stop hooks → 返回
      否 → PreToolUse hooks + permission
          → TOOL_HANDLERS / MCP handlers / background dispatch
          → PostToolUse hooks
          → tool_result / task_notification 回 messages
          → 下一轮
```

循环本身仍然是同一个结构：调用模型，检查响应，执行工具，追加结果。

## 组件在循环中的位置

| 位置 | 组件 | 作用 |
|------|------|------|
| 用户输入前后 | UserPromptSubmit hooks | 记录、注入、审计 |
| LLM 前 | cron queue | 定时触发的 prompt 注入 |
| LLM 前 | background notifications | 后台任务完成通知 |
| LLM 前 | compaction pipeline | 四级压缩 |
| LLM 前 | memory / skills / MCP state | 组装 system prompt |
| LLM 调用 | error recovery | 429/529 重试、max_tokens 升级 |
| 工具执行前 | PreToolUse hooks + permission | 拦截危险命令 |
| 工具分发 | assemble_tool_pool | 组装内置+MCP 工具 |
| 工具执行时 | background dispatch | 慢操作放后台线程 |
| 工具执行后 | PostToolUse hooks | 大输出告警、日志 |
| 停止时 | Stop hooks | 统计、清理、审计 |

## code.py 包含什么

### 工具与分发

内置工具池包含 27 个工具：

```
bash, read_file, write_file, edit_file, glob
todo_write, task, load_skill, compact
create_task, list_tasks, get_task, claim_task, complete_task
schedule_cron, list_crons, cancel_cron
spawn_teammate, send_message, check_inbox
request_shutdown, request_plan, review_plan
create_worktree, remove_worktree, keep_worktree
connect_mcp
```

`assemble_tool_pool()` 每轮组装：`BUILTIN_TOOLS + connected MCP tools`。

### 权限和 hooks

权限作为 PreToolUse hook，不写死在工具执行行里。log、审计挂在同一个 hook 点上。

### 计划与任务

同时保留两层计划：
- `todo_write`：当前会话内的轻量计划（内存）
- task graph：跨会话、可依赖、可认领的任务文件（`.tasks/task_*.json`）

### 子 Agent 与团队

两种 delegation：
- `task`：一次性 subagent，独立 messages[]，只返回最终摘要
- `spawn_teammate`：持久队友线程，能 idle 轮询任务板并自动认领

### 记忆、技能和 prompt

`assemble_system_prompt(context)` 每轮组装：身份、工具、workspace、skills catalog、`.memory/MEMORY.md`、已连接 MCP server。

技能只在 system prompt 里放目录，完整内容通过 `load_skill` 按需加载。

### 压缩和恢复

LLM 前跑压缩管线：`tool_result_budget → snip → micro → compact_history`。

调用模型时包一层恢复：429 退避、529 退避+切换模型、max_tokens 升级+续写、prompt too long compact 重试。

### 后台和 cron

慢 bash 操作不阻塞主循环：后台线程执行 → 完成后注入 task_notification。

cron 调度器独立 daemon thread 每秒检查一次。CLI 监听 cron_queue，命中后主动注入并运行。

### worktree 与 MCP

worktree 负责目录隔离，MCP 负责外部能力接入。

## 对比 s19

| 组件 | s19 | s20 |
|------|-----|-----|
| 工具池 | 内置 + MCP | 内置 + MCP，补齐 s01-s18 所有工具 |
| 权限 | 教学省略 | PreToolUse hook 中执行 |
| hooks | 省略 | 全部四个事件 |
| todo/skill/compact/cron | 省略 | 全部补齐 |

## 试一下

```sh
python s20_comprehensive/code.py
```

试试：
1. `Create a todo list for inspecting this repo, then list Python files`
2. `Connect to the docs MCP server and search for agent loop`
3. `Create two tasks, create worktrees, spawn alice and bob`
4. `Remind me of the meeting in 3 minutes`
5. `Run npm install in the background and continue reading README.md`

观察：
- 工具调用前是否经过 hooks/permission
- `connect_mcp` 后下一轮是否出现 MCP 工具
- 慢操作是否返回 background placeholder
- 到点是不是自动提醒
- 队友是否提交 plan 并在 approval 前暂停
- plan 批准后队友是否能认领任务
- worktree 绑定后队友是否切到对应目录

---

## 结束亦是开始

从 s01 到 s20，代码表面越来越复杂，但核心始终没变：

```python
while True:
    response = LLM(messages, tools)
    if not has_tool_use(response.content):
        return
    results = execute_tools(response.content)
    messages.append(tool_results)
```

Claude Code 的复杂性不是"另一个 agent 大脑"，而是一个成熟 harness 的复杂性。

**模型负责判断和行动选择。Harness 负责把环境、工具、权限、记忆、团队和外部能力组织好。**

机制很多，循环一个。

这就是从 0 到 1 实现一个 coding agent 的完整旅程。
