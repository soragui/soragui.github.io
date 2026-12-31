/* 推特喜欢 · 分类浏览 */
(function () {
  'use strict';
  var D = window.LIKES_DATA;
  var cats = D.cats, posts = D.posts;
  var $ = function (id) { return document.getElementById(id); };
  var listEl = $('list'), navEl = $('catNav'), headEl = $('viewHead'), chipsEl = $('chips'), pagerEl = $('pager');
  var searchInput = $('searchInput'), searchClear = $('searchClear');

  // 预处理：搜索文本
  function norm(s) { return String(s || '').toLowerCase(); }
  posts.forEach(function (p) {
    p._s = norm([p[2], '@' + p[3], p[3], p[8], p[9], p[10]].join('\n'));
  });

  var state = { cat: -1, sub: -1, q: '', sort: 'doc', page: 1, size: 50, view: 'list' };
  try {
    var v = localStorage.getItem('xlw-view'); if (v === 'grid' || v === 'list') state.view = v;
    var s = parseInt(localStorage.getItem('xlw-size'), 10); if ([25, 50, 100].indexOf(s) >= 0) state.size = s;
  } catch (e) {}

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmt(n) { return Number(n).toLocaleString('zh-CN'); }

  // ---------- 地址栏状态 ----------
  function readHash() {
    var h = location.hash.replace(/^#/, '');
    var o = {};
    h.split('&').forEach(function (kv) {
      if (!kv) return;
      var i = kv.indexOf('=');
      var k = i < 0 ? kv : kv.slice(0, i), val = i < 0 ? '' : kv.slice(i + 1);
      try { o[k] = decodeURIComponent(val); } catch (e) { o[k] = val; }
    });
    state.cat = -1; state.sub = -1;
    if (o.c) {
      var ci = cats.findIndex(function (c) { return c.key === o.c; });
      if (ci >= 0) {
        state.cat = ci;
        var si = parseInt(o.s, 10);
        if (!isNaN(si) && si >= 0 && si < cats[ci].subs.length) state.sub = si;
      }
    }
    state.q = o.q || '';
    state.sort = ['doc', 'new', 'old'].indexOf(o.sort) >= 0 ? o.sort : 'doc';
    var pg = parseInt(o.p, 10);
    state.page = pg > 0 ? pg : 1;
  }
  function hashOf(st) {
    var parts = [];
    if (st.cat >= 0) parts.push('c=' + cats[st.cat].key);
    if (st.cat >= 0 && st.sub >= 0) parts.push('s=' + st.sub);
    if (st.q) parts.push('q=' + encodeURIComponent(st.q));
    if (st.sort !== 'doc') parts.push('sort=' + st.sort);
    if (st.page > 1) parts.push('p=' + st.page);
    return '#' + parts.join('&');
  }
  function go(patch, replace) {
    var st = Object.assign({}, state, patch);
    if (!('page' in patch)) st.page = 1;
    var h = hashOf(st);
    if (h === location.hash || (h === '#' && !location.hash)) { readHash(); render(false); return; }
    if (replace) history.replaceState(null, '', h === '#' ? location.pathname + location.search : h);
    else location.hash = h;
    if (replace) { readHash(); render(false); }
  }

  // ---------- 过滤 ----------
  function terms() {
    return norm(state.q).split(/\s+/).filter(Boolean);
  }
  function matches(p, ts) {
    for (var i = 0; i < ts.length; i++) if (p._s.indexOf(ts[i]) < 0) return false;
    return true;
  }
  function filtered(ignoreCat) {
    var ts = terms();
    return posts.filter(function (p) {
      if (!ignoreCat) {
        if (state.cat >= 0 && p[5] !== state.cat) return false;
        if (state.cat >= 0 && state.sub >= 0 && p[6] !== state.sub) return false;
      }
      return !ts.length || matches(p, ts);
    });
  }
  function sorted(arr) {
    var a = arr.slice();
    if (state.sort === 'new') a.sort(function (x, y) { return x[12] - y[12]; });
    else if (state.sort === 'old') a.sort(function (x, y) { return y[12] - x[12]; });
    else a.sort(function (x, y) { return x[0] - y[0]; });
    return a;
  }

  // ---------- 高亮 ----------
  function highlight(text, ts) {
    var safe = esc(text);
    if (!ts.length) return safe;
    // 在转义后的文本上匹配：先把关键词也转义
    var pats = ts.map(function (t) { return esc(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); })
      .sort(function (a, b) { return b.length - a.length; });
    try {
      var re = new RegExp('(' + pats.join('|') + ')', 'gi');
      return safe.replace(re, '<mark>$1</mark>');
    } catch (e) { return safe; }
  }

  // ---------- 导航 ----------
  var openGroups = {};
  function renderNav(ts) {
    var pool = ts.length ? posts.filter(function (p) { return matches(p, ts); }) : posts;
    var topCount = [], subCount = [];
    cats.forEach(function (c, i) { topCount[i] = 0; subCount[i] = c.subs.map(function () { return 0; }); });
    pool.forEach(function (p) { topCount[p[5]]++; subCount[p[5]][p[6]]++; });
    var html = '';
    var allActive = state.cat < 0;
    html += '<button class="nav-all' + (allActive ? ' active' : '') + '" data-cat="-1"' + (allActive ? ' aria-current="page"' : '') + '>' +
      '<span class="dot" style="--dot:var(--accent)"></span><span class="nav-label">全部喜欢</span><span class="nav-count">' + fmt(pool.length) + '</span></button>';
    cats.forEach(function (c, i) {
      var isOpen = openGroups[i] || state.cat === i;
      var topActive = state.cat === i && state.sub < 0;
      html += '<div class="nav-group' + (isOpen ? ' open' : '') + '" style="--dot:var(--c' + i + ')">';
      html += '<div class="nav-row"><button class="caret" data-toggle="' + i + '" aria-expanded="' + (isOpen ? 'true' : 'false') + '" aria-label="' + (isOpen ? '收起' : '展开') + esc(c.name) + '的小类"><svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg></button>';
      html += '<button class="nav-top' + (topActive ? ' active' : '') + (state.cat === i && state.sub >= 0 ? ' in-path' : '') + '" data-cat="' + i + '"' + (topActive ? ' aria-current="page"' : '') + '>' +
        '<span class="dot"></span><span class="nav-label">' + esc(c.name) + '</span><span class="nav-count">' + fmt(topCount[i]) + '</span></button></div>';
      html += '<div class="nav-subs">';
      c.subs.forEach(function (s, j) {
        var act = state.cat === i && state.sub === j;
        html += '<button class="nav-sub' + (act ? ' active' : '') + '" data-cat="' + i + '" data-sub="' + j + '"' + (act ? ' aria-current="page"' : '') + '>' +
          '<span class="nav-label">' + esc(s.name) + '</span><span class="nav-count">' + fmt(subCount[i][j]) + '</span></button>';
      });
      html += '</div></div>';
    });
    navEl.innerHTML = html;
  }

  // ---------- 标题区 ----------
  function renderHead(total, ts) {
    var html = '';
    var crumbs = [];
    var title = '', dot = '';
    if (state.cat >= 0) {
      crumbs.push('<button data-cat="-1">全部喜欢</button>');
      if (state.sub >= 0) crumbs.push('<span>›</span><button data-cat="' + state.cat + '">' + esc(cats[state.cat].name) + '</button>');
      title = state.sub >= 0 ? cats[state.cat].subs[state.sub].name : cats[state.cat].name;
      dot = '<span class="dot" style="--dot:var(--c' + state.cat + ')"></span>';
    } else {
      title = '全部喜欢';
    }
    if (ts.length) {
      if (state.cat < 0) crumbs = [];
      else crumbs.push('<span>›</span><span>' + esc(title) + '</span>');
      if (state.cat >= 0) { crumbs.unshift(); }
    }
    if (crumbs.length) html += '<div class="crumbs">' + crumbs.join('') + (state.sub >= 0 && !ts.length ? '' : '') + '</div>';
    if (ts.length) {
      html += '<h2 class="view-title"><span>搜索“' + esc(state.q) + '”</span><span class="view-count">' + fmt(total) + ' 条结果' +
        (state.cat >= 0 ? '（范围：' + esc(title) + '）' : '（全部喜欢）') + '</span></h2>';
      html += '<p class="view-desc">在作者名、@用户名、正文和中文说明中查找' + (terms().length > 1 ? '，多个关键词需同时出现' : '') + '。' +
        (state.cat >= 0 ? ' <button class="more" data-scope="all">改为在全部喜欢中搜索</button>' : '') + '</p>';
    } else {
      html += '<h2 class="view-title">' + dot + '<span>' + esc(title) + '</span><span class="view-count">' + fmt(total) + ' 条</span></h2>';
      if (state.cat < 0) {
        html += '<p class="view-desc">@ziwo520 在 X 上喜欢的全部帖子，按内容分为 ' + cats.length + ' 个大类、' +
          cats.reduce(function (n, c) { return n + c.subs.length; }, 0) + ' 个小类。发布时间 ' + esc(D.range[0]) + ' 至 ' + esc(D.range[1]) + '（北京时间）。点击“打开原帖”可在新标签页查看源推特。</p>';
        html += '<div class="overview">';
        var max = Math.max.apply(null, cats.map(function (c) { return c.count; }));
        cats.forEach(function (c, i) {
          html += '<button class="ov-card" data-cat="' + i + '" style="--dot:var(--c' + i + ')">' +
            '<span class="ov-top"><span class="dot"></span><span class="ov-name">' + esc(c.name) + '</span><span class="ov-num">' + fmt(c.count) + '</span></span>' +
            '<span class="ov-bar"><i style="width:' + (c.count / max * 100).toFixed(1) + '%"></i></span>' +
            '<span class="ov-pct">' + (c.count / D.total * 100).toFixed(1) + '% · ' + c.subs.length + ' 个小类</span></button>';
        });
        html += '</div>';
      } else if (state.sub >= 0) {
        html += '<p class="view-desc">所属大类：' + esc(cats[state.cat].name) + '</p>';
      }
    }
    headEl.innerHTML = html;
  }

  // ---------- 小类筛选条 ----------
  function renderChips(ts) {
    var html = '';
    if (state.cat >= 0) {
      var c = cats[state.cat];
      var inTop = posts.filter(function (p) { return p[5] === state.cat && (!ts.length || matches(p, ts)); });
      html += '<button class="chip" data-cat="' + state.cat + '" aria-pressed="' + (state.sub < 0) + '">全部<span class="n">' + fmt(inTop.length) + '</span></button>';
      c.subs.forEach(function (s, j) {
        var n = inTop.filter(function (p) { return p[6] === j; }).length;
        html += '<button class="chip" data-cat="' + state.cat + '" data-sub="' + j + '" aria-pressed="' + (state.sub === j) + '">' + esc(s.name) + '<span class="n">' + fmt(n) + '</span></button>';
      });
    } else if (ts.length) {
      var pool = posts.filter(function (p) { return matches(p, ts); });
      html += '<button class="chip" data-cat="-1" aria-pressed="true">全部结果<span class="n">' + fmt(pool.length) + '</span></button>';
      cats.forEach(function (c, i) {
        var n = pool.filter(function (p) { return p[5] === i; }).length;
        if (!n) return;
        html += '<button class="chip" data-cat="' + i + '" aria-pressed="false"><span class="dot" style="--dot:var(--c' + i + ')"></span>' + esc(c.name) + '<span class="n">' + fmt(n) + '</span></button>';
      });
    }
    chipsEl.innerHTML = html;
    chipsEl.hidden = !html;
  }

  // ---------- 帖子 ----------
  var AV = ['#c96442', '#3f6fa8', '#b0417a', '#3f8a5a', '#9a7420', '#6b5bb5', '#2f8a8a', '#8a6a3f', '#5d6b7a', '#a8503a'];
  function avatarColor(h) {
    var x = 0; for (var i = 0; i < h.length; i++) x = (x * 31 + h.charCodeAt(i)) >>> 0;
    return AV[x % AV.length];
  }
  function initial(name, handle) {
    var s = (name || handle || '?').trim();
    var m = s.match(/[\p{L}\p{N}]/u);
    return m ? m[0] : '#';
  }
  var MEDIA = { p: '图片', v: '视频', g: '动图' };
  var EXT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';

  function postHtml(p, ts) {
    var seq = p[0], id = p[1], name = p[2], handle = p[3], time = p[4], ti = p[5], si = p[6], isZh = p[7];
    var zh = p[8], orig = p[9], full = p[10], media = p[11];
    var url = 'https://x.com/' + encodeURIComponent(handle) + '/status/' + id;
    var h = '<article class="post" style="--dot:var(--c' + ti + ')" data-id="' + id + '" data-seq="' + seq + '">';
    h += '<div class="post-head">';
    h += '<span class="avatar" style="--av:' + avatarColor(handle) + '" aria-hidden="true">' + esc(initial(name, handle)) + '</span>';
    h += '<div class="who"><div class="who-name">' + highlight(name, ts) + '</div>' +
      '<div class="who-meta"><span class="handle">' + highlight('@' + handle, ts) + '</span><span>·</span><time>' + esc(time) + ' 北京时间</time></div></div>';
    h += '<span class="seq" title="文档序号">#' + seq + '</span>';
    h += '</div>';
    if (isZh) {
      h += '<p class="body clamp">' + highlight(zh, ts) + '</p>';
    } else {
      h += '<p class="body clamp">' + highlight(zh, ts) + '</p>';
      if (orig) h += '<p class="orig clamp"><span class="lbl">原文</span>' + highlight(orig, ts) + '</p>';
    }
    if (full) h += '<button class="more" data-expand="' + seq + '" aria-expanded="false">展开全文</button>';
    h += '<div class="post-foot">';
    h += '<span class="tag"><span class="dot" style="--dot:var(--c' + ti + ')"></span><button data-cat="' + ti + '">' + esc(cats[ti].name) + '</button><span>›</span><button data-cat="' + ti + '" data-sub="' + si + '">' + esc(cats[ti].subs[si].name) + '</button></span>';
    if (media) {
      var ms = []; for (var k = 0; k < media.length; k++) if (MEDIA[media[k]]) ms.push(MEDIA[media[k]]);
      if (ms.length) h += '<span class="media">含' + ms.join('、') + '</span>';
    }
    h += '<a class="open-btn" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" aria-label="打开原帖：' + esc(name) + ' 的帖子（新标签页）">打开原帖' + EXT + '</a>';
    h += '</div></article>';
    return h;
  }

  function renderList(arr, ts) {
    listEl.className = 'list' + (state.view === 'grid' ? ' grid' : '');
    if (!arr.length) {
      listEl.innerHTML = '<div class="empty"><h3>没有找到匹配的帖子</h3><p>' +
        (ts.length ? '换个关键词试试，或扩大搜索范围。' : '这个分类下暂时没有帖子。') + '</p>' +
        (ts.length ? '<button data-clear="1">清除搜索</button>' : '') + '</div>';
      return;
    }
    var start = (state.page - 1) * state.size;
    var pageItems = arr.slice(start, start + state.size);
    listEl.innerHTML = pageItems.map(function (p) { return postHtml(p, ts); }).join('');
  }

  function renderPager(total) {
    var pages = Math.max(1, Math.ceil(total / state.size));
    if (state.page > pages) state.page = pages;
    if (total <= state.size && total > 0) {
      pagerEl.innerHTML = '<span class="info">共 ' + fmt(total) + ' 条</span>';
      return;
    }
    if (!total) { pagerEl.innerHTML = ''; return; }
    var cur = state.page;
    var nums = [];
    var add = function (n) { if (nums.indexOf(n) < 0) nums.push(n); };
    add(1);
    for (var i = cur - 2; i <= cur + 2; i++) if (i > 1 && i < pages) add(i);
    if (pages > 1) add(pages);
    nums.sort(function (a, b) { return a - b; });
    var h = '<button data-page="' + (cur - 1) + '"' + (cur <= 1 ? ' disabled' : '') + ' aria-label="上一页">‹ 上一页</button>';
    var prev = 0;
    nums.forEach(function (n) {
      if (prev && n - prev > 1) h += '<span class="gap">…</span>';
      h += '<button data-page="' + n + '"' + (n === cur ? ' aria-current="page"' : '') + ' aria-label="第 ' + n + ' 页">' + n + '</button>';
      prev = n;
    });
    h += '<button data-page="' + (cur + 1) + '"' + (cur >= pages ? ' disabled' : '') + ' aria-label="下一页">下一页 ›</button>';
    h += '<label>每页 <select id="sizeSel" aria-label="每页条数">' + [25, 50, 100].map(function (n) { return '<option value="' + n + '"' + (n === state.size ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select> 条</label>';
    var s = (cur - 1) * state.size + 1, e = Math.min(total, cur * state.size);
    h += '<span class="info">第 ' + fmt(s) + '–' + fmt(e) + ' 条，共 ' + fmt(total) + ' 条 · 第 ' + cur + ' / ' + pages + ' 页</span>';
    pagerEl.innerHTML = h;
  }

  function render(scrollTop) {
    var ts = terms();
    var arr = sorted(filtered(false));
    var pages = Math.max(1, Math.ceil(arr.length / state.size));
    if (state.page > pages) state.page = pages;
    renderNav(ts);
    renderHead(arr.length, ts);
    renderChips(ts);
    renderList(arr, ts);
    renderPager(arr.length);
    if (searchInput.value !== state.q && document.activeElement !== searchInput) searchInput.value = state.q;
    searchClear.hidden = !searchInput.value;
    $('sortSel').value = state.sort;
    document.querySelectorAll('.seg button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.view === state.view ? 'true' : 'false'); });
    var t = state.cat < 0 ? '全部喜欢' : (state.sub >= 0 ? cats[state.cat].subs[state.sub].name : cats[state.cat].name);
    document.title = (state.q ? '搜索“' + state.q + '” · ' : '') + t + ' · 推特喜欢';
    if (scrollTop) window.scrollTo({ top: 0, behavior: 'auto' });
  }

  // ---------- 事件 ----------
  function closeNav() {
    document.body.classList.remove('nav-open');
    $('scrim').hidden = true;
    $('menuBtn').setAttribute('aria-expanded', 'false');
  }
  function openNav() {
    document.body.classList.add('nav-open');
    $('scrim').hidden = false;
    $('menuBtn').setAttribute('aria-expanded', 'true');
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('button, a');
    if (!t) return;
    if (t.dataset.toggle != null) {
      var gi = +t.dataset.toggle;
      var grp = t.closest('.nav-group');
      var nowOpen = !grp.classList.contains('open');
      grp.classList.toggle('open', nowOpen);
      openGroups[gi] = nowOpen;
      t.setAttribute('aria-expanded', nowOpen ? 'true' : 'false');
      return;
    }
    if (t.dataset.cat != null) {
      var ci = +t.dataset.cat;
      var si = t.dataset.sub != null ? +t.dataset.sub : -1;
      if (ci >= 0) openGroups[ci] = true;
      closeNav();
      go({ cat: ci, sub: si });
      return;
    }
    if (t.dataset.page != null) {
      go({ page: +t.dataset.page });
      return;
    }
    if (t.dataset.expand != null) {
      var art = t.closest('.post');
      var p = posts[+t.dataset.expand - 1];
      var expanded = t.getAttribute('aria-expanded') === 'true';
      var ts = terms();
      if (!expanded) {
        var body = art.querySelector('.body');
        if (p[7]) body.textContent = '';
        if (p[7]) body.innerHTML = highlight(p[10], ts);
        else {
          var og = art.querySelector('.orig');
          if (og) og.innerHTML = '<span class="lbl">原文</span>' + highlight(p[10], ts);
          else {
            var np = document.createElement('p'); np.className = 'orig';
            np.innerHTML = '<span class="lbl">原文</span>' + highlight(p[10], ts);
            body.after(np);
          }
        }
        art.querySelectorAll('.clamp').forEach(function (el) { el.classList.remove('clamp'); });
        t.textContent = '收起'; t.setAttribute('aria-expanded', 'true');
      } else {
        render(false);
      }
      return;
    }
    if (t.dataset.clear) { clearSearch(); return; }
    if (t.dataset.scope === 'all') { go({ cat: -1, sub: -1 }); return; }
    if (t.dataset.view) {
      state.view = t.dataset.view;
      try { localStorage.setItem('xlw-view', state.view); } catch (e2) {}
      render(false);
    }
  });

  pagerEl.addEventListener('change', function (e) {
    if (e.target.id === 'sizeSel') {
      state.size = +e.target.value;
      try { localStorage.setItem('xlw-size', String(state.size)); } catch (e2) {}
      go({ page: 1 }, true);
      render(true);
    }
  });
  $('sortSel').addEventListener('change', function (e) { go({ sort: e.target.value }); });

  var searchTimer = null;
  function applySearch() {
    var q = searchInput.value.trim();
    searchClear.hidden = !searchInput.value;
    if (q === state.q) return;
    go({ q: q }, true);
  }
  searchInput.addEventListener('input', function () {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(applySearch, 180);
  });
  searchInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { clearTimeout(searchTimer); applySearch(); searchInput.blur(); }
  });
  function clearSearch() {
    searchInput.value = '';
    clearTimeout(searchTimer);
    go({ q: '' }, true);
    searchInput.focus();
  }
  searchClear.addEventListener('click', clearSearch);

  $('menuBtn').addEventListener('click', function () {
    if (document.body.classList.contains('nav-open')) closeNav(); else openNav();
  });
  $('sidebarClose').addEventListener('click', closeNav);
  $('scrim').addEventListener('click', closeNav);

  $('themeBtn').addEventListener('click', function () {
    var next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('xlw-theme', next); } catch (e) {}
  });

  var toTop = $('toTop');
  window.addEventListener('scroll', function () { toTop.hidden = window.scrollY < 600; }, { passive: true });
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  document.addEventListener('keydown', function (e) {
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
    if (e.key === '/' && !typing) { e.preventDefault(); searchInput.focus(); searchInput.select(); return; }
    if (e.key === 'Escape') {
      if (document.body.classList.contains('nav-open')) { closeNav(); return; }
      if (state.q || searchInput.value) { clearSearch(); searchInput.blur(); }
      return;
    }
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    var pages = Math.max(1, Math.ceil(filtered(false).length / state.size));
    if (e.key === 'ArrowRight' && state.page < pages) go({ page: state.page + 1 });
    if (e.key === 'ArrowLeft' && state.page > 1) go({ page: state.page - 1 });
  });

  window.addEventListener('hashchange', function () {
    var prevPage = state.page;
    readHash();
    render(true);
  });

  // 初始化
  $('brandSub').textContent = '@ziwo520 · 共 ' + fmt(D.total) + ' 条喜欢';
  readHash();
  if (searchInput.value !== state.q) searchInput.value = state.q;
  render(false);
  window.__XLW_READY = true;
})();
