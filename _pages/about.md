---
layout: page
title: 关于
description: soragui，写编程、学习和思考。
permalink: /about
comments: true
---

我是 **{{ site.name }}**。{{ site.description }}

从 {{ site.posts.last.date | date: "%Y" }} 年留到现在，一共写了 {{ site.posts.size }} 篇文章。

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
