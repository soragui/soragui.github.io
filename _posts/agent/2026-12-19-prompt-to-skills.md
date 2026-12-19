---
layout: post
title: "从 Prompt 到 Skills：给 AI 编程助手积累可复用的专业知识"
description: "最近一段时间，我越来越习惯使用 AI 编程助手来完成日常开发工作。"
author: sal
categories: agent
date: 2026-12-19 09:49:52 +0800
image: assets/images/agent/prompt-to-skills/cover.png
---

![封面：从 Prompt 到 Skills](/assets/images/agent/prompt-to-skills/cover.png)

## 一、为什么我开始关注 Skills？

最近一段时间，我越来越习惯使用 AI 编程助手来完成日常开发工作。

无论是让 AI 帮我开发一个功能、分析项目代码，还是编写测试、整理文档，它都能给出相当不错的结果。

但在实际使用过程中，我逐渐发现一个问题：

**AI 并不是每次都能按照我期望的方式完成任务。**

举个简单的例子。

假设我让 AI 帮我开发一个 Vue 页面。

第一次，我可能需要告诉它：

- 项目使用 Vue 3 和 TypeScript。
    
- 使用 Composition API，而不是 Options API。
    
- 组件统一使用某个 UI 组件库。
    
- API 请求统一通过项目封装的 request 模块。
    
- 变量命名遵循项目现有规范。
    
- 页面需要考虑加载状态、错误提示和空数据状态。
    

这些要求写得越详细，AI 通常就越容易按照我的预期完成任务。

但是，第二天我又让它开发一个新页面，难道还要把这些要求重新说一遍吗？

![第二天又要开发新页面，桌上又摊开了两张一样的要求](/assets/images/agent/prompt-to-skills/01-scene-repeat-prompt.png)

如果项目越来越大，要求越来越多，每次都重复提供这些信息，不仅麻烦，还容易遗漏。

我最初的解决办法是把这些要求写成一段很长的 Prompt，或者放到项目的说明文档里。

但这样依然存在一些问题：

1. 每次开启新任务，都可能需要重新提供上下文。
    
2. 文档可能越来越多，AI 不一定知道应该读取哪一份。
    
3. 修改规范时，需要考虑不同 Prompt 和文档之间的一致性。
    
4. 很难把一套成熟的工作方法分享给其他项目或团队成员。
    

这让我开始关注一个新的概念：**Skills（技能）**。

## 二、Skills 到底是什么？

如果让我用一句话解释 Skills，我会这样理解：

**Skills 就是给 AI Agent 准备的一套可重复使用的工作指南。**

我们可以把 AI Agent 想象成刚刚加入团队的一位新同事。

这位同事能力很强，学习速度也很快，但是他刚加入团队时，并不了解我们的项目。

他不知道：

- 项目使用什么技术栈。
    
- 代码应该遵循什么规范。
    
- 开发某个功能需要经过哪些步骤。
    
- 哪些操作容易出错。
    
- 完成任务后需要检查什么。
    

如果我们只告诉他一句：

「帮我开发一个用户管理功能。」

他只能根据已有知识和自己的理解去完成任务。

但如果我们提前给他一份团队开发手册，告诉他项目规范、开发流程、常见问题和检查标准，结果通常就会更可靠。

Skills 扮演的正是这份开发手册的角色。

![刚来的同事接过一本开发手册，手里还提着空包](/assets/images/agent/prompt-to-skills/02-scene-new-colleague.png)

它把某个领域的专业知识、操作步骤、工具使用方法和注意事项整理成一个结构化的知识包，让 AI Agent 在需要的时候读取并使用。

例如，我可以创建下面这些 Skills：

- `vue-development`：指导 AI 按照项目规范开发 Vue 页面。
    
- `python-development`：指导 AI 编写符合项目规范的 Python 代码。
    
- `code-review`：指导 AI 按照统一标准进行代码审查。
    
- `write-blog`：指导 AI 按照我的写作习惯撰写技术博客。
    
- `api-testing`：指导 AI 完成 API 测试和结果验证。
    

这样一来，我就不需要在每次对话中重复描述这些工作方法了。

只要 Agent 能够识别当前任务与某个 Skill 相关，就可以加载对应的说明并按照其中的要求工作。

### Skills 和普通 Prompt 有什么区别？

看到这里，你可能会有一个疑问：

Skills 不就是把一段 Prompt 保存成 Markdown 文件吗？

从内容形式上看，确实有相似之处。但它们的使用方式有明显区别。

普通 Prompt 通常是一次对话中的指令，而 Skill 是一个可以被发现、复用、维护和分享的知识包。

