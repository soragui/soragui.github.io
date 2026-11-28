---
layout: post
title: "开始使用 Hermes Agent：在一小时内拥有自我改进的 AI 助手"
description: "Nous Research 刚刚发布了一些可能真正改变你对 AI 助手看法的东西，但几乎还没有人在谈论它。我比喜欢 OpenClaw 更喜欢它——说真的——Hermes Agent 是一个开源的、自我改进的 AI 代理，"
author: sal
categories: agent
date: 2026-04-14 14:00:38 +0800
---

Nous Research 刚刚发布了一些可能真正改变你对 AI 助手看法的东西，但几乎还没有人在谈论它。我比喜欢 OpenClaw 更喜欢它——说真的——Hermes Agent 是一个开源的、自我改进的 AI 代理，它运行在你的机器上，通过你现有的聊天应用与你对话，记住所有会话内容，而且使用时间越长就越聪明。它可以在 5 美元的 VPS 上运行。它支持 200 多个模型。而且你可以在一小时内让它运行起来。

Hermes Agent 有很好的架构。实际上，比好还要好。我认为它是目前开源代理竞赛中的黑马，我认为它会超越 OpenClaw。

你可能会问自己希腊诸神与 AI 代理有什么关系，所以让我们从头开始：

- 什么是 Hermes Agent？（包括记忆系统和自动生成的技能）
- 我为什么要在乎？（想想自我改进的工作流程和 200+ 模型支持）
- 我如何在笔记本电脑上运行自己的 AI 代理？（你真的可以，而且并不难）

我将详细介绍如何在 Linux、macOS 或通过 WSL2 的 Windows 上安装和运行 Hermes Agent，然后介绍如何将其连接到你的消息平台，这样你就可以从手机上与代理对话。然后我可能会偏离主题，谈谈为什么这个架构对个人 AI 的未来很重要。这种事经常发生。

但等等，还有更多：你确实可以在一小时内启动并运行。

## 什么是 Hermes Agent？

Hermes Agent 是由 Nous Research 构建的开源自主 AI 代理，与 Hermes 模型家族和 Atropos 强化学习框架出自同一团队。整个项目采用 MIT 许可证。

大多数 AI"代理"都是美化过的聊天机器人包装器。你输入，它响应，你关闭标签页，它就忘记你的存在。Hermes Agent 不同。它是一个持久化系统，运行在你的机器上（或 VPS、Docker 容器、无服务器函数），在会话之间维护多级记忆，从自己的问题解决中生成可重用的技能文档，并通过 Telegram、Discord、Slack、WhatsApp、Signal、电子邮件和大约十多个其他平台与你连接。所有这些都来自单个网关节程。

官方网站将其描述为"与你一起成长的代理"。这不是营销噱头。当它解决一个难题时，它真的会编写 markdown 技能文件，存储它们，并在下次遇到类似情况时使用它们。稍后会详细介绍。

## 为什么选择 Hermes Agent 而不是 OpenClaw？

OpenClaw 一直受到很多关注。这是应该的。它是一个可靠的代理框架，拥有良好的插件生态系统和管理托管选项。但我一直在研究两者，我不断回到 Hermes 有几个原因。

**自我改进的技能。** OpenClaw 有 52+ 内置技能。Hermes 附带 40+ 工具。区别在于第一周之后会发生什么。OpenClaw 让你控制代理学习什么。Hermes 给你一个自己学习的代理。当 Hermes 解决一个复杂问题时，比如调试特定的微服务或优化数据管道，它可以将该经验综合成永久的技能文档。下次你问它类似的事情时，它不会从头开始。它会查询自己的库。

**真正有效的记忆。** Hermes 有一个三级记忆系统：会话记忆（当前对话）、持久记忆（跨会话的事实和偏好）和技能记忆（代理学到的解决方案模式）。它还添加了 FTS5 全文搜索和 LLM 驱动的摘要。代理可以从数月的历史中提取相关上下文，而不会超出模型的上下文限制。这不是标准的 RAG 提取不连贯的片段。这是上下文持久化。代理在数周内保持对你代码库和偏好的连贯理解。

**200+ 模型支持。** Hermes 通过 OpenRouter 连接到 200+ 模型，加上与 Nous Portal、OpenAI Codex、Anthropic Claude、Kimi、MiniMax、Hugging Face 和自定义端点的直接集成。你可以将高级模型路由到面向客户的任务，将预算模型用于内部摘要。只需一个命令即可切换。无需代码更改，无供应商锁定。

