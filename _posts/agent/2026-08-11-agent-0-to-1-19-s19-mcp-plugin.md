---
layout: post
title: "s19：MCP Plugin——外接工具，标准协议"
description: "\"能力不够？插上 MCP。\" ——发现、组装、调用，Agent 不需要知道工具是谁写的。"
author: sal
categories: agent
date: 2026-08-11 23:40:00 +0800
---

# s19：MCP Plugin——外接工具，标准协议

> "能力不够？插上 MCP。" ——发现、组装、调用，Agent 不需要知道工具是谁写的。

## 问题

s01 到 s18，Agent 的所有工具都是手写的——bash、read、write、task、worktree。每个工具的输入验证、执行逻辑、错误处理，都是你一行行写的。

现在你有 3 个外部服务想接入：公司的 Jira API（查 issue、建 ticket）、自建的部署系统（触发 deploy、看日志）、团队的 Notion 知识库（搜文档、建页面）。你不想为每个服务重写一套工具代码。

你需要一个标准协议——外部服务只要实现它，Agent 就能直接调用，不管服务用什么语言写的。

## 解决方案

MCP（Model Context Protocol）定义了 Agent 如何发现和调用外部工具。

核心概念：

| 概念 | 作用 |
|------|------|
| MCPClient | Agent 端的客户端，连接 server、发现工具、调用工具 |
| MCP Server | 外部服务，实现 `tools/list` + `tools/call` |
| assemble_tool_pool | 把内置工具和 MCP 工具组装成一个工具池 |
| mcp__server__tool 命名 | 避免不同 server 的工具名冲突 |

## 工作原理

### MCPClient：发现 + 调用

```python
class MCPClient:
    def __init__(self, name: str):
        self.name = name
        self.tools: list[dict] = []
        self._handlers: dict[str, callable] = {}

    def register(self, tool_defs, handlers):
        """Simulates tools/list discovery."""
        self.tools = tool_defs
        self._handlers = handlers

    def call_tool(self, tool_name: str, args: dict) -> str:
        """Simulates tools/call."""
        handler = self._handlers.get(tool_name)
        if not handler:
            return f"MCP error: unknown tool '{tool_name}'"
        return handler(**args)
```

教学版用 mock handler 模拟外部 server。真实版会启动子进程，通过 stdin/stdout 发送 JSON-RPC 请求。

### connect_mcp：连接 + 发现

```python
def connect_mcp(name: str) -> str:
    if name in mcp_clients:
        return f"MCP server '{name}' already connected"
    factory = MOCK_SERVERS.get(name)
    if not factory:
        return f"Unknown server '{name}'"
    mcp_client = factory()
    mcp_clients[name] = mcp_client
    return f"Connected to '{name}'. Discovered tools: ..."
```

### assemble_tool_pool：组装工具池

```python
def assemble_tool_pool() -> tuple[list[dict], dict]:
    tools = list(BUILTIN_TOOLS)
    handlers = dict(BUILTIN_HANDLERS)
    for server_name, mcp_client in mcp_clients.items():
        safe_server = normalize_mcp_name(server_name)
        for tool_def in mcp_client.tools:
            safe_tool = normalize_mcp_name(tool_def["name"])
            prefixed = f"mcp__{safe_server}__{safe_tool}"
            tools.append({
                "name": prefixed,
                "description": f"{tool_def['description']} (readOnly)",
                "input_schema": tool_def["input_schema"],
            })
            handlers[prefixed] = (
                lambda *, c=mcp_client, t=tool_def["name"], **kw:
                    c.call_tool(t, kw))
    return tools, handlers
```

前缀 `mcp__{server}__{tool}` 避免不同 server 的工具名冲突。名称经过 `normalize_mcp_name` 规范化——所有非 `[a-zA-Z0-9_-]` 字符替换为 `_`。

MCP 工具的 description 带 `(readOnly)` 或 `(destructive)` 标注。

### 无缓存：工具池变了，prompt 也变

s10 起用的 prompt cache 在 s19 去掉了——`connect_mcp` 后工具池变化，缓存的工具列表是旧的，继续用会导致模型调用不到新工具：

```python
def agent_loop(messages, context):
    tools, handlers = assemble_tool_pool()     # 每次重新构建
    system = assemble_system_prompt(context)

    # connect_mcp 后重建
    if any(b.name == "connect_mcp" for b in response.content ...):
        tools, handlers = assemble_tool_pool()
        system = assemble_system_prompt(context)
```

## 对比上一章

| 组件 | s18 | s19 |
|------|-----|-----|
| 工具来源 | 全部手写 builtin | 手写 + MCP 外部工具动态发现 |
| 工具池 | 固定 BUILTIN_TOOLS | assemble_tool_pool 动态组装 |
| 命名空间 | — | mcp__server__tool 避免冲突 |
| prompt 缓存 | 有（s10 起） | 去掉（工具池动态变化） |
| 扩展方式 | 写代码加工具 | 标准协议，任意语言实现 server |

## 试一下

```sh
python s19_mcp_plugin/code.py
```

试试：
1. `Connect to the docs MCP server and search for something`
2. `Connect to the deploy server and trigger a deployment`
3. `Connect both servers — what tools are now available?`

观察：连接 MCP server 后，工具名是否带 `mcp__docs__` 前缀？两个 server 的工具是否同时可用？MCP 工具的 description 是否带标注？

## 接下来

现在 Agent 可以通过标准协议接入外部工具了。但前面 19 章每章都只加一个机制，真实 Agent 不会这样拆开运行。

s20 Comprehensive Agent → 把前面所有机制合回一个完整 harness。机制很多，循环一个。
