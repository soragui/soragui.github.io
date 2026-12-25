# AGENTS.md

Personal blog / GitHub Pages site for `soragui.com`. A static Jekyll site built on the
**Mediumish** theme, with all content in Chinese. Content is the product; there is no
application code, no tests, and no CI.

## Commands

There is no build tooling beyond Jekyll itself. No package.json, no Makefile, no CI
workflows (no `.github/`).

Local preview (Docker, the most reliable path on Windows):

```bash
docker compose up
# serves at http://localhost:4000 with --force_polling
```

Native Jekyll (Ruby 4.0.x / bundler 4.1.x installed locally):

```bash
bundle install        # dependencies are already satisfied (`bundle check` passes)
bundle exec jekyll serve
bundle exec jekyll build
```

**Known failure on Ruby >= 3.4:** `bundle exec jekyll build` fails with
`cannot load such file -- bigdecimal (LoadError)`, originating from
`liquid-4.0.4/lib/liquid/standardfilters.rb`. `bigdecimal` was removed from the default
gems in Ruby 3.4.0. The error message itself states the fix: add `bigdecimal` to the
Gemfile (e.g. `gem "bigdecimal"`), then `bundle install`. If you hit this, it is an
environment issue, not a content issue.

Deploy: pushing to `master` on `origin` (`git@github.com:soragui/soragui.github.io.git`)
publishes the site via GitHub Pages. There is no separate deploy step.

## Architecture

Jekyll 4.4.1, kramdown markdown with rouge highlighter. Key config is `_config.yml`.

```
index.html              homepage: loops site.cates -> _includes/cate_cover.html
_layouts/default.html   the one shell for every page (nav, footer, CDN scripts)
_layouts/post.html      article page (toc, rating, comments, scroll-top)
_layouts/page.html      static page
_layouts/cate*.html     per-category listing (renders _includes/postbox.html)
_pages/*.md             category landing pages + about (included via include: ["_pages"])
_posts/<category>/      articles, grouped by category subdirectory
_includes/              partials: postbox, cate_cover, toc, disqus, share, wechatopen, ...
assets/css/screen.css   the only effective theme stylesheet (linked in default.html)
assets/css/csslearn.css second stylesheet, CSS-demo article styles
assets/js/              jquery, mediumish, lazyload, scroll-top, lunr (search, unused)
```

Rendering flow: `_posts/*.md` frontmatter -> `layout: post` -> `post.html` ->
`default.html`. The homepage does NOT list posts; it only renders category cards driven
by `site.cates` in `_config.yml`.

`permalink: /:title/` in `_config.yml` means the URL for every post is its title. Keep
titles reasonably unique; Chinese titles in filenames and permalinks work fine.

## Post frontmatter

```yaml
---
layout: post
title: "文章标题"
description: "one-line summary"
author: sal            # matches _config.yml authors.sal
categories: agent      # single lowercase slug, see below
date: 2026-12-22 19:26:02 +0800   # includes timezone
image: assets/images/agent/claude-code-context/cover.png
---
```

- `author` is always `sal`.
- `date` must be `<=` today. Jekyll does not build future-dated posts
  (`future: false` default), so a post dated tomorrow silently disappears.
- `image` is optional; when present it becomes the card thumbnail and the post header.
  `page.image contains "://"` in the templates handles remote vs local URLs.
- Comment toggle: `post.html` renders Disqus unless `page.comments == false`. Note many
  older posts spell it `commnets: true` (a typo). That key is inert; comments still show
  because the check is for `!= false`. Do not copy the typo into new posts.

## Categories — the non-obvious part

A post's `categories` value must line up with three things to be reachable. The homepage
only surfaces categories listed under `cates:` in `_config.yml` (currently `agent`,
`daily`, `flutter`).

To add a fully-wired category `foo`:

1. Post frontmatter `categories: foo`.
2. `_layouts/catefoo.html` — loops `site.categories` and filters on `'foo' == category[0]`,
   then `{% include postbox.html %}`. (These layouts hardcode the category string; there
   is no generic category layout.)