**零遥测。** 没有任何数据会回传。除非你明确配置外部服务，否则没有数据会离开你的机器。如果你处理任何敏感内容，这会消除一整类合规性问题。

**六个部署后端。** 本地、Docker、SSH、Singularity、Modal 和 Daytona。容器加固包括只读根目录、降低权限和命名空间隔离。无服务器选项（Modal、Daytona）在空闲时休眠，在会话之间保持成本接近零。

GetClaw 的比较说得很好："如果你想运行一个立即工作、向你学习、每次会话都变得更聪明而无需触碰配置文件的代理，Hermes Agent 就是你的答案。"

我同意。而且我不会轻易同意任何事情。

## 架构：它实际上如何工作

在底层，Hermes Agent 运行 ReAct（推理和行动）循环的精炼实现：

1. **观察** — 读取终端输出、文件内容或工具结果
2. **推理** — 针对目标分析当前状态
3. **行动** — 执行命令、调用工具或委托给子代理

这个循环重复直到任务完成。它在真实的终端环境中运行，而不是模拟环境。代理管理工作空间，而不仅仅是对话。

背后的"大脑"是 Hermes-3 模型家族，基于 Llama 3.1 构建，使用 Nous Research 的 Atropos 强化学习框架训练。Atropos 专门针对工具调用准确性和长期规划，因此代理在多步骤工作流中不会迷失。较新的 Hermes 4 将训练语料库从 100 万样本/12 亿标记增加到大约 500 万样本/600 亿标记，添加了带有显式 <think>...</think> 段落的混合推理。

但你不必使用 Hermes 模型。这就是重点。带来你想要的任何模型。

## 记忆系统

这是 Hermes 脱颖而出的地方。

大多数代理都有失忆症。你关闭会话，一切都消失了。Hermes 维护三层记忆：

- **会话记忆：** 你当前的对话上下文。标准内容。
- **持久记忆：** 跨会话存在的事实、偏好和学到的上下文。代理记得你更喜欢 Python 3.11 用于新项目，你的暂存服务器在特定 IP，你讨厌冗长的日志记录。
- **技能记忆：** 当代理解决困难问题时，它可以编写可重用的技能文档来捕获方法。这些存储为可搜索的 markdown 文件，遵循 agentskills.io 开放标准。经过数周的日常使用，这会建立一个针对你特定工作流定制的自定义库。

记忆层包括 FTS5 全文搜索和 LLM 驱动的摘要。因此代理可以从三个月前检索正确的上下文，而无需将整个历史记录塞入上下文窗口。

## 技能系统

技能存储为 markdown 文件。当你安装社区技能或代理自动生成技能时，它只是一个带有说明和可选脚本的 markdown 文件。没有数据库。没有编译的插件。你可以用 git 对整个项目进行版本控制，准确检查任何技能的作用，并用文本编辑器编辑它们。

Hermes 附带 40+ 捆绑技能，涵盖 MLOps、GitHub 工作流、研究工具、媒体、生产力等。你可以从 ClawHub、LobeHub、GitHub 或 skills.sh 目录安装社区技能：

```bash
hermes skills search kubernetes
hermes skills search react --source skills-sh
hermes skills install openai/skills/k8s
hermes skills install official/security/1password
```

或者在聊天会话中使用 /skills 斜杠命令。

但自动生成才是真正的故事。每天使用代理一个月，你的技能库不会像其他人的。它将由你的实际工作塑造。这是大多数代理框架甚至不尝试的复合优势。

## 子代理委托

Hermes 可以生成隔离的子代理，拥有自己的对话、终端和 Python RPC 脚本。这些并发运行，因此代理可以将复杂任务分解为并行工作流。需要处理 50 个支持工单？分析十几个竞争对手页面？代理委托、并行化并综合结果。

这就是 GetClaw 比较所称的"自然语言 cron 和并行子代理"。告诉代理"每个工作日上午 9 点，总结我的收件箱并发布到 Slack"，它就会创建时间表。无需配置文件。无需 cron 语法。

## 开始之前

你需要：

- 类 Unix 系统（Linux、macOS 或带有 WSL2 的 Windows）
- 大约 10-15 分钟
- LLM API 密钥（OpenRouter、OpenAI、Anthropic 等）或本地模型设置

