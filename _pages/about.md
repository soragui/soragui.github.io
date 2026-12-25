---
layout: page
title: 关于
description: soragui，写编程、学习和思考。
permalink: /about
comments: true
---

我是 **{{ site.name }}**。{{ site.description }}

导航上那句是这个站的尺子：未经审视的生活不值得过。写在这里的，是我动手做过、也想过的东西。从 {{ site.posts.last.date | date: "%Y" }} 年留到现在，一共 {{ site.posts.size }} 篇。

{% for cate in site.cates %}
{% assign info = cate[1] %}
{% assign slug = cate[0] %}

## [{{ info.name }}]({{ info.permalink }})

{{ info.description }}

{% assign shown = 0 %}
{% for post in site.categories[slug] %}
{% if shown < 4 and post.title %}
- [{{ post.title }}]({{ post.url }})（{{ post.date | date: "%Y-%m-%d" }}）
{% assign shown = shown | plus: 1 %}
{% endif %}
{% endfor %}

{% endfor %}

更早、没有放进上面几个栏目的文章，在[首页]({{ site.baseurl }}/)三个分类下面。代码在 [GitHub](https://github.com/soragui)。
