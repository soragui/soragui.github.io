---
layout: post
title: "Claude Skills 实战指南：我亲手玩转的 AI Agent “超能力”打造秘籍"
description: "Claude Skills 实战指南：我亲手玩转的 AI Agent “超能力”打造秘籍"
author: sal
categories: agent
date: 2026-04-03 08:07:58 +0800
---

**Claude Skills 实战指南：我亲手玩转的 AI Agent “超能力”打造秘籍**

真正让我上瘾的，是 Claude Code 里的 **Skills（技能）** 这个功能。它让我把 Claude 从“聪明聊天机器人”升级成了我的私人数字员工——会写周报、审代码、分析 PDF、甚至按公司模板自动生成报告，效率直接起飞。

今天，我就结合 Claude 官方文档（https://code.claude.com/docs/en/skills）和自己这段时间的实战经验，给你写一篇接地气的完整指南。咱们不讲空洞理论，只聊怎么上手、怎么玩得爽、怎么让你的 Agent 真正帮你干活。

### 一、先说说：Skill 到底是个啥？

简单一句话：**Skill 就是一个文件夹，里面放着一个 SKILL.md 文件（必须有），再配上一些辅助资源，就能教 Claude 一项具体能力。**

官方原话是：“Skills extend what Claude can do. Create a SKILL.md file with instructions, and Claude adds it to its toolkit.”（Skills 扩展了 Claude 的能力。创建一个带指令的 SKILL.md，Claude 就会把它加进自己的工具箱。）

它支持**自动触发**：你随便说一句“帮我总结这周工作”，如果匹配 Skill 的 description，它就自己跳出来干活；也可以手动输入 `/skill-name` 直接调用。

最酷的是，它不是一次性 Prompt，而是**可复用、可分享、可进化的能力包**。我现在手里已经有十几个自制 Skill，每天上班基本靠它们“躺赢”。

### 二、为什么我这么推 Skill？它真的改变了我的工作方式

老实说，刚开始玩 Claude 的时候，我觉得它已经很聪明了——能聊天、能写代码、能帮我 brainstorm。但用着用着，我就发现一个大问题：**它缺“执行力”和“记忆力”**。

今天我花半小时教它“周报要按公司模板写，用数据驱动的语气”，明天再问同样的事，它又开始自由发挥，格式乱七八糟，还时不时冒出幻觉。每次都要重新 copy-paste 一大段指令，超级烦人，感觉像在带一个记性差又爱即兴发挥的新人。

用了 **Skills** 之后，一切都不一样了。这不是小优化，而是让我和 Claude 的协作方式发生了质的飞跃。

首先，**标准化输出变得超级简单**。公司周报必须严格按固定模板？把模板扔进 references/company_template.md，再在 Skill 里写清楚要求。现在我只要甩一句“帮我生成这周的报告”，Claude 就会自动调用 Skill，严格按照模板和语气输出，再也不用我反复叮嘱。团队里其他人用了同一个 Skill 后，大家的输出风格瞬间统一了，领导看报告也省心多了。

其次，**真正突破了幻觉和“只会说不会做”的局限**。以前让它处理文件、生成图表、跑复杂逻辑，它经常靠猜。现在我把真实脚本放进 scripts/ 文件夹（比如提取 PDF 文本、生成 KPI 图表、导出 Excel），Claude 就能直接调用执行，输出结果靠谱多了。感觉它从“聪明助手”变成了“能动手干活的搭档”。

更妙的是 **Progressive Disclosure（渐进式披露）** 这个机制——Claude 启动时只加载每个 Skill 的名字和简短 description（大概 50-100 tokens），只有当任务真正匹配时，才加载完整的指令和资源文件。这让我可以安心装几十个 Skill，却不会把上下文窗口撑爆。既聪明又省 token，完美解决了大模型的“上下文焦虑”。

在团队协作上，Skill 更是神器。我写好一个编码规范或品牌语气 Skill，扔进 Git 仓库，全组人直接 clone 就能用。Junior 同学不用再猜“前辈喜欢怎么写”，Senior 也不用一遍遍重复相同的要求。很多文章都说，Skills 正在成为企业把“最佳实践”和“组织知识”编码进 AI 的最佳方式，它让 Claude 不再是临时工具，而是能积累和传承的“数字员工”。

更深层的是，Skills 让我把“一次性 Prompt 工程”变成了**可积累、可进化的能力**。以前的 Prompt 像沙滩上的城堡，一波浪过来就没了；现在我的 Skills 像一本本活的“工作手册”，用得越多越完善，还能跨项目复用。有人甚至把 Skills 比作给 AI 装上了“长期记忆”和“标准化流程”，这直接把生产力拉上了一个新台阶——我个人感觉每天至少省下 2-3 小时的重复劳动，真实使用中很多人反馈节省的时间更多，甚至达到 50% 以上的整体效率提升。

一句话总结：**没有 Skill 的 Claude 像一个聪明但记性差、风格不稳的临时工；有了 Skill，它才真正变成懂我、守规矩、能长期共事的得力助手。** 这才是我最推 Skills 的原因——它不只是省时间，更是让我把 AI 真正“训练”成了属于自己的生产力系统。

### 三、手把手教你创建自己的 Skill（超详细版）

Claude Skills 有两种放置位置：
- **个人全局 Skill**：放在 `~/.claude/skills/你的技能名/`（所有项目都能用）
- **项目级 Skill**：放在项目根目录下的 `.claude/skills/你的技能名/`（适合团队共享）

#### 步骤 1：建文件夹
```bash
mkdir -p ~/.claude/skills/my-first-skill
```

#### 步骤 2：写核心文件 SKILL.md（最重要！）