3. `_pages/catefoo.md` with `layout: catefoo` and `permalink: /catefoo`.
4. A `cates:` entry in `_config.yml` so a card appears on the homepage (with
   `name`, `permalink: /catefoo`, `image`, `description`).

Post category links are generated in `post.html` as `/cate{{ category }}` — i.e. the
string `/cate` + the raw category name. This is where it breaks:

- `csslearn` posts link to `/catecsslearn`, but the page is actually at `/catecss`
  (`_pages/catecss.md`). The link is dead. If you touch category pages, fix this naming
  mismatch rather than assuming the pattern "just works".
- Categories that exist in posts but have NO landing page or card: `dart`, `macos`,
  `books`, `machinelearning`, `selfhosted`, `shadowsocks`. Their posts are only reachable
  via `/categories` (which is itself not linked in the nav) or direct permalink.

`_layouts/catecss.html` and `cateflutter.html` carry `permalink: "/catedaily.html"` in
their frontmatter — a copy-paste leftover. It is ignored (a layout's frontmatter
permalink is not used; the `_pages` file sets the real permalink), so do not copy it.

## Content conventions

- Posts live in `_posts/<category>/` subdirectories matching their category slug
  (`agent/`, `daily/`, `flutter/`, `dart/`, `csslearn/`). Older posts sit at `_posts/`
  root. Filenames are `YYYY-MM-DD-slug.md`.
- Images follow `assets/images/<category>/<post-slug>/<name>.png`. Cover art is
  conventionally `cover.png`; multi-image posts number panels `01-...`, `02-...` with a
  short descriptive name (e.g. `03-framework-three-roles.jpg`).
- Content is Chinese. `_posts/horizon-2026-07-21-en.md` and `-zh.md` are an exception —
  bilingual daily-digest dumps with NO YAML frontmatter at all (they start with `#`), so
  they get a title derived from the filename and no category. Treat them as data, not a
  pattern to copy.

## Gotchas

- **`assets/css/main.scss` is dead code.** It `@import "syntax", "starsnonscss"` from a
  `_sass` directory that does not exist, and nothing references it. `screen.css` (linked
  in `default.html`) is the stylesheet that actually renders. Do not edit `main.scss`
  expecting visible changes.
- **`csslearn.css` is loaded on every page** (`default.html`), not just CSS-demo posts.
  It also contains the `.scroll-top` styles for the post-only scroll-to-top button
  (`scroll-top.js` is included only in the `post` layout).
- **Lazy images are on** (`lazyimages: "enabled"`). Card/post thumbnails use a
  `lazyimg` class with an inline base64 placeholder and the real URL in `data-src`.
  New images go through `lazyload.js`.
- **MathJax only loads on `post` layout** (`default.html` wraps it in
  `{% if page.layout == 'post' %}`). Math in `page` layout renders raw.
- **Hardcoded third-party IDs** in `_layouts/default.html`: Google Analytics `G-NHCB0068DQ`,
  Disqus `soragui`, and several CDN links. Don't centralize these unless asked.
- **Search is present but disabled.** `lunr.js` + `lunrsearchengine.js` and
  `_includes/search-lunr.html` exist, but the include is commented out of the nav.
- **Pagination is disabled.** `jekyll-paginate` is in the Gemfile but not in
  `_config.yml`'s `plugins:`, and `pagination.html` is commented out of `index.html`.
- **Nav is mostly commented out** in `default.html`; only a GitHub link and a tagline are
  active. New nav items are added by uncommenting/editing that block.
- **No `_sass/` directory** — the Mediumish "partial" imports have been removed or were
  never vendored. All styling edits go directly into `assets/css/`.
- **`.crush/` is local agent state** (a SQLite DB + logs), excluded from git via its own
  `.crush/.gitignore` (`*`). Ignore it; never commit it.
- **`.openidea/`** only tracks a per-IDE gitignore. Harmless.
- `_config.yml` `exclude:` lists `README.md`, `Gemfile`, `Gemfile.lock`, etc. so they
  don't get published.
- `robots.txt` and `feed.xml` are hand-written static files (feed.xml posts limit is 10).
- Windows filesystem: files show `drwxrwxrwx` and CRLF-ish quirks; run Jekyll via Docker
  to avoid local Ruby issues entirely.
