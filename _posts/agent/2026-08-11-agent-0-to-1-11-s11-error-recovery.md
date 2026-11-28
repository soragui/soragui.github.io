---
layout: post
title: "s11：Error Recovery——错误不是结束，是重试的开始"
description: "\"错误不是终点，是重试的起点。\" ——升级 token、压缩上下文、切换模型。"
author: sal
categories: agent
date: 2026-08-11 23:48:00 +0800
---

# s11：Error Recovery——错误不是结束，是重试的开始

> "错误不是终点，是重试的起点。" ——升级 token、压缩上下文、切换模型。

## 问题

Agent 跑着跑着报错了：

```
Error: 529 overloaded
```

Agent 崩溃了。它没有重试，没有换模型，没有减少上下文——直接崩溃。

生产环境中 API 错误是常态。三种最常见的故障模式：

| 模式 | 触发 | 现象 |
|------|------|------|
| 输出截断 | `max_tokens` | 模型话说一半 token 用完了 |
| 上下文超限 | `prompt_too_long` | 压缩后还是太长 |
| 临时故障 | 429 / 529 | 限流、过载 |

一个不处理错误的 Agent 就像一个一碰就熄火的车。

## 解决方案

LLM 调用包裹在 try/except 里，根据错误类型走不同的恢复路径。

三种恢复模式：

| 模式 | 触发 | 恢复动作 |
|------|------|---------|
| 输出截断 | `max_tokens` | 升级 8K→64K / 续写提示 |
| 上下文超限 | `prompt_too_long` | reactive compact → 重试 |
| 临时故障 | 429 / 529 | 指数退避 + 抖动，连续 529 可切换模型 |

## 工作原理

### 路径 1: 输出被截断

模型话说一半，`max_tokens` 用完了。

第一次发生：直接把 `max_tokens` 从 8K 升级到 64K，重试同一请求（不追加截断输出到 messages）。如果 64K 还是不够，才保存截断输出并注入续写提示让模型接着刚才的话继续说，最多 3 次：

```python
if response.stop_reason == "max_tokens":
    # First escalation: retry same request with more tokens
    if not state.has_escalated:
        max_tokens = 64000
        state.has_escalated = True
        continue  # messages unchanged
    # 64K still truncated: continuation prompt
    messages.append({"role": "assistant", "content": response.content})
    if state.recovery_count < 3:
        messages.append({"role": "user", "content":
            "Output token limit hit. Resume directly — "
            "no apology, no recap. Pick up mid-thought."})
        state.recovery_count += 1
        continue
    return
```

升级只有一次机会，续写最多 3 次。超过就退出。

### 路径 2: 上下文超限

LLM 说"你的上下文太长了"。触发 reactive compact——比 auto compact 更激进：

```python
except PromptTooLongError:
    if not state.has_attempted_reactive_compact:
        messages[:] = reactive_compact(messages)
        state.has_attempted_reactive_compact = True
        continue
    return  # 压缩过了还是超限
```

### 路径 3: 临时故障——指数退避

429 限流、529 过载。指数退避 + 随机抖动，防止并发请求在同一时刻重试：

```python
def retry_delay(attempt, retry_after=None):
    if retry_after:
        return retry_after
    base = min(500 * (2 ** attempt), 32000) / 1000  # ms → s
    return base + random.uniform(0, base * 0.25)

def with_retry(fn, state, max_retries=10):
    for attempt in range(max_retries):
        try:
            return fn()
        except (RateLimitError, OverloadedError):
            time.sleep(retry_delay(attempt))
            if is_overloaded:
                state.consecutive_529 += 1
                if state.consecutive_529 >= 3 and FALLBACK_MODEL:
                    state.current_model = FALLBACK_MODEL
    raise MaxRetriesExceeded()
```

退避公式：`min(500 × 2^attempt, 32000)ms + random(0~25%)`

| 尝试 | 基础延迟 | + 抖动 |
|------|---------|--------|
| 1 | 500ms | 0-125ms |
| 2 | 1000ms | 0-250ms |
| 4 | 4000ms | 0-1000ms |
| 7+ | 32000ms（上限） | 0-8000ms |

连续 3 次 529 → 自动切换备用模型。

## 合起来跑

```python
def agent_loop(messages, context):
    system = get_system_prompt(context)
    state = RecoveryState()
    max_tokens = 8000

    while True:
        try:
            response = with_retry(
                lambda: client.messages.create(..., max_tokens=max_tokens),
                state)
        except Exception as e:
            if is_prompt_too_long_error(e):
                if not state.has_attempted_reactive_compact:
                    messages[:] = reactive_compact(messages)
                    continue
                return
            return

        if response.stop_reason == "max_tokens":
            # escalate or continuation...
            continue

        messages.append({"role": "assistant", "content": response.content})
        if response.stop_reason != "tool_use":
            return
```

## 对比上一章

| 组件 | s10 | s11 |
|------|-----|-----|
| 错误处理 | 无（一碰就崩溃） | 三种恢复模式 + 指数退避 |
| 新常量 | — | ESCALATED_MAX_TOKENS=64000, MAX_RETRIES=10, FALLBACK_MODEL |
| 循环 | 裸调用 LLM | try/except 包裹 + continue 重试 |

## 试一下

```sh
python s11_error_recovery/code.py
```

试试：
1. 让 Agent 生成一段很长的代码，观察截断后是否自动续写
2. 连续读取大量文件撑大上下文，观察 reactive compact
3. 如果遇到 429/529，观察指数退避的日志输出

## 接下来

Agent 现在能在错误中自动恢复了。但它处理的任务仍然是"一次性"的——你给它一个任务，它做完，结束。

能不能让 Agent 管理一个任务列表——有依赖关系、持久化到磁盘、跨会话能恢复？

s12 Task System → 任务是有依赖、有状态、持久化的图。