我整理了一张对比表：

|对比维度|普通 Prompt|Skills|
|---|---|---|
|使用方式|手动输入或粘贴|Agent 按需发现和加载|
|复用能力|需要反复复制|可以重复使用|
|组织方式|一段文本|结构化目录|
|扩展能力|主要依赖文本|可以关联脚本、文档和资源|
|团队共享|复制 Prompt|共享 Skill 目录|
|维护方式|修改不同版本的 Prompt|集中维护一份知识包|

我认为两者最大的区别在于：

**Prompt 解决的是当前这一次对话应该怎么做，而 Skills 解决的是以后遇到同类任务应该怎么做。**

![左边还在把长卷重新抄一遍，右边从架子上取下一个文件夹](/assets/images/agent/prompt-to-skills/03-comparison-prompt-skill.png)

当然，Skills 并不是要取代 Prompt。

Prompt 依然非常重要。我们可以用 Prompt 描述当前任务，用 Skills 提供长期积累的专业知识，两者配合使用。

## 三、Skills 能解决什么问题？

为了更直观地理解 Skills，我想用 Hugging Face 课程中提到的一个例子。

假设我给 AI Agent 一个任务：

「训练一个模型，然后把它发布到 Hugging Face。」

这个任务看起来很简单，但实际上包含很多步骤。

如果没有额外上下文，Agent 可能遇到各种问题。

**问题一：不知道如何认证。**

Agent 知道需要登录 Hugging Face，但不知道当前环境应该如何配置访问凭证。

**问题二：不了解数据格式。**

假设我的数据集使用的是 `.npy` 文件，而目标流程需要 CSV、Parquet 或 Arrow 等格式，Agent 可能不知道应该如何处理。

**问题三：只完成了表面工作。**

模型虽然成功上传了，但是没有生成完整的 README、模型卡片、训练信息、许可证和使用示例。

从表面上看，Agent 完成了任务，但实际上还缺少很多重要工作。

问题的根源并不是 Agent 不会写代码，而是它缺少完成这项任务所需要的专业知识。

这时候，如果我给它准备一个 `dataset-publishing` Skill，就可以把这些知识提前整理好。

例如：

- 如何配置 Hugging Face 认证。
    
- 数据集需要满足什么格式要求。
    
- 上传之前需要执行哪些检查。
    
- 如何生成模型卡片。
    
- 发布完成后需要验证哪些内容。
    
- 遇到常见错误应该如何处理。
    

当我再次要求 Agent 发布数据集时，它就可以参考这套流程，而不必从零开始猜测。

这也是我认为 Skills 很有价值的地方：

它不一定让 AI 变得更聪明，但能让 AI 在特定任务中少走弯路，减少重复沟通，让工作流程更加稳定。

## 四、一个 Skill 是如何组织的？

理解了 Skills 的作用之后，我们再来看它的具体结构。

Skills 并不是随便创建一个 Markdown 文件就可以了，它有一套相对统一的目录规范。

一个典型的 Skill 目录如下：

```
my-skill/
├── SKILL.md
├── scripts/
│   ├── validate.py
│   └── deploy.sh
├── references/
│   ├── api-reference.md
│   └── examples.md
└── assets/
    ├── template.yaml
    └── config-example.json
```

这里主要包含四个部分。

### 1. SKILL.md：核心说明文件

这是整个 Skill 最重要的文件，也是必需文件。

它主要包含两部分内容：

- YAML Frontmatter：描述 Skill 的基本信息。
    
- Markdown Body：具体的操作说明和执行步骤。
    

Agent 可以通过前面的元数据判断这个 Skill 是否与当前任务相关，再根据需要读取后面的详细说明。

### 2. scripts：脚本目录

这里可以放置一些可以直接运行的辅助脚本。

例如：

- 数据格式验证。
    
- 自动生成文件。
    
- 执行代码检查。
    
- 部署辅助操作。
    

这样，Skill 就不仅仅是一份文字说明，还可以配合实际代码完成任务。

### 3. references：参考资料目录

这里可以存放更详细的文档和参考资料。

例如：

- API 文档。
    
- 项目架构说明。
    
- 代码示例。
    
- 技术规范。
    

如果说明内容比较多，我们不需要把所有东西都塞进 `SKILL.md`，而是可以通过引用的方式组织起来。

### 4. assets：资源目录

这里主要存放执行任务时可能需要的静态资源。

例如：

- 配置模板。
    
- 文件模板。
    
- 示例数据。
    
- 图片或其他素材。
    

这样设计的好处是职责清晰，后期也更容易维护。

