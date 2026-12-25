---
layout: post
title: "诗词世界：一个独立的诗词歌赋文库"
description: "诗词世界是一个独立的中国古典诗词文库，收录 11912 首诗、词、曲、文言文原文，支持按朝代、作者、类型检索，附译文、注释、创作背景与赏析。"
author: sal
categories: projects
date: 2026-12-25 10:00:00 +0800
image: assets/images/projects/shicishijie/cover.png
permalink: /shicishijie/
---

诗词世界（[shicishijie.org](https://shicishijie.org/)）是我最近做的一个网站：一个中国古典诗词文库。

它收录了 11912 首诗、词、曲和文言文，每首都有原文，还有译文、注释、创作背景和赏析。打开首页，可以按类型、朝代筛选，也能用关键词直接搜某一句。

为什么做这个？我平时想查一首诗，总要跳好几个站，译文和赏析还不全。干脆自己整理一份，做成一个干净、能全文检索的库。

几个我觉得有用的点：

- 详情页把正文、译文、注释、背景、赏析分成几栏，读起来清楚。
- 右侧会按作者、类型、朝代、标签的重合度推荐相关诗词，点进去能一路顺下去。
- 单独做了作者页和朝代页，按人、按时代浏览。
- 加了每日答题，用做题的方式记诗词。

技术上用的是 Next.js 16 + React 19 + Tailwind CSS 4，数据放在 PostgreSQL，通过 Prisma 访问，交互动效用 framer-motion。SEO 也顺手做了：sitemap、OG 标签、骨架屏、Partial Prerender，页面打开快。

站已经上线，地址是 [https://shicishijie.org/](https://shicishijie.org/)。如果你也喜欢诗词，欢迎去看看，有什么想加的跟我说。