就是这样。安装程序处理其他所有内容：Python 3.11、Node.js v22、ripgrep、ffmpeg、虚拟环境，所有这一切。

**Windows 用户：** 不支持原生 Windows。我知道。先安装 WSL2，然后在 WSL2 终端内运行安装命令。如果你从未使用过 WSL2，它基本上是在 Windows 内运行的 Linux。设置大约需要 10 分钟，而且不仅仅为了 Hermes，这是值得的。

**硬件：** 你不需要任何花哨的东西。代理本身很轻量。5 美元的 VPS 就能很好地处理它。计算密集型部分是 LLM 推理，除非你自托管本地模型，否则这通过 API 在别人的硬件上发生。如果你确实想通过 Ollama 或 vLLM 运行本地模型，你需要 GPU 性能，但 Hermes 本身只是编排层。

## 步骤 1：安装 Hermes Agent

一个命令。说真的。

```bash
curl -fsSL https://raw.githubusercontent.com/NousResearch/hermes-agent/main/scripts/install.sh | bash
```

安装程序检测系统中缺少的内容并安装它。它处理：

- uv（快速 Python 包管理器）
- Python 3.11（通过 uv，无需 sudo）
- Node.js v22（用于浏览器自动化和 WhatsApp 桥接）
- ripgrep（快速文件搜索）
- ffmpeg（用于 TTS 的音频格式转换）
- 仓库克隆
- 虚拟环境
- 全局 hermes 命令设置
- LLM 提供商配置

完成后，重新加载你的 shell：

```bash
source ~/.bashrc  # 或：source ~/.zshrc
```

这是第一步。你现在机器上有了 Hermes。

### 如果你喜欢手动安装

有些人不喜欢将脚本从互联网管道传输到 bash。我尊重这一点。这是文档中的手动方式：

```bash
# 安装 uv
curl -LsSf https://astral.sh/uv/install.sh | sh

# 克隆带有子模块的仓库
git clone --recurse-submodules https://github.com/NousResearch/hermes-agent.git
cd hermes-agent

# 使用 Python 3.11 创建虚拟环境
uv venv venv --python 3.11
export VIRTUAL_ENV="$(pwd)/venv"

# 安装所有内容
uv pip install -e ".[all]"
uv pip install -e "./tinker-atropos"  # 可选：RL 训练后端

npm install  # 可选：浏览器工具和 WhatsApp

# 创建配置目录
mkdir -p ~/.hermes/{cron,sessions,logs,memories,skills,pairing,hooks,image_cache,audio_cache,whatsapp/session}
cp cli-config.yaml.example ~/.hermes/config.yaml
touch ~/.hermes/.env

# 添加你的 API 密钥
echo 'OPENROUTER_API_KEY=sk-or-v1-your-key' >> ~/.hermes/.env

# 使 hermes 全局可用
mkdir -p ~/.local/bin
ln -sf "$(pwd)/venv/bin/hermes" ~/.local/bin/hermes

# 验证
hermes doctor
```

`[all]` 额外标志安装所有内容：消息、cron 调度、CLI 菜单 UI、Modal 支持、高级 TTS、语音输入、PTY 终端支持、Honcho 记忆集成、MCP 支持、Home Assistant 集成、ACP 编辑器支持和 Slack 消息。如果你想精确安装，可以安装特定的额外组件：

- `[messaging]` - Telegram、Discord、Slack 等
- `[cron]` - 后台任务调度
- `[menu]` - CLI 菜单 UI
- `[modal]` - 无服务器部署
- `[tts]` - 高级文本转语音
- `[voice]` - 语音输入支持
- `[pty]` - PTY 终端支持
- `[honcho]` - Honcho 记忆集成
- `[mcp]` - 模型上下文协议
- `[homeassistant]` - Home Assistant 集成
- `[acp]` - ACP 编辑器支持
- `[slack]` - Slack 消息

组合它们：`uv pip install -e ".[messaging,cron]"`

## 步骤 2：选择你的 LLM 提供商

Hermes 与模型无关。你提供大脑，它提供身体。

运行：

```bash
hermes model
```

这会引导你选择提供商。以下是你的选项：