![打开的文件夹里有说明、脚本、参考书和模板](/assets/images/agent/prompt-to-skills/04-framework-skill-folder.png)

## 五、SKILL.md 文件到底怎么写？

接下来看看最核心的部分。

一个标准的 `SKILL.md` 文件大致长这样：

```
---
name: vue-development
description: Develop Vue 3 applications using
  TypeScript and Composition API. Use when
  creating or modifying Vue components.
---

# Vue Development

## Development Rules

- Use Vue 3 Composition API.
- Use TypeScript.
- Prefer <script setup lang="ts">.
- Follow existing project conventions.

## Development Workflow

1. Inspect the existing project structure.
2. Understand the current component patterns.
3. Implement the requested feature.
4. Handle loading, error and empty states.
5. Run relevant tests and checks.

## Common Mistakes

- Do not introduce unnecessary dependencies.
- Do not duplicate existing API logic.
- Do not ignore TypeScript errors.
```

看起来是不是很熟悉？

实际上，它就是 YAML 加 Markdown。

不过，这里有几个值得注意的地方。

### 1. name：Skill 的名称

```
name: vue-development
```

它用来标识这个 Skill。

通常使用小写字母、数字和连字符，名称需要与 Skill 所在的目录名称一致。

例如：

```
vue-development/
    SKILL.md
```

### 2. description：Skill 的描述

```
description: Develop Vue 3 applications using
  TypeScript and Composition API.
  Use when creating or modifying Vue components.
```

这是一个非常重要的字段。

为什么？

因为 Agent 不可能每次都把所有 Skills 的完整内容读取一遍。

它需要先通过名称和描述，判断哪个 Skill 可能与当前任务相关。

所以，description 不应该只是简单介绍这个 Skill，而应该明确说明：

- 这个 Skill 能做什么。
    
- 什么情况下应该使用它。
    

例如：

不太好的描述：

```
description: Vue development guide.
```

更好的描述：

```
description: Develop Vue 3 components using
  TypeScript and Composition API.
  Use when creating or modifying Vue pages.
```

后者能够更清楚地告诉 Agent 什么时候应该使用它。

### 3. Markdown Body：具体的执行说明

Frontmatter 之后，就是我们熟悉的 Markdown 内容。

这里可以写：

- 任务执行步骤。
    
- 编码规范。
    
- 工作流程。
    
- 注意事项。
    
- 常见问题。
    
- 验收标准。
    

我个人建议，尽量把说明写得具体一些。

例如，不要只写：

「编写高质量代码。」

而应该告诉 Agent：

「开发完成后，检查 TypeScript 类型错误，确保没有重复的 API 请求逻辑，并为关键业务逻辑补充测试。」

对于 AI 来说，越明确、越容易验证的要求，通常越有帮助。

## 六、Skills 并不只是一个 Markdown 文件

刚开始了解 Skills 时，我也容易把它理解成一个特殊的 Prompt 文件。

但深入了解之后，我发现它其实更像一个小型的知识包。

它可以把文字说明、代码脚本、参考文档和资源文件组合起来。

举个例子。

假设我要创建一个 Python 数据分析 Skill。

它可以包含：

```
python-data-analysis/
├── SKILL.md
├── scripts/
│   └── validate_data.py
├── references/
│   ├── pandas-guide.md
│   └── visualization-guide.md
└── assets/
    └── report-template.md
```

其中：

- `SKILL.md` 负责告诉 Agent 数据分析应该怎么做。
    
- `validate_data.py` 负责检查数据质量。
    
- `pandas-guide.md` 记录常用 Pandas 操作规范。
    
- `visualization-guide.md` 记录图表设计规范。
    
- `report-template.md` 提供分析报告模板。
    

这样，Agent 在处理数据分析任务时，就可以根据需要读取相关文档、使用脚本和模板。

我觉得这种方式很像我们开发软件时的模块化思想：

把不同职责的内容拆分开，需要什么就使用什么。

## 七、如何在 AI 编程工具中使用 Skills？

有了 Skill 之后，接下来就是如何让 Agent 找到它。

这里需要注意一点：

虽然 Agent Skills Specification 提供了统一的文件格式，但不同 AI 编程工具的 Skill 发现目录和安装方式可能不同。

也就是说，文件格式可以相对统一，但安装位置并不一定统一。

Hugging Face 课程介绍了 Claude Code、Codex、OpenCode 和 Pi 等工具的使用方式。

以 Codex 为例，常见的目录包括：

```
# 项目级 Skills
your-project/
└── .agents/
    └── skills/
        └── vue-development/
            └── SKILL.md
```

这意味着 Skill 可以跟随项目仓库一起提交。

