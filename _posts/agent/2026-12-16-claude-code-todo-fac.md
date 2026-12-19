---
layout: post
title: "用 Claude Code 把一个任务页拆给几个代理"
description: "我不想拿大项目练编排。做了一个今日任务页，把规划、实现、审查拆开。下面是跑起来的样子，以及我会怎么把活分出去。"
author: sal
categories: agent
date: 2026-12-16 10:41:00 +0800
image: assets/images/agent/todo-fac/01-scene-cover.jpg
---

我本来想直接开 Agent Teams。后来停了一下。项目要是一大，代理还没并行，我自己先陷在协调里。所以这次只做一个很小的页面：今日任务。项目名 `todo-fac`。

先把结论说清楚。页面不复杂。复杂的是怎么把这点活拆开，让人只看小改动，而不是看完一整站再决定留不留。

![一个任务页，旁边三个角色](/assets/images/agent/todo-fac/01-scene-cover.jpg)

## 这个页面实际有什么

功能就这些：

- 看任务列表
- 添加、完成、删除
- 工作 / 生活
- 记在 localStorage 里
- 窄屏能用，能切暗色

没有构建。三个文件：

- `index.html`：结构
- `css/app.css`：样式和暗色
- `js/app.js`：交互和本地存储

这样拆，是因为样式和逻辑可以各改各的。两个人同时改 `app.js`，就算用了 worktree，合并时还是要打架。

在目录里跑：

```bash
python -m http.server 8765
```

打开 `http://127.0.0.1:8765`。也可以直接双击 `index.html`。我自己是用本地服务看的。

空的时候是这样：

![空的今日列表](/assets/images/agent/todo-fac/04-screenshot-empty.png)

加了几条，完成一条：

![有任务的亮色列表](/assets/images/agent/todo-fac/05-screenshot-list.png)

暗色：

![暗色列表](/assets/images/agent/todo-fac/06-screenshot-dark.png)

只看「生活」：

![只显示生活分类](/assets/images/agent/todo-fac/07-screenshot-filter.png)

把窗口收成手机那么窄，输入框会自己换行，添加按钮还在：

![窄屏](/assets/images/agent/todo-fac/08-screenshot-mobile.png)

删掉一条，底部会留几秒钟，可以撤销：

![删除后的撤销](/assets/images/agent/todo-fac/09-screenshot-undo.png)

我点的时候记了这几件：

1. 只打空格再点添加，列表不变。
2. 删除能撤销，但只有大约 5 秒。慢一点，那条就真没了。
3. 刷新之后，完成状态还在，主题也还在。
4. 把 localStorage 写成坏的 JSON 再刷新，页面会说读不出来，从空白重新开始，而不是直接白屏。
5. 筛选「生活」时，右上角仍是「已完成 1 / 4」。分母是全部任务，不是当前筛出来的那几条。看着别扭。我先记着，没有立刻改。

暗色下字还能看清。我没有再去抠对比度的数值。

## 三个角色，各自写死

Claude Code 里，Agent Teams 还是实验开关。我放在用户目录的 `~/.claude/settings.json`：

```json
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  }
}
```

角色不写在一次对话里临时发挥。写进项目的 `.claude/agents/`，下次还能用。

![规划、实现、审查各自能做什么](/assets/images/agent/todo-fac/03-framework-three-roles.jpg)

`planner.md` 只拆任务：

```markdown
---
name: planner
description: 只做任务拆解与计划，不写代码。输出可独立执行的小任务清单。
tools: Read, Grep
model: sonnet
---
你是规划代理。收到需求后，只输出结构化计划：
- 拆成 5-12 个独立小任务
- 每个任务明确文件范围、验收标准、是否可并行
- 禁止写具体实现代码
```

`frontend-dev.md` 可以改文件，并且单独开 worktree：

```markdown
---
name: frontend-dev
description: 负责前端页面与交互实现，使用 HTML/CSS/JS。
tools: Read, Write, Edit, Bash
model: sonnet
isolation: worktree
---
你是前端开发代理。严格按分配的任务实现功能，保持代码简洁可维护。完成后自测基本交互。
```

`reviewer.md` 只读。它要是也能改代码，审查很快就变成又一个实现的人。

```markdown
---
name: reviewer
description: 只读审查代码质量、交互体验和潜在问题。
tools: Read, Grep
model: sonnet
---
你是对抗性审查代理。只报告问题（逻辑错误、体验问题、边界情况），给出具体修改建议，不直接改代码。
```

项目根上的 `CLAUDE.md` 我写了几条硬的：先计划再写；每次改动要小；审查不直接改代码；数据只进 `todo-fac.v1`，主题进 `todo-fac.theme`。持久化和主流程，人要过目。

## 任务按文件切

我觉得按文件切，比按「把网站做完」切有用。

| 任务 | 动哪些文件 | 能不能并行 |
|------|------------|------------|
| T1 空页面和列表渲染 | `index.html`，`js/app.js` 里的渲染 | 可以先做 |
| T2 添加、完成、删除、localStorage | `js/app.js` | 跟 T1 别同时改同一段 |
| T3 分类和筛选 | 筛选条，以及 js 里的过滤 | 可以 |
| T4 窄屏和暗色 | `css/app.css` | 可以，跟逻辑分开 |
| T5 空状态、坏数据、撤销 | `js/app.js` | 等前面的交互在 |

说明白一点。T4 跟别人并行最省事，它几乎不碰脚本。T2 和 T5 都在 `app.js`，真要并行，就分成先后，不要两个代理同时写这个文件。

所以队伍我只会开成这样：一个前端写列表和交互，一个前端写样式和暗色，审查等两边都有 diff 再看。第一次不要再加人。

![拆开，并行，审查，然后人来合并](/assets/images/agent/todo-fac/02-flowchart-orchestration.jpg)

## 我会贴进去的话

在 `todo-fac` 目录里打开 Claude Code，第一段先要计划，不要代码：

```text
我要做一个个人任务页，项目名 todo-fac。
功能：今日列表、添加/完成/删除、工作/生活、localStorage、窄屏、暗色。
纯 HTML/CSS/JS，文件就 index.html、css/app.css、js/app.js。

先用 planner 拆成可并行的小任务。每个任务写清文件范围和验收，不要写实现。
等我确认计划之后再 spawn：
- 一个 frontend-dev 写列表和交互（js/app.js）
- 一个 frontend-dev 写样式和暗色（css/app.css），用 worktree 隔开
- 实现之后一个 reviewer 只读看两边的 diff
每个 diff 都要能单独看完。先把完整计划给我，不要现在写代码。
```

计划我认了，再补一句：

```text
frontend-dev 用 git worktree 隔离。
一个负责 js/app.js 的列表和交互。
一个负责 css/app.css 的布局和暗色。
完成后让 reviewer 只报告问题，按「必须改 / 可以以后再说」分开。
```

审查回来，我不会照单全收。数据可能丢、删了不能后悔、暗色看不清字，这几类我让对应的人改。筛选时的完成数这种，先留着。

## 还是需要自己盯的

1. 主流程得自己点。添加、完成、删除、刷新还在不在，不能只看代理说「测过了」。
2. 两个写代码的就够练手。人再多，token 和合并成本一起上去。
3. 没有 git，worktree 也无从谈起。合并前看 diff，别看一句「做完了」。
4. 角色的工具列表就是边界。规划的要是也能写文件，它很快就会开始写代码。

这个页面小，正好把这条路走完：拆开，并行写互不打架的文件，审查只挑刺，最后我决定留什么。