文件结构是 **YAML 前置元数据 + Markdown 详细指令**：

```markdown
---
name: weekly-report-gen          # 斜杠命令名，建议 kebab-case
description: 当用户要求生成周报、总结本周工作、汇报进度时自动触发。输入：任务列表、数据、KPI 等。会严格按照公司模板输出专业报告。
disable-model-invocation: false  # 副作用大的 Skill 建议设 true，防止乱触发
context: fork                    # 可选，在独立子 Agent 中运行，隔离上下文
allowed-tools: Bash Read Grep    # 允许使用的工具白名单
---

## 指令（这里写详细步骤）

1. 先读取 references/company_template.md 获取标准格式
2. 分析用户提供的任务和数据
3. 使用专业、积极、数据驱动的语气
4. 调用 scripts/generate_chart.py 生成 KPI 图表
5. 最终输出 Markdown + 可下载的 Excel 版本
6. 如果信息缺失，主动礼貌询问
```

**小贴士**：
- description 前 250 字最关键，它决定 Claude 是否自动触发。
- 保持 SKILL.md 简洁（建议 <500 行），大段内容扔到辅助文件夹。
- 支持变量如 `$ARGUMENTS`（用户传入的参数）。

#### 步骤 3：添加额外资源文件夹（让 Skill 真正强大起来）

官方明确支持这些子文件夹，让你的 Skill 从“会说”变成“会做”：

1. **scripts/** —— 可执行脚本（动手能力）
   - 放 Python、Bash、JS 等脚本，Claude 可以直接运行。
   - 示例（PDF 处理 Skill）：
     ```
     scripts/
     ├── extract_text.py
     ├── analyze_data.py
     ├── export_excel.py
     └── requirements.txt
     ```

2. **references/** —— 参考资料和模板（标准化）
   - 放公司模板、风格指南、成功案例。
   - 示例（周报 Skill）：
     ```
     references/
     ├── company_template.md      # 官方周报格式
     ├── tone_guidelines.md       # 语气要求
     ├── example_good_report.md   # 优秀范文
     └── kpi_dictionary.md        # KPI 关键词表
     ```

3. **assets/** —— 静态资源（让输出更漂亮）
   - 放图片、样例文件、Logo 等。
   - 示例（简历筛选 Skill）：
     ```
     assets/
     ├── scoring_rubric.png       # 评分标准图
     ├── sample_resume.pdf        # 参考简历
     └── company_logo.png         # 自动插入报告
     ```

完整目录长这样：
```
my-first-skill/
├── SKILL.md
├── scripts/
├── references/
├── assets/
└── examples/          # 可选，放示例输入输出
```

我在 SKILL.md 里明确写“先读 references/xxx，再跑 scripts/yyy”，Claude 就会乖乖执行，超级省心。

#### 步骤 4：测试与迭代
- 自动测试：直接说一句匹配 description 的话，看它会不会触发。
- 手动测试：输入 `/weekly-report-gen 本周做了这些...`
- 推荐先用社区的 **Skill Creator** 这个元技能，让 Claude 帮你生成框架，再自己微调。

### 四、2026 年我最爱用的几个 Skill 推荐

1. **Skill Creator（技能生成器）**  
   我的“技能之母”。输入需求，它一步步问问题，自动吐出完整文件夹结构，省了我 80% 时间。新手必装！

2. **代码解释 / 重构 Skill**  
   丢一段代码进去，它会画 ASCII 图、打生活比方、指出潜在 bug，还能按团队规范重构。写代码时我基本离不开它。

3. **PDF / 文档处理 Skill**  
   批量分析合同、报告、简历，自动提取表格、生成总结、导出 Excel。HR 和财务朋友狂喜。

4. **周报 / 项目报告自动生成 Skill**  
   我目前用得最多的。输入零散笔记或 CRM 数据，它按公司模板生成图文并茂的专业报告，直接复制发领导。

5. **浏览器自动化 / 研究 Skill**（带 context: fork）  
   让它在独立子 Agent 里上网查资料、填表单、做竞品分析，适合深度研究任务。

这些 Skill 大部分能在 GitHub 的 Awesome Claude Skills 仓库或社区找到，一键复制到你的 .claude/skills/ 就能用。

### 五、最后说说我的思考

玩 Skills 这几个月，我最大的感触是：**AI 不再是“一次性消耗品”，而是能持续进化的数字伙伴**。你今天教它一个 Skill，明天它就能在各种场景复用，甚至帮你管理其他 Skill。

未来我看好 Skill 市场化——像 App Store 一样，大家分享企业级模板；也期待更多多 Agent 协作，让不同 Skill 的 Agent 组成“团队”一起干活。

**给你的行动建议**（超级实在版）：
- 从你每天最烦的重复工作入手，建第一个小 Skill。
- 记住：description 要具体，资源文件夹要用起来，测试要多跑几遍。
- 别怕犯错，多用 Skill Creator，它真的很聪明。

现在就打开你的 Claude Code，试试创建一个属于自己的 Skill 吧！当你第一次看到它自动按你的风格和模板输出结果时，那种“哇，它真的懂我”的感觉，真的会上瘾。

---

你做过的最有用的 Skill 是什么？或者建 Skill 时踩过什么坑？欢迎在评论区告诉我，咱们一起交流、一起变强！

如果需要我分享一些常用 Skill 的模板文件，或者想看某个具体 Skill 的完整代码示例，评论区说一声，我看到就会发～

下一期我们继续聊多 Agent 系统里怎么用 Skill 编排复杂工作流，敬请期待！

（本文参考 Claude Code 官方 Skills 文档 + 个人实战，欢迎转发收藏。AI 时代，学会给你的 Agent “装技能”，才是真生产力！）
