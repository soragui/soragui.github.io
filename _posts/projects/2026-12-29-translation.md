---
layout: post
title: "翻译项目：英文技术内容的中文阅读版"
description: "把优秀的英文技术内容做成中文阅读版 / 中英对照网页，方便在线阅读。目前收录「构建高效的 AI 智能体」「构建 Claude 技能完全指南」两本，后续持续增加。"
author: sal
categories: projects
date: 2026-12-29 10:00:00 +0800
image: assets/images/projects/translation/cover.png
permalink: /translation/
---

看到写得好的英文技术内容，我就想把它做成更方便读的中文版本。不是简单机翻，而是整理成可以连续阅读、能搜、能按章跳转的网页——有的做成纯中文，有的中英对照着看，读起来更顺手。

目前收录了下面这些，点卡片直接打开对应网页：

<div class="row listrecent">

{% for project in site.data.translation %}
    {% include project_card.html %}
{% endfor %}

</div>

后续还会继续加新的翻译网页，都汇总在这个页面。
