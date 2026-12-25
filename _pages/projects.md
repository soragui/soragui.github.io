---
layout: default
title: 项目
description: 我做的一些项目。
permalink: /projects
---

<div class="section-title">
    <h1><span>项目</span></h1>
</div>

<p class="lead">我做的一些项目。点击卡片查看项目介绍。</p>

<div class="row listrecent">

{% for project in site.data.projects %}
    {% include project_card.html %}
{% endfor %}

</div>