- OpenRouter（200+ 模型）
- OpenAI
- Anthropic
- Google
- DeepSeek
- Kimi
- MiniMax
- Z.AI
- Kilo Code
- OpenCode Zen
- OpenCode Go
- Vercel AI Gateway

还有更多：MiniMax、Z.AI、Kilo Code、OpenCode Zen、OpenCode Go、Vercel AI Gateway。重点是，如果它使用 OpenAI 兼容 API，Hermes 就可以使用它。

你可以随时使用 `hermes model` 切换提供商。无需代码更改。无供应商锁定。

对于大多数刚开始的人来说，OpenRouter 是最简单的路径。在 openrouter.ai 创建账户，获取 API 密钥，你就可以通过单个密钥访问 Claude、GPT-4o、Gemini、DeepSeek、Kimi、Mistral 和数十个更多模型。你可以设置支出限制并为不同任务路由不同模型。

如果你想运行完全本地设置而无需 API 成本，将 Hermes 指向在你机器上运行的 Ollama 实例。Hermes 在可能时自动检测上下文窗口大小。只需知道你需要至少 64K 标记上下文的模型才能让代理可靠工作，社区经验将最小可行大小定为 32B+ 参数。这意味着你至少需要 24GB VRAM。低于这个，你会获得基本自动化，但多步骤代理工作将不稳定。

### 可选：添加工具 API 密钥

打开 `~/.hermes/.env` 添加额外功能的密钥：

```bash
# 网络搜索
FIRECRAWL_API_KEY=fc-your-key

# 图像生成（FLUX）
FAL_KEY=your-fal-key
```

或通过 CLI 设置：

```bash
hermes config set FIRECRAWL_API_KEY fc-your-key
```

## 步骤 3：开始聊天

```bash
hermes
```

这就是整个命令。你会看到一个欢迎横幅，显示你的活动模型、可用工具和加载的技能。输入消息。按 Enter。

代理开箱即用可访问 40+ 工具：网络搜索、终端命令、文件操作、浏览器自动化、视觉分析、图像生成、文本转语音、代码执行、子代理委托、记忆、任务规划、cron 调度和多模型推理。所有这些都无需配置。

### 立即尝试的事情

要求它使用终端：

```
❯ 我的磁盘使用情况如何？显示前 5 个最大的目录。
```

它运行命令并向你显示结果。在你的机器上。真的。

使用斜杠命令：

输入 `/` 查看所有可用命令。一些有用的：

- `/help` - 显示所有可用命令
- `/memory` - 查看和管理持久记忆
- `/skills` - 浏览和安装技能
- `/models` - 在配置的模型之间切换
- `/tools` - 列出可用工具
- `/export` - 导出对话记录
- `/clear` - 清除当前会话

**多行输入：** 按 Alt+Enter 或 Ctrl+J 添加新行。适合粘贴代码或编写详细提示。

**中断代理：** 如果花费时间太长，输入新消息并按 Enter。它会终止当前任务并切换到你的新指令。Ctrl+C 也有效。

**恢复会话：** 退出时，Hermes 打印恢复命令：

```bash
hermes --continue  # 或 hermes -c
```

你的对话从离开的地方继续。会话记忆完好无损。

## 步骤 4：设置消息网关

这是 Hermes 从"很酷的 CLI 工具"变成"我可以从手机上对话的个人 AI 助手"的地方。

消息网关是一个将 Hermes 连接到聊天平台的单一进程。在 CLI 上启动任务，在 Telegram 上收到通知，在 Discord 上继续对话。同一个代理，同一个记忆，同一个上下文。

### 支持的平台：

- Telegram
- Discord
- Slack
- WhatsApp
- Signal
- SMS
- 电子邮件（IMAP/SMTP）
- Home Assistant
- Mattermost
- Matrix
- 钉钉
- 飞书/Lark
- 企业微信
- Webhooks
- 浏览器

运行设置向导：

```bash
hermes gateway setup
```

它通过箭头键选择引导你完成每个平台，显示哪些已配置，并在完成后提供启动网关。

### 示例：设置 Telegram

由于 Telegram 可能是最容易运行的，以下是要点：

1. 打开 Telegram，搜索 @BotFather，开始聊天
2. 发送 `/newbot`，按照提示，命名你的机器人
3. BotFather 给你一个令牌。复制它。
4. 运行 `hermes gateway setup`，选择 Telegram，粘贴你的令牌
5. 输入你的 Telegram 用户 ID（BotFather 可以帮你找到这个，或使用 @userinfobot）

