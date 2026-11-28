---
layout: post
title: "s08：Context Compact——上下文总会满，要有办法腾地方"
description: "\"上下文总会满，要有办法腾地方。\" ——四层压缩，便宜的先跑贵的后跑。"
author: sal
categories: agent
date: 2026-08-11 23:51:00 +0800
---

# s08：Context Compact——上下文总会满，要有办法腾地方

> "上下文总会满，要有办法腾地方。" ——四层压缩，便宜的先跑贵的后跑。

## 问题

Agent 跑着跑着，不动了。

它读了一个 1000 行的文件（~4000 token），又读了 30 个文件，跑了 20 条命令。每条命令的输出、每个文件的内容，全都堆在 `messages` 列表里。

上下文窗口是有限的。满了之后，API 直接拒绝：`prompt_too_long`。

不压缩，Agent 根本没法在大项目里干活。

## 解决方案

四层压缩管线，按成本从低到高排列：

```
L1: snip_compact       — 裁掉无关的旧对话（0 API）
L2: micro_compact      — 旧工具结果替换为占位符（0 API）
L3: tool_result_budget — 大结果落盘（0 API）
L4: compact_history    — LLM 全量摘要（1 API）
应急: reactive_compact  — API 报错后的应急手段
```

核心设计：**便宜的先跑，贵的后跑。** 前三层是纯文本操作，不花 API 调用。

## 工作原理

### L1: snip_compact——裁掉无关旧对话

Agent 跑了 80 轮，`messages` 攒了 160 条。最前面的对话几乎无关了。

消息数超过 50 条 → 保留头部 3 条（初始上下文）和尾部 47 条（当前工作），中间裁掉。唯一额外的边界条件：不能把 `assistant(tool_use)` 和后面的 `user(tool_result)` 拆开。

```python
def snip_compact(messages, max_messages=50):
    if len(messages) <= max_messages:
        return messages
    head_end, tail_start = 3, len(messages) - (max_messages - 3)
    # 保护 tool_use/tool_result 配对不被拆散...
    snipped = tail_start - head_end
    placeholder = {"role": "user",
        "content": f"[snipped {snipped} messages from conversation middle]"}
    return messages[:head_end] + [placeholder] + messages[tail_start:]
```

### L2: micro_compact——旧工具结果占位

Agent 连续读了 10 个文件，第 1-7 次的完整内容早就不需要了，但占着大量空间。

只保留最近 3 条 `tool_result` 的完整内容，更旧的替换为一行占位符：

```python
def micro_compact(messages):
    tool_results = collect_tool_result_blocks(messages)
    for _, _, block in tool_results[:-KEEP_RECENT_TOOL_RESULTS]:
        if len(block.get("content", "")) > 120:
            block["content"] = "[Earlier tool result compacted. Re-run if needed.]"
    return messages
```

### L3: tool_result_budget——大结果落盘

模型一次读了 5 个大文件，单条用户消息里所有 tool_result 加起来 500KB。

统计最后一条 user 消息里所有 tool_result 的总大小。超过 200KB → 按大小排序，从最大的开始落盘到磁盘，上下文里只留 `<persisted-output>` 标记 + 前 2000 字符预览：

```python
def tool_result_budget(messages, max_bytes=200_000):
    last = messages[-1]
    blocks = [(i, b) for i, b in enumerate(last["content"])
              if b.get("type") == "tool_result"]
    total = sum(len(str(b.get("content", ""))) for _, b in blocks)
    ranked = sorted(blocks, key=lambda p: len(str(p[1].get("content", ""))), reverse=True)
    for idx, block in ranked:
        if total <= max_bytes: break
        block["content"] = persist_large_output(block["tool_use_id"], str(block["content"]))
        total = recalculate_total(blocks)
    return messages
```

### L4: compact_history——LLM 全量摘要

前三层全跑完了，token 仍然超过阈值。三步：

1. **保存 transcript**：完整对话写入 `.transcripts/`，JSONL 格式
2. **LLM 生成摘要**：把对话发给 LLM，要求保留当前目标、重要发现、已改文件、剩余工作、用户约束等关键信息
3. **替换消息列表**：所有旧消息被替换为一条摘要

### 应急: reactive_compact

API 报 `prompt_too_long`（413）时触发——比 auto compact 更激进。保留最近约 5 条原始消息，只总结较早历史。

## 执行顺序

顺序不能换。L3（budget）必须在 L2（micro）前面，因为 micro 会把旧的大 tool_result 替换成一行占位符，budget 必须在那之前把完整内容落盘。

```python
def agent_loop(messages):
    while True:
        messages[:] = tool_result_budget(messages)   # L3: 大结果落盘
        messages[:] = snip_compact(messages)          # L1: 裁中间
        messages[:] = micro_compact(messages)         # L2: 旧结果占位

        if estimate_token_count(messages) > THRESHOLD:
            messages[:] = compact_history(messages)

        try:
            response = client.messages.create(...)
        except PromptTooLongError:
            messages[:] = reactive_compact(messages)
            continue
        # ... 工具执行 ...
```

## 对比上一章

| 组件 | s07 | s08 |
|------|-----|-----|
| 上下文管理 | 无（无限膨胀） | 四层压缩管线 + 应急 |
| 新函数 | — | snip/micro/budget/compact_history/reactive 五种压缩 |
| 设计原则 | — | 便宜的先跑，贵的后跑 |

## 试一下

```sh
python s08_context_compact/code.py
```

试试：
1. 连续读取多个文件，观察 L2 压缩旧结果
2. 一次性读大量内容，观察 L3 落盘
3. 反复对话 20+ 轮，观察是否出现 `[auto compact]`

## 接下来

上下文压缩让 Agent 能跑很久不会崩。但每次压缩后，用户之前告诉它的偏好、约束也跟着丢了。能不能让 Agent 有选择地记住重要的事？

s09 Memory → 三个子系统：选择记什么、提取关键信息、整理巩固。跨压缩、跨会话。
