---
layout: post
title: "认识 Crush：Charm 做的终端编程智能体"
description: "最近又看到 Crush。查了一圈，它是 Charm 做的终端编程智能体，多模型，还把 LSP 当真用。先把来龙去脉和跟 Claude Code、Codex、Pi 的差别记下来。"
author: sal
categories: agent
date: 2026-12-01 16:08:26 +0800
image: assets/images/agent/crush/cover.png
---
![封面：认识 Crush](/assets/images/agent/crush/cover.png)

最近还是在围着 AI 智能体转。Claude Code、Codex、Pi 这些我都碰过一点。后来又冒出来一个名字叫 Crush，仓库在 [charmbracelet/crush](https://github.com/charmbracelet/crush)，文档在 [crush.charm.land](https://crush.charm.land/)。

说实话，我现在对「又一个 Agent」有点麻木。但还是想先搞清楚：它到底是什么，谁做的，和我已经知道的那几个差在哪。不然工具越来越多，自己只会更两眼一抹黑。

这篇就是把查到的东西写清楚。不是测评榜，也不是安利文。

## 它到底是个什么东西

Crush 跑在终端里。你跟它说话，让它看项目、改文件、跑命令。它把你平时那些工具，接到你选的大模型上。

主战场是终端 TUI，不是网页聊天，也不是先做成 IDE 插件。这一点和 Claude Code、Codex、Pi 算一路：都是在终端里干活。

装好之后直接敲 `crush` 就能进。第一次会让你选模型。官方会推一个叫 Hyper 的，也可以自己接 Key，或者其他兼容接口。

## 谁在做：Charm

Crush 现在挂在 [charmbracelet](https://github.com/charmbracelet) 下面，官网是 [charm.land](https://charm.land/)。大家一般就叫 Charm。

如果你平时觉得有些 CLI、TUI 特别好看，多半间接用过他们的东西：

- Bubble Tea
- Lip Gloss
- Glamour
- Gum

Charm 这几年一直在把命令行做成正经界面。Crush 在我看来，就是他们把这套终端功底，接到「智能体写代码」上了。这点挺对味的：不是先有模型厂，再随便补一个丑 CLI；而是终端这帮人，自己杀进 Agent 赛道。

## 怎么来的

Charm 官方博客有一篇 [Crush, Welcome Home](https://charm.land/blog/crush-comes-home/)，2025 年 7 月 30 日，Christian Rocha 写的。按那篇的说法，大致是：

1. Kujtim Hoxha 用 Go，加上 Charm 那套 Bubble Tea / Lip Gloss / Glamour，做了一个终端编程智能体。
2. Charm 觉得这人又懂他们的栈，又懂 LLM，很对路。
3. Christian 还专门跑去科索沃见了对方。
4. 项目后来归到 Charm，原作者继续带着，团队一起支持。名字就叫 Crush。

所以它不是大厂随手附赠的 CLI。更像是：本来就长在 Charm 技术栈上，后来「回家」了。

社区里也有人提过它和早期 OpenCode 那条线有渊源，名字、仓库归属还闹过分歧。这块我没亲历，也不想写成八卦。我自己用的时候，就认现在的官方仓库 `charmbracelet/crush` 和 Charm 自己的说明。

仓库大概 2025 年 5 月创建，7 月底前后公开讲「回家」。到现在星数已经不少，终端 Agent 圈里也常被拿出来比。

![Crush 怎么来到 Charm](/assets/images/agent/crush/01-timeline-crush-origin.png)

## 我觉得它强在哪

看 README 和文档，再对照自己平时用 Agent 时卡住的地方，我觉得这几条比较实在。

**模型不绑死一家。**  
Claude Code 基本围着 Claude，Codex 基本围着 OpenAI。Crush 一开始就按多模型来，也能走兼容接口自己加。更实用的是：会话中间还能换模型，上下文尽量留着。这个对我挺重要。有的活 Claude 顺手，有的活别的模型更合适，我不想为了换模型把对话砍断重来。

**终端体验是老本行，而且 UI 真能改。**  
很多 Agent 也有 TUI，但 Crush 背后是 Charm 自己那套。界面、交互、各种终端适配，他们做了很多年。官方说 macOS、Linux、Windows，甚至 Android、几类 BSD 都算一等公民。装的方式也多：brew、npm、winget、scoop、Nix、系统包、`go install` 都行。

更重要的是：它不只是「好看一点」，主题可以切、可以改、可以自己做一份。换个 `gruvbox-dark`、`rose-pine`，或者只改 `primary`、`bg_base`，界面气质就不一样。这点和很多绑死一套皮肤的 Agent 差很多。具体怎么配，下面单独写一节。

**会话能按项目拆。**  
不是开一个终端聊完就散。一个项目里可以挂多个会话。今天改前端、明天查 bug，可以分开，也可以回头接着干。项目里还能弄类似 `CRUSH.md` 这种说明，让后续会话先知道项目大概什么样。这类「项目记忆」现在大家都在做，Crush 也有自己的做法。

**把 LSP 当真用。**  
这一点我比较在意。很多 Agent 其实就是把文件内容塞给模型，有点像瞎读。Crush 会接 Language Server，像你在编辑器里一样拿符号、诊断。类型、引用、报错，会扎实一点。它不是当彩蛋提一句，是正式能力。

**能扩展，也能接外面的事。**  
MCP 支持 `http`、`stdio`、`sse`。不够用就往外接。还有一类 Channel：外面 CI 挂了、webhook 来了，可以推进会话里。不一定每次都要你先打字。这个对不对胃口另说，至少说明它想做「活在工作流里」，不只是聊天框。

**默认会问权限。**  
写文件、改文件、大多数命令，默认先弹确认。只读的、比较安全的可以少问。我能理解：终端 Agent 权限太大了，默认全放飞更吓人。用久了可能会烦，官方也能调。关键还是自己心里清楚：一点同意，就等于让它在你机器上动手。

**许可证要留个心眼。**  
用的是 FSL-1.1-MIT。个人学、自己干活，一般问题不大。想再分发、做成竞争服务，限制会比 MIT / Apache 严。每个版本两年后转 MIT。公司若要二次封装，先把许可证读完再说。

![Crush 的几个关键特点](/assets/images/agent/crush/02-infographic-crush-features.png)

## 和 Claude Code、Codex、Pi 比，我怎么看

不是谁碾压谁。是押的点不一样。

![四个终端智能体，各押什么](/assets/images/agent/crush/03-comparison-four-agents.png)

| 对比项 | Crush | Claude Code | Codex CLI | Pi |
|--------|-------|-------------|-----------|----|
| 谁在推 | Charm | Anthropic | OpenAI | Pi 那条开源线 |
| 主形态 | 终端 TUI | 终端为主 | 终端 CLI | 终端，还能脚本化 / SDK |
| 模型 | 多模型，可中途换 | 基本绑 Claude | 基本绑 OpenAI | 多模型，扩展很强 |
| 我印象里的突出点 | 终端好看可定制、LSP、会话 | 和 Claude 深度绑定，功能全 | 和 ChatGPT/Codex 订阅打通 | 核心故意做小，自己拼 |
| 许可 | FSL-1.1-MIT | 偏产品/订阅 | 相对开放 | MIT，很开 |

**Claude Code：**  
优势很明显，和 Claude、Anthropic 那套贴得紧。Skills、Hooks、权限、子代理，很多开箱就能用。你要是已经吃进它的目录约定和 Skills，短期换 Crush 会疼。Crush 更适合你不想只绑 Claude，又在意终端体验、LSP 的时候。

**Codex：**  
你本来就在用 ChatGPT / Codex 订阅，它很自然。Crush 这边模型更宽，终端 UI 更像卖点。Codex 在沙箱、和 OpenAI 账号体系上更有自己的牌。已经买了 OpenAI 生态，Codex 省心；想换模型更自由、终端好一点，Crush 值得摸一下。

**Pi：**  
我之前也关注过。Pi 的思路很极端：核心尽量小，很多东西靠扩展自己拼。适合想改 harness、把 Agent 捏成自己工具的人。Crush 更产品化一点，会话、LSP、权限弹窗、MCP 都在主线里。你要是烦工具太重、想自己装配，看 Pi；想打开就能用、终端别太糙，Crush 更接近。

## 我自己会怎么选

![Crush 适合谁](/assets/images/agent/crush/04-infographic-who-fits.png)

我会更想试 Crush，如果：

- 日常就泡在终端里，在意好不好用。
- 不想被一家模型厂绑死。
- 希望 Agent 能借 LSP，别只会裸读文件。
- 想按项目拆会话，别所有事挤一个长对话。

我可能没那么急，如果：

- Claude Code 已经用很深，Skills / Hooks 都顺了，短期只想提效。
- 主要就用 OpenAI，Codex 够用。
- 就想要极简核心、自己造轮子，那还是 Pi 更对味。
- 有二次分发需求，得先过 FSL。

对我自己，Crush 的吸引力主要就这几块：Charm 的终端功底、**UI 能定制还更好看**、多模型、把 LSP 当真。会不会当主力，还得后面真正丢进项目里才知道。工具这东西，我觉得还是服务于自己的项目和学习，没必要先站队。

## 我觉得 Crush 的 UI 更突出：主题怎么定制

终端 Agent 用久了，你会发现一件事：界面丑、配色别扭，其实会影响愿不愿意天天开它。Crush 这块是 Charm 的老本行，内置好几套主题，还能自己改调色板。

### 配置文件在哪

现在主推的是 Bash 风格的 `crushrc`（像 `.bashrc`，启动时执行）。JSON 的 `crush.json` 还能用，但官方已经标成 deprecated，新功能不一定跟。

查找顺序大致是（数字越小优先级越高）：

| 优先级 | Unix / macOS | Windows |
|--------|--------------|---------|
| 1 | 项目里 `./.crushrc` | `.\.crushrc` |
| 2 | 项目里 `./crushrc` | `.\crushrc` |
| 3 | 全局 `~/.config/crush/crushrc` | `%USERPROFILE%\.config\crush\crushrc` |

也就是说：项目配置会盖过全局。同一目录里如果既有 `crushrc` 又有旧的 `crush.json`，会合并，并且 `crushrc` 优先。

主题调色板文件放在全局配置目录下的 `themes/`：

- macOS / Linux：`~/.config/crush/themes/我的主题.json`
- Windows：`%USERPROFILE%\.config\crush\themes\我的主题.json`

数据目录（会话状态那些）是另一回事，一般在 `~/.local/share/crush` 或 `%LOCALAPPDATA%\crush`，别跟配置目录混了。

![Crush 配置文件放哪](/assets/images/agent/crush/05-framework-config-locations.png)

### 怎么切换、怎么改

最快的方式是在 Crush 里面：

1. `ctrl+p` 打开命令面板
2. 选 **Themes**
3. 上下浏览时会实时预览，`enter` 确认，`esc` 取消

想改某个主题：在 Themes 列表里选中它，按 `ctrl+e`，边改边预览，`enter` / `ctrl+s` 保存。改完的用户主题就落在上面的 `themes/` 目录。

也可以在配置里写死当前主题。旧 JSON 写法大概是：

```json
{
  "$schema": "https://charm.land/crush.json",
  "options": {
    "tui": {
      "active_theme": "gruvbox-dark"
    }
  }
}
```

新一点的做法是在 `crushrc` 里用 `option ui ...` 调界面相关项。主题名本身仍可用 `active_theme` 那一套（兼容旧配置）。日常我更建议：先在 Themes 对话框里挑顺眼的，再决定要不要落到配置文件。

![怎么切换和改 Crush 主题](/assets/images/agent/crush/06-flowchart-theme-switch.png)

### 内置主题有哪些

官方 README 里列过这些（名字是配置里用的 id）：

| 显示名 | 配置名 |
|--------|--------|
| Charmtone Pantera（默认） | `charmtone-panther` |
| Gruvbox Dark | `gruvbox-dark` |
| Keanu | `keanu` |
| Rosé Pine | `rose-pine` |
| Rosé Pine Moon | `rose-pine-moon` |
| Rosé Pine Dawn | `rose-pine-dawn` |
| KITT | `kitt` |

默认是 `charmtone-panther`。想换气质，先从这几个试起就够。

### 自定义主题：JSON 里能改哪些参数

自定义主题是一个 JSON 文件。常见写法是：先指定一个 `base`（继承某套内置），再只覆盖你想改的颜色。

```json
{
  "base": "gruvbox-dark",
  "primary": "#ff6b6b",
  "bg_base": "#1a1a2e"
}
```

文件名比如 `my-theme.json`，放到 `themes/` 下，然后把 `active_theme` 设成 `my-theme`，或者在 Themes 对话框里选。

颜色值一般用 `#rgb` / `#rrggbb`，也可以用 ANSI 序号（0–255），部分地方还认 CharmTone 颜色名。空着的字段会从 `base` 继承。

调色板字段很多，源码里 `Palette` 是完整清单。按用途大概分这几类（写配置时用左边的 key）：

**主色 / 文本 / 背景**

- `primary` `secondary` `accent` `keyword`
- `fg_base` `fg_subtle` `fg_more_subtle` `fg_most_subtle`
- `bg_base` `bg_most_visible` `bg_less_visible` `bg_least_visible`
- `on_primary` `separator`

**状态色**

- `destructive` `destructive_subtle` `error`
- `warning` `warning_subtle` `attention` `busy`
- `info` `info_more_subtle` `info_most_subtle`
- `success` `success_more_subtle` `success_most_subtle`

**Diff**

- `diff_insert_fg` `diff_insert_code_bg` `diff_insert_gutter_bg`
- `diff_delete_fg` `diff_delete_code_bg` `diff_delete_gutter_bg`

**模式 / 按钮**

- `yolo` `plan` `plan_more_subtle`
- `button` `button_subtle` `button_inactive` `button_hovered`

**ANSI 16 色**（终端原始输出重映射时用）

- `ansi_black` … `ansi_white`
- `ansi_bright_black` … `ansi_bright_white`

刚开始真没必要全改。我自己会先换内置主题；不满意再只动 `primary`、`bg_base`、`fg_base` 这几个，观感就会差很多。

![自定义主题主要改哪些参数](/assets/images/agent/crush/07-infographic-theme-params.png)

### 除了主题，UI 还能调什么

在 `crushrc` 里可以用 `option ui`，和「好不好看、好不好用」直接相关的大致有：

```bash
option ui compact true          # 更紧凑的聊天布局
option ui diff unified          # 或 split，diff 展示方式
option ui transparent true      # 用终端背景，半透明感
option ui mouse false           # 关掉 TUI 鼠标捕获，方便终端/tmux 自己选中复制
option ui nerd-fonts true       # 强制开/关 Nerd Font 图标
option ui scrollbar always      # default / always / never
option ui exit-banner compact   # default / compact / none，退出后的横幅
option ui completions-max-depth 4
option ui completions-max-items 200
```

这些和主题是两层事：主题管配色；`option ui` 管布局、鼠标、滚动条、diff 样式。合在一起，Crush 的界面才真的能捏成自己喜欢的样子。

文档入口：[Themes](https://crush.charm.land/configuration/themes/)、[Configuration](https://crush.charm.land/configuration/)。

## 想动手的话

```bash
# macOS / Linux
brew install charmbracelet/tap/crush

# 或者
npm install -g @charmland/crush

# Windows
winget install charmbracelet.crush
```

然后：

```bash
crush
```

第一次选模型。可以先走 Hyper，也可以接自己的 Key。接着就正常说话：看项目、改文件、跑命令。权限弹窗别习惯性全点同意。

更细的说明看官方：[Getting Started](https://crush.charm.land/getting-started/)。

## 写在最后

Crush 对我来说，不只是又多了一个能改代码的 Agent。

它把 Charm 这几年在终端上的积累，接到了智能体编程上；模型不绑死；还把 LSP、项目会话这些真正影响干活质量的东西放进主线。来源也还算清楚：Kujtim 做出来，Charm 接手继续打磨。

现在终端 Agent 真的很多。我觉得各自押的点不一样：

- Claude Code 押模型和产品闭环。
- Codex 押 OpenAI 生态。
- Pi 押可扩展的小核心。
- Crush 押终端体验（还能改主题）、多模型和 LSP。

你要是也在挑，不妨先问自己：我更看重绑死一家之后的深度，还是终端体验和模型自由度？

答案不同，选型就不同。Crush 至少值得先知道它是谁、从哪来、强在哪。

## 参考链接

- 仓库：https://github.com/charmbracelet/crush
- 文档：https://crush.charm.land/
- Charm 博客：https://charm.land/blog/crush-comes-home/
- Charm 官网：https://charm.land/