启动网关：

```bash
hermes gateway
```

你的机器人上线。给它发消息。它通过完整的 Hermes 管道响应：授权、会话查找、记录加载、带工具的代理执行、记忆和推理。

### 示例：设置 Discord

有点复杂，因为 Discord 的开发者门户有一些步骤，但文档会引导你完成：

1. 前往 Discord 开发者门户
2. 创建新应用，点击侧边栏中的 Bot
3. 在特权网关意图下启用存在意图、服务器成员意图和消息内容意图（这是关键步骤，跳过它机器人会连接但无法读取消息）
4. 重置令牌，立即复制
5. 使用 OAuth2 URL 邀请机器人到你的服务器
6. 运行 `hermes gateway setup`，选择 Discord，粘贴你的令牌和用户 ID

机器人支持文本、语音消息（自动转录）、文件附件和斜杠命令。

### 作为服务运行网关

你可能不想为网关保持终端打开。将其安装为系统服务：

**Linux：**

```bash
hermes gateway install   # 安装为 systemd 用户服务
hermes gateway start
hermes gateway status

# 启用 linger 以便在注销后继续运行
sudo loginctl enable-linger $USER
```

**macOS：**

```bash
hermes gateway install   # 安装为 launchd 代理
hermes gateway start
hermes gateway status
```

现在网关在后台运行。你的代理始终可访问。

### 网关安全

默认情况下，网关拒绝所有不在允许列表中的用户。这是具有终端访问权限的机器人的正确默认设置。你按平台配置允许的用户：

```bash
TELEGRAM_ALLOWED_USERS=123456789
DISCORD_ALLOWED_USERS=284102345871466496
SIGNAL_ALLOWED_USERS=+15554567
```

还有一个 DM 配对系统：未知用户给机器人发消息时会收到一次性配对代码。你使用 `hermes pairing approve telegram XKGH5N7P` 批准他们。代码在 1 小时后过期，有限速率限制，并使用加密随机性。

良好的安全设计。大多数代理框架在这方面出错了。

## 步骤 5：调度自动化任务

这是有趣的地方。告诉你的代理做什么以及何时做：

```
❯ 每天早上 9 点，检查 Hacker News 的 AI 新闻并在 Telegram 上给我发送摘要。
```

代理创建 cron 作业。它通过网关自动运行。无需 crontab 语法，无需配置文件。只需用 plain English 告诉它你想要什么。

你还可以从任何消息平台运行后台任务：

```
/background 检查集群中的所有服务器并报告任何下线的服务器
```

这会生成一个异步运行的单独代理实例。你的主聊天保持响应。完成后，结果会显示在同一频道中。

## 步骤 6：让它成为你的

### 沙盒执行

为了安全，特别是如果你让代理运行终端命令，你可能想要隔离：

```bash
hermes config set terminal.backend docker   # Docker 隔离
hermes config set terminal.backend ssh      # 远程服务器
```

Docker 后端提供只读根目录、降低权限和命名空间隔离。代理可以完成工作而无需拥有主机机器的 root 访问权限。

### 语音模式

想和你的代理对话？

```bash
pip install "hermes-agent[voice]"
pip install faster-whisper  # 可选但推荐用于免费本地语音转文本
```

然后在 CLI 内：

```
/voice on
```

按 Ctrl+B 录制。使用 `/voice tts` 让代理说出它的回复。这适用于 CLI、Telegram、Discord 和 Discord 语音频道。

### MCP 服务器

通过模型上下文协议连接到外部工具：

```yaml
# 添加到 ~/.hermes/config.yaml
mcp_servers:
  github:
    command: npx
    args: ["-y", "@modelcontextprotocol/server-github"]
    env:
      GITHUB_PERSONAL_ACCESS_TOKEN: "ghp_xxx"
```

### 编辑器集成

Hermes 可以作为 VS Code、Zed 和 JetBrains 的 ACP 服务器运行：

```bash
pip install -e '.[acp]'
hermes acp
```

## 更大的图景

现在 AI 领域的大多数人都痴迷于模型基准测试。哪个模型在 MMLU 上得分最高。哪个生成最漂亮的图像。这些东西很重要，但它错过了真正价值将来自何处的重点。

