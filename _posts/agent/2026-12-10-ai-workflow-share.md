---
layout: post
title: "AI工作流分享"
description: "我把 Matt Pocock、Addy Osmani、Cloudflare 安全审计、Google 的 Elephant-Goldfish，还有 Obsidian 这几套技能整理成一份能照着装的说明。星数按写这篇文章时查到的数字。"
author: sal
categories: agent
date: 2026-12-10 07:17:27 +0800
image: assets/images/agent/ai-workflow-share/cover.png
---

![封面：AI工作流分享](/assets/images/agent/ai-workflow-share/cover.png)

先把结论说清楚。

这几套东西不换模型。它们是一组 `SKILL.md`，把资深工程师平时怎么做的事写成步骤：把需求问清楚，写规格，用测试驱动实现，做代码审查，做安全审计，审设计文档。代理能读系统提示，或者能读 skills 目录，就可以把这些步骤装进去。流程本身公开，我看到的许可证多是 MIT，也有 Apache 2.0。真正烧的是你自己的模型额度。

能用的工具，我按仓库里写的记：Claude Code、Codex、Cursor、Gemini CLI、GitHub Copilot、OpenCode、Antigravity。通用安装器是 Vercel 的 skills CLI，本机要有 Node.js。

```bash
npx skills add <仓库地址或用户名/仓库>
npx skills add <仓库> --global
npx skills add <仓库> --skill <技能名>
```

第一条会让你选装到哪个 agent。`--global` 是所有项目都能用。`--skill` 是只装其中一个。装完重启 agent，或者新开一个对话。有的技能要你自己打斜杠，比如 `/grill-me`。有的会看你正在做什么，自己决定要不要用。

第三方技能我还是会先把 `SKILL.md` 读一遍再装。尤其是会去跑你代码的那种。

## 1. Matt Pocock Skills

仓库：<https://github.com/mattpocock/skills>

这套我最想先装。它管的是日常工程，不是让模型凭感觉写。里面有访谈对齐需求、领域建模、TDD、改架构、代码审查、拆 ticket。我查的时候，这个仓库大约 34 万星，MIT。数字还会变。主页写在 <https://aihero.dev/skills>。

Claude Code 可以：

```bash
claude plugin install mattpocock-skills@claude-plugins-official
```

别的工具：

```bash
npx skills@latest add mattpocock/skills
```

建议把 `setup-matt-pocock-skills` 一起装上。

一个项目里，我会按这个顺序用：

1. 先跑一次 `/setup-matt-pocock-skills`。它问你 issue 放哪，GitHub 还是本地，标签怎么打，文档放哪。
2. `/grill-me`，或者手里已经有文档就用 `/grill-with-docs`。它会一轮一轮问，直到那些还没定的点都定下来。这个过程里可以顺手改 `GLOSSARY.md` 和 ADR。
3. `/to-spec` 把刚才的对话收成规格，发到 tracker。
4. `/to-tickets` 拆成能验证的小票。仓库里把这种小票叫做 tracer bullet，就是先打通一条最细的路径。
5. `/implement` 或 `/implement-spec` 按规格做。中间走 `/tdd`，先红、再绿、再重构。做完会走到 `/code-review`。

旁边还有几条我用得上。`/diagnosing-bugs` 是按步骤查 bug。`/improve-codebase-architecture` 看架构哪里该收。`/handoff` 用来交接。

我觉得这套的用处，是把「你帮我写一下」收成一套能复查的步骤。

## 2. Addy Osmani Agent Skills

仓库：<https://github.com/addyosmani/agent-skills>

Addy Osmani 做过 Chrome。这套把一条生命周期铺开了：需求、计划、实现、测试、审查、发布。里面也有性能、无障碍、安全、API 设计。

```bash
npx skills add addyosmani/agent-skills
npx skills add addyosmani/agent-skills --skill test-driven-development
```

第二条是只装测试驱动那一个。Claude Code 也可以从 plugin marketplace 装。

用的时候，它会看上下文自己触发，也有斜杠命令，比如 `/spec`、`/plan`、`/build`、`/review`。人少、又想把从需求到发布都卡住的时候，我会把它和上一套一起留着。两套都有 TDD 和审查，装的时候看 `SKILL.md`，别让两套抢同一件事。

## 3. Cloudflare 安全审计

仓库：<https://github.com/cloudflare/security-audit-skill>

这套是把代理当成安全审计员。流程分六段：先侦察，再按覆盖去找，然后验证候选问题，写成结构化的 findings，再用另一个子代理试着反驳，最后出报告。多这一道反驳，是为了少报一些看着像问题、其实不是的东西。

```bash
npx skills add https://github.com/cloudflare/security-audit-skill --skill security-audit
npx skills add https://github.com/cloudflare/security-audit-skill --skill security-audit --global
```

在要审的仓库里打开代理，直接说就行。例如：

- security audit this codebase
- find security vulnerabilities in ./src
- do a security review, output to ~/audits/my-project

默认是 Guidance，适合问答，或者只看一块。你明确要完整审计，它才跑全流程并写报告。它需要代理能开并行子代理。如果还要真的去跑被审的代码，我还是会先配好系统沙箱。

## 4. Elephant-Goldfish，先把设计钉住

仓库：<https://github.com/google/elephant-goldfish-model>

这套是设计驱动。Elephant 是当前这个长上下文的会话，负责起草设计文档和规格。Goldfish 是一个新开的子代理，不带这段对话的历史，拿一份新眼睛去看草稿里的缺陷和假设。人来做最后决定。

Claude Code、Codex、Antigravity、ChatGPT 都能装，走各自的 plugin marketplace。Antigravity 用 `agy plugin install`。具体命令我以仓库 README 为准，这里不另写一条没对着页面核对过的。

常用的是这三条：

- `/egm-brainstorm`：从几个角度看，写出 concepts brief。
- `/egm-draft`：起草设计文档。
- `/egm-review`：换一个没参与起草的代理来审。

代码还没写、又怕规格里藏着没说破的假设时，我会先用这个，再回去走实现。

## 5. Obsidian Skills

仓库现在在 <https://github.com/obsidianmd/obsidian-skills>。以前是 kepano/obsidian-skills，2026 年 11 月迁到 Obsidian 官方仓库，旧链接会跳转。kepano 还在维护。许可证是 MIT。

它教代理怎么写 Obsidian 笔记，免得把一段普通 Markdown 倒进库里。wikilink、callout、frontmatter、Bases、JSON Canvas，这些格式它认。

```bash
npx skills add https://github.com/obsidianmd/obsidian-skills
```

Claude Code 可以：

```bash
claude plugin marketplace add obsidianmd/obsidian-skills
claude plugin install obsidian@obsidian-skills
```

Markdown、Bases、Canvas 这几条主要是格式。和 CLI 有关的技能，要桌面端把 CLI 打开。仓库里还有 headless、从网页抽干净 Markdown、用数据渲染模板这几条，用到再看对应的 `SKILL.md`。

## 我会怎么装

1. 先装 Matt Pocock。找一个正在做的项目，跑通 `/setup-matt-pocock-skills`、`/grill-me`、`/implement`。这一轮过完，才知道这套步骤卡不卡你。
2. 要做安全审查，再加 Cloudflare。写代码前要把设计审一遍，再加 Elephant-Goldfish。笔记在 Obsidian 里，再加 Obsidian Skills。
3. 装完读 README，也读要用的那份 `SKILL.md`。不顺手的句子，按自己的仓库改。
4. 流程不要钱。每次调用还是走你自己的模型额度。
5. 会执行代码的技能，尤其是安全审计，先看它让代理做什么，再装。
