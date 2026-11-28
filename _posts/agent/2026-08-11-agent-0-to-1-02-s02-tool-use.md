---
layout: post
title: "s02：Tool Use——多加一个工具，只加一行"
description: "\"加一个工具，只加一个 handler。\" ——循环不用动，新工具注册进 dispatch map 就行。"
author: sal
categories: agent
date: 2026-08-11 23:57:00 +0800
---

# s02：Tool Use——多加一个工具，只加一行

> "加一个工具，只加一个 handler。" ——循环不用动，新工具注册进 dispatch map 就行。

## 问题

s01 的 Agent 只有 bash 一个工具。读文件要 `cat`，写文件要 `echo "..." > file.py`，改文件要 `sed`。

模型想的是"读这个文件"，却要拼出 `cat path/to/file`。多了一层翻译，浪费 token，还容易拼错。

你应该给模型专用的工具："read_file" 就真的是读文件，"write_file" 就真的是写文件。

## 解决方案

s01 的循环完全保留。唯一的变动在工具执行那 1 行：把硬编码的 `run_bash()` 替换为 `TOOL_HANDLERS[block.name]()` 查表分发。

给 Agent 加一个工具只需要两件事：
1. 在 `TOOLS` 数组里加一条工具描述
2. 在 `TOOL_HANDLERS` 字典里加一个映射

## 工作原理

**从 1 个工具到 5 个工具**：

```python
TOOLS = [
    {"name": "bash",       "description": "Run a shell command.", ...},
    {"name": "read_file",  "description": "Read file contents.",  ...},
    {"name": "write_file", "description": "Write content to file.", ...},
    {"name": "edit_file",  "description": "Replace text in file once.", ...},
    {"name": "glob",       "description": "Find files by pattern.", ...},
]
```

每个工具有自己的实现函数：

```python
def run_read(path, limit=None):
    lines = safe_path(path).read_text().splitlines()
    if limit: lines = lines[:limit]
    return "\n".join(lines)

def run_write(path, content):
    safe_path(path).write_text(content)
    return f"Wrote {len(content)} bytes to {path}"

def run_edit(path, old_text, new_text):
    text = safe_path(path).read_text()
    if old_text not in text:
        return "Error: text not found"
    safe_path(path).write_text(text.replace(old_text, new_text, 1))
    return f"Edited {path}"

def run_glob(pattern):
    import glob as g
    return "\n".join(g.glob(pattern, root_dir=WORKDIR))
```

**工具分发**：循环里只改了一行——从硬编码变成查表：

```python
TOOL_HANDLERS = {
    "bash":       run_bash,
    "read_file":  run_read,
    "write_file": run_write,
    "edit_file":  run_edit,
    "glob":       run_glob,
}

for block in response.content:
    if block.type == "tool_use":
        handler = TOOL_HANDLERS[block.name]    # 查表
        output = handler(**block.input)         # 调用
        results.append(...)
```

加一个工具 = `TOOLS` 数组加一条 + `TOOL_HANDLERS` 字典加一行。循环不变。

## 多工具调用

模型经常一次返回多个 tool_use："读一下 a.py 和 b.py，然后列出所有 .py 文件"。教学版按原始顺序逐个执行。

## 对比上一章

| 组件 | s01 | s02 |
|------|-----|-----|
| 工具数量 | 1 (bash) | 5 (+read, write, edit, glob) |
| 工具执行 | 硬编码 `run_bash()` | TOOL_HANDLERS 查表分发 |
| 路径安全 | 无 | safe_path 校验 |
| 循环 | `while True` + `stop_reason` | 与 s01 完全一致 |

## 试一下

```sh
python s02_tool_use/code.py
```

试试：
1. `Read the file README.md and tell me what this project is about`
2. `Create a file called test.py that prints "hello", then read it back`
3. `Find all Python files in this directory`
4. `Read both README.md and requirements.txt, then create a summary file`

观察：模型什么时候只调一个工具，什么时候一次调多个？

## 接下来

现在有 5 个专用工具。file tools 受 `safe_path` 保护，但 bash 不受限制——`rm -rf /` 还是能跑。

s03 Permission → 在工具执行之前加一道门：这个操作安全吗？需要用户批准吗？