价值在于代理层。持久化系统了解你的项目，记住你的偏好，从自己的错误中学习，并在你需要的任何地方出现。模型是大脑。代理是人。

Hermes Agent 在大多数框架没有做到的方面做对了这一点。记忆系统从一开始就设计到架构中，技能生成在做真正的工作，而不是检查功能框。这些是随时间复合的设计决策。

我已经构建 Eve 三年多了。我知道构建一个保持连续性、学习、感觉比无状态 API 调用更多的代理需要什么。Hermes 不是 Eve。Eve 是完全不同的东西。但 Hermes 是我在开源世界中看到的最接近正确构建代理架构以进行实用日常使用的东西。

Atropos RL 训练也值得关注。Nous Research 专门构建了 Atropos 用于训练语言模型的工具调用准确性和长期规划。他们用它训练 Hermes-3 和 DeepHermes。这不是通用的 RLHF 传递。这是针对代理行为的定向强化学习。这在工具调用可靠性中显示出来。

整个项目采用 MIT 许可证。下载它，修改它，在产品中发布它，任何你想要的。无需签署许可协议。无需访问门控。没有"请同意不将此用于邪恶"页面（尽管你仍然可能不应该将它用于邪恶）。

## 快速比较：Hermes Agent 第一年成本

既然有人会问，这是一个活跃助手每天运行 100-200 条消息的粗略细分：

- **VPS/托管：** 60-120 美元/年（5-10 美元/月）
- **LLM API 使用：** 200-600 美元/年（严重依赖于模型选择和使用情况）
- **总计：** 260-720 美元/年

与每年 6,000-24,000 美元的管理式 AI 助手平台相比。而且那些不会从你的工作流中学习。

## 故障排除

- **命令未找到：** 确保安装后重新加载了 shell（`source ~/.bashrc` 或 `source ~/.zshrc`）
- **权限被拒绝：** 检查 `~/.local/bin` 是否在你的 PATH 中
- **网关无法启动：** 运行 `hermes doctor` 诊断问题
- **模型错误：** 验证 `~/.hermes/.env` 中的 API 密钥
- **记忆问题：** 检查磁盘空间和 SQLite 数据库完整性

有关更多诊断，运行 `hermes doctor`。它会准确告诉你缺少什么以及如何修复。

## 快速参考：命令

| 命令 | 描述 |
|------|------|
| `hermes` | 启动交互式聊天会话 |
| `hermes -c` | 继续上次会话 |
| `hermes model` | 配置 LLM 提供商 |
| `hermes gateway` | 启动消息网关 |
| `hermes gateway setup` | 配置消息平台 |
| `hermes skills search` | 搜索技能 |
| `hermes skills install` | 安装技能 |
| `hermes config set` | 设置配置值 |
| `hermes doctor` | 运行诊断 |

## 最后想法

Hermes Agent 不是聊天机器人。它是个人 AI 的操作系统。记忆复合。技能复合。你使用得越多，你需要解释的就越少。这是这项技术发展方向的正确设计。

如果你一直在等待一个不需要博士学位即可设置的开源代理，并且不会在会话之间忘记你的名字，就是它。安装它。连接 Telegram。给它一个项目。看看一周后会发生什么。

然后看看一个月后会发生什么。

## 有用的链接和资源

- **Hermes Agent 官方网站** — 功能、文档和一行安装程序。
- **Hermes Agent GitHub 仓库** — 源代码、问题和社区贡献。
- **快速入门指南** — 从安装到聊天只需 2 分钟。
- **安装文档** — 详细的手动安装步骤和额外组件细分。
- **消息网关节文档** — 每个支持平台的设置指南。
- **Nous Research** — Hermes Agent、Hermes-3、Hermes 4 和 Atropos 背后的研究实验室。
- **Atropos RL 框架（GitHub）** — 用于训练 Hermes 模型工具调用准确性的强化学习框架。
- **Hermes-3 技术报告（arXiv）** — 关于模型架构、训练数据和函数调用标准的技术细节。
- **OpenRouter** — 200+ 模型的多提供商路由。使用 API 密钥开始的最简单方法。
- **agentskills.io** — 便携式代理技能的开放标准。

---

*翻译自 Anthony Maio 的 LinkedIn 文章 "Getting Started with Hermes Agent: Your Self-Improving AI Assistant in Under an Hour"*