其他项目成员拿到代码后，也能使用同一套项目级规范。

还可以把 Skill 安装在用户级目录：

```
~/.agents/skills/
```

这种方式适合存放个人通用的 Skills。

例如，我可以把自己常用的 Python 开发规范、代码审查规范放在个人目录中，让多个项目共享。

### 项目级 Skill 和个人级 Skill 怎么选？

我的理解是：

**项目级 Skill 适合存放团队共同遵守的知识，个人级 Skill 适合存放自己经常使用的工作方法。**

例如：

|类型|适合存放的内容|
|---|---|
|项目级|项目技术栈、编码规范、业务流程|
|个人级|个人开发习惯、通用代码审查方法|
|团队共享|团队统一的开发和交付流程|

如果一个 Skill 需要在多个 Agent 或多个项目之间共享，还可以通过支持 Skills 的安装器、插件市场或代码仓库进行分发。

需要注意的是，具体路径和安装命令应该以所使用的 Agent 官方文档为准。

## 八、我应该如何开始创建自己的 Skills？

了解了基本概念和文件结构之后，我觉得最好的学习方式还是自己动手创建一个。

不需要一开始就设计非常复杂的 Skill。

可以从自己每天重复做的事情开始。

例如，我经常需要让 AI 帮我写技术博客，那么就可以创建一个 `write-blog` Skill。

目录结构：

```
write-blog/
└── SKILL.md
```

内容可以先这样写：

```
---
name: write-blog
description: Write technical blog articles
  in a friendly and accessible style.
  Use when creating or editing technical blog posts.
---

# Technical Blog Writing

## Writing Style

- Use first-person perspective.
- Keep the language friendly and natural.
- Explain technical concepts in simple language.
- Avoid overly formal expressions.
- Use practical examples whenever possible.

## Article Structure

1. Start with a real problem or personal observation.
2. Explain the core concept.
3. Introduce the implementation or workflow.
4. Discuss practical use cases.
5. Summarize key takeaways.

## Writing Rules

- Do not invent technical details.
- Preserve important technical terminology.
- Use code examples when necessary.
- Avoid unnecessary repetition.
```

以后，当我需要写一篇技术博客时，就可以让 Agent 使用这个 Skill。

它就能按照我提前定义的写作习惯来组织文章。

当然，这只是一个起点。

随着使用次数增加，我还可以不断补充：

- 标题生成规则。
    
- 代码示例规范。
    
- 技术术语处理规则。
    
- 文章排版规范。
    
- 发布前检查清单。
    

慢慢地，这个 Skill 就会成为一套真正适合自己工作习惯的写作流程。

## 九、Skills 的真正价值：让经验可以沉淀和复用

学习完 Hugging Face 的这部分课程，我对 Skills 有了一个更清晰的认识。

以前使用 AI 编程助手时，我更多关注的是如何写好 Prompt。

我会花很多时间思考应该怎么描述需求，怎样提供上下文，怎样让 AI 理解我的意图。

这些当然依然重要。

但 Skills 让我看到了另一种思路：

**与其每次都告诉 AI 应该怎么做，不如把经过验证的工作方法整理成一套可以长期复用的知识。**

这件事其实和软件开发中的很多实践很相似。

我们会把重复使用的代码封装成函数，把通用逻辑抽象成模块，把团队规范写进文档，把自动化检查放进 CI 流程。

现在，我们也可以把自己的专业经验整理成 Skills，让 AI Agent 在需要的时候使用。

对于个人开发者来说，它可以沉淀自己的开发习惯。

对于团队来说，它可以共享项目知识和工作流程。

对于更复杂的 AI Agent 系统来说，Skills 还可以成为不同任务之间可组合的知识模块。

我觉得，未来使用 AI 编程工具的一个重要能力，不只是学会如何向 AI 提问，还包括如何把自己的知识、经验和工作方法组织起来，让 Agent 能够持续使用。

这或许才是 Skills 最值得关注的地方。

---

## 参考资料

本文主要参考 Hugging Face Context Course 的 Unit 1：Agent Skills。

1. [Unit 1: Agent Skills](https://huggingface.co/learn/context-course/unit1/introduction)
    
2. [What Are Agent Skills?](https://huggingface.co/learn/context-course/unit1/what-are-skills)
    
3. [The SKILL.md Format](https://huggingface.co/learn/context-course/unit1/skill-format)
    
4. [Using Skills with Code Agents](https://huggingface.co/learn/context-course/unit1/using-skills)
    

**一句话总结：Prompt 告诉 AI 这次做什么，Skills 则把我们积累的经验变成 AI 可以反复使用的工作指南。**