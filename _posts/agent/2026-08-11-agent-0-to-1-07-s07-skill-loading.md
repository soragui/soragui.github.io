---
layout: post
title: "s07：Skill Loading——用到的时候才加载"
description: "\"用到时再加载，别全塞 prompt 里。\" ——技能先列目录，用到时再展开。"
author: sal
categories: agent
date: 2026-08-11 23:52:00 +0800
---

# s07：Skill Loading——用到的时候才加载

> "用到时再加载，别全塞 prompt 里。" ——技能先列目录，用到时再展开。

## 问题

你的项目有一套 React 组件规范、一份 SQL 风格指南、一份 API 设计文档。你希望 Agent 自动遵守这些规范。最直接的想法，全塞进 system prompt：

```python
SYSTEM = (
    f"You are a coding agent. "
    + open("docs/react-style.md").read()   # 2000 行
    + open("docs/sql-style.md").read()     # 1500 行
    + open("docs/api-design.md").read()    # 3000 行
)
```

6500 行 system prompt。Agent 每次调用 LLM 都带着这些文档——不管是在改 CSS 颜色还是修 SQL 查询。99% 的内容和当前任务无关，白白消耗 token。

## 解决方案

两层设计：

| 层 | 位置 | 时机 | 代价 |
|---|------|------|------|
| 1. 目录 | system prompt | 启动时注入 | ~100 tokens/技能，每轮都带 |
| 2. 内容 | tool_result | Agent 调用 load_skill 时 | ~2000 tokens/技能，按需 |

启动时把技能目录注入 SYSTEM prompt，运行时多注册一个 `load_skill` 工具加载完整内容——用到才花 token。

## 工作原理

**skills/ 目录**，每个技能一个子目录，包含 `SKILL.md` 文件：

```
skills/
  code-review/SKILL.md
  mcp-builder/SKILL.md
  pdf/SKILL.md
```

**第一级：启动时注入目录**。harness 启动时扫描 skills/ 目录，解析每个 SKILL.md 的 YAML frontmatter（`name`、`description`），生成目录注入 SYSTEM prompt：

```python
SKILL_REGISTRY: dict[str, dict] = {}

def _scan_skills():
    if not SKILLS_DIR.exists():
        return
    for d in sorted(SKILLS_DIR.iterdir()):
        manifest = d / "SKILL.md"
        if manifest.exists():
            raw = manifest.read_text()
            meta, body = _parse_frontmatter(raw)
            name = meta.get("name", d.name)
            desc = meta.get("description", raw.split("\n")[0].lstrip("#").strip())
            SKILL_REGISTRY[name] = {"name": name, "description": desc, "content": raw}

def build_system() -> str:
    catalog = "\n".join(f"- **{s['name']}**: {s['description']}"
                        for s in SKILL_REGISTRY.values())
    return (
        f"You are a coding agent at {WORKDIR}. "
        f"Skills available:\n{catalog}\n"
        "Use load_skill to get full details when needed."
    )
```

**第二级：load_skill**。Agent 决定"我需要代码审查规范"，调用 `load_skill("code-review")`：

```python
def load_skill(name: str) -> str:
    skill = SKILL_REGISTRY.get(name)
    if not skill:
        return f"Skill not found: {name}"
    return skill["content"]
```

技能内容不是 system prompt 的一部分——它作为一次工具结果进入当前 messages。后续调用会随历史一起携带，直到上下文压缩或截断。

## 关键区别

和 s07 的按需加载互补：s07 解决"不该提前带的不要带"，s08 解决"该丢的怎么丢"。

## 对比上一章

| 组件 | s06 | s07 |
|------|-----|-----|
| 工具数量 | 7 | 8 (+load_skill) |
| 知识加载 | 无 | 两级：启动目录注入 + 运行时 load_skill |
| SYSTEM 提示 | 静态字符串 | 启动时扫描 skills/ 注入目录 |

## 试一下

```sh
python s07_skill_loading/code.py
```

试试：
1. `What skills are available?`
2. `Load the code-review skill and follow its instructions`

观察：Agent 是否直接从 SYSTEM 里的目录知道有哪些技能？加载后回答是否使用了对应 skill 的说明？

## 接下来

按需加载解决了"不该带的不带"。但 Agent 连续工作 30 分钟后，messages 列表塞满了中间过程——旧的 tool_result、过时的文件内容占着上下文但不产生价值。

s08 Context Compact → 四层压缩策略。便宜的先跑，贵的后跑。
