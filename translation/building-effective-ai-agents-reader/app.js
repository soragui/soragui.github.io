/* Building Effective AI Agents — Reader. Vanilla JS, works from file:// */
(function () {
  "use strict";

  var root = document.documentElement;
  var PREF_KEY = "aiagents-reader-prefs";
  var POS_KEY = "aiagents-reader-pos";
  var DEFAULTS = { theme: "paper", font: "serif", size: "m", width: "normal", mode: "continuous" };

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  function loadPrefs() {
    var p = {};
    try { p = JSON.parse(localStorage.getItem(PREF_KEY) || "{}") || {}; } catch (e) { p = {}; }
    var out = {};
    for (var k in DEFAULTS) out[k] = p[k] || DEFAULTS[k];
    return out;
  }
  var prefs = loadPrefs();
  function savePrefs() {
    try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch (e) {}
  }


  /* ---------------- Language ---------------- */
  var LANG_KEY = "aiagents-reader-lang";
  var lang = "zh";
  try {
    var savedLang = localStorage.getItem(LANG_KEY);
    if (savedLang === "en" || savedLang === "zh") lang = savedLang;
  } catch (e) {}

  var UI = {
    zh: {
      title: "构建高效的 AI 智能体：架构模式与实施框架 — 阅读版",
      overview: "概览",
      chapter: "第 ",
      chapterEnd: " 章",
      read: "已读 ",
      ofChapter: "（本章）",
      searchMin: "请至少输入 2 个字符以搜索本指南。",
      searchMinCjk: "请输入关键词以搜索本指南。",
      noMatch: "没有找到与“{q}”匹配的内容。",
      match: " 处匹配",
      matches: " 处匹配"
    },
    en: {
      title: "Building Effective AI Agents: Architecture Patterns and Implementation Frameworks — Reader",
      overview: "Overview",
      chapter: "Chapter ",
      chapterEnd: "",
      read: "% read",
      ofChapter: " of chapter",
      searchMin: "Type at least 2 characters to search the guide.",
      searchMinCjk: "Type at least 2 characters to search the guide.",
      noMatch: "No matches for “{q}”.",
      match: " match",
      matches: " matches"
    }
  };

  function t(key) { return UI[lang][key]; }

  function isHiddenLang(el) {
    if (!el || !el.classList) return false;
    if (el.classList.contains("i18n-en")) return lang !== "en";
    if (el.classList.contains("i18n-zh")) return lang !== "zh";
    return false;
  }

  function visibleText(el) {
    if (!el) return "";
    var out = "";
    function walk(node) {
      if (node.nodeType === 3) { out += node.nodeValue; return; }
      if (node.nodeType !== 1) return;
      if (isHiddenLang(node)) return;
      if (node.classList && node.classList.contains("anchor")) return;
      for (var i = 0; i < node.childNodes.length; i++) walk(node.childNodes[i]);
    }
    walk(el);
    return out.replace(/#\s*$/, "").replace(/\s+/g, " ").trim();
  }

  function applyLangAttrs() {
    var suffix = lang === "zh" ? "zh" : "en";
    ["aria-label", "title", "placeholder"].forEach(function (attr) {
      $all("[data-" + attr + "-" + suffix + "]").forEach(function (el) {
        el.setAttribute(attr, el.getAttribute("data-" + attr + "-" + suffix));
      });
    });
    $all("[data-title-" + suffix + "]").forEach(function (el) {
      el.setAttribute("title", el.getAttribute("data-title-" + suffix));
    });
    document.title = t("title");
    root.setAttribute("lang", lang === "zh" ? "zh-CN" : "en");
    root.setAttribute("data-lang", lang);
    $all("[data-lang-btn]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang-btn") === lang));
    });
  }

  function anchorSnapshot() {
    var blocks = $all(".chapter, .chapter-body p, .chapter-body li, .chapter-body h2, .chapter-body h3, .chapter-body figure, .hero, .overview");
    var best = null;
    var bestDist = Infinity;
    var topbar = (parseInt(getComputedStyle(root).getPropertyValue("--topbar-h"), 10) || 60) + 8;
    var crossing = null;
    blocks.forEach(function (el) {
      if (el.offsetParent === null && el !== document.body) return;
      var r = el.getBoundingClientRect();
      if (r.height === 0) return;
      if (r.top <= topbar && r.bottom > topbar) {
        if (!crossing || r.height < crossing.getBoundingClientRect().height) crossing = el;
      }
      var dist = Math.abs(r.top - topbar);
      if (r.bottom < topbar) return;
      if (dist < bestDist) { bestDist = dist; best = el; }
    });
    if (crossing) best = crossing;
    if (!best) return { y: window.pageYOffset };
    return { el: best, offset: best.getBoundingClientRect().top, y: window.pageYOffset };
  }

  function restoreSnapshot(snap) {
    if (!snap || !snap.el) {
      if (snap) window.scrollTo({ top: snap.y, behavior: "auto" });
      return;
    }
    var now = snap.el.getBoundingClientRect().top;
    window.scrollTo({ top: window.pageYOffset + (now - snap.offset), behavior: "auto" });
  }

  var chapters = $all(".chapter");
  var chapterIds = chapters.map(function (c) { return c.id; });
  var hero = $(".hero");
  var overview = $(".overview");

  /* ---------------- Preferences UI ---------------- */
  var settingsPanel = $("#settingsPanel");
  var settingsBtn = $("#settingsBtn");

  function applyPrefs() {
    root.setAttribute("data-theme", prefs.theme);
    root.setAttribute("data-font", prefs.font);
    root.setAttribute("data-size", prefs.size);
    root.setAttribute("data-width", prefs.width);
    root.setAttribute("data-mode", prefs.mode);
    $all("[data-theme-btn]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-theme-btn") === prefs.theme)); });
    $all("[data-font-btn]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-font-btn") === prefs.font)); });
    $all("[data-size-btn]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-size-btn") === prefs.size)); });
    $all("[data-width-btn]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-width-btn") === prefs.width)); });
    $all("[data-mode-btn]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-mode-btn") === prefs.mode)); });
  }

  function bindPrefButtons(attr, key, after) {
    $all("[" + attr + "]").forEach(function (b) {
      b.addEventListener("click", function () {
        prefs[key] = b.getAttribute(attr);
        applyPrefs();
        savePrefs();
        if (after) after();
      });
    });
  }
  bindPrefButtons("data-theme-btn", "theme");
  bindPrefButtons("data-font-btn", "font");
  bindPrefButtons("data-size-btn", "size");
  bindPrefButtons("data-width-btn", "width");

  function setSettingsOpen(open) {
    settingsPanel.hidden = !open;
    settingsBtn.setAttribute("aria-expanded", String(open));
  }
  settingsBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    setSettingsOpen(settingsPanel.hidden);
  });
  document.addEventListener("click", function (e) {
    if (!settingsPanel.hidden && !settingsPanel.contains(e.target) && e.target !== settingsBtn) setSettingsOpen(false);
  });
  $("#printBtn").addEventListener("click", function () { setSettingsOpen(false); window.print(); });
  $("#resetBtn").addEventListener("click", function () {
    var mode = prefs.mode;
    prefs = { theme: DEFAULTS.theme, font: DEFAULTS.font, size: DEFAULTS.size, width: DEFAULTS.width, mode: mode };
    applyPrefs(); savePrefs();
  });

  /* ---------------- Sidebar drawer ---------------- */
  var sidebar = $("#sidebar");
  var scrim = $("#scrim");
  var menuBtn = $("#menuBtn");
  function isDrawer() { return window.matchMedia("(max-width: 1080px)").matches; }
  function setDrawer(open) {
    sidebar.classList.toggle("is-open", open);
    scrim.hidden = !open;
    menuBtn.setAttribute("aria-expanded", String(open));
    if (open) {
      var first = $(".sidebar-close");
      if (first) first.focus();
    }
  }
  menuBtn.addEventListener("click", function () { setDrawer(!sidebar.classList.contains("is-open")); });
  $("#sidebarClose").addEventListener("click", function () { setDrawer(false); menuBtn.focus(); });
  scrim.addEventListener("click", function () { setDrawer(false); });

  /* ---------------- Navigation / chapter mode ---------------- */
  var currentChapter = null; // null = overview

  function chapterOf(el) {
    var c = el.closest ? el.closest(".chapter") : null;
    return c ? c.id : null;
  }

  function showChapter(id) {
    currentChapter = id && chapterIds.indexOf(id) !== -1 ? id : null;
    chapters.forEach(function (c) { c.classList.toggle("is-current", c.id === currentChapter); });
    var showOverview = prefs.mode !== "chapter" || !currentChapter;
    hero.style.display = showOverview ? "" : "none";
    overview.style.display = showOverview ? "" : "none";
  }

  function visibleChapterId() {
    if (prefs.mode === "chapter") return currentChapter;
    var y = window.pageYOffset + 140;
    var found = null;
    chapters.forEach(function (c) { if (c.offsetTop <= y) found = c.id; });
    var overviewBottom = overview.offsetTop + overview.offsetHeight;
    if (y < overviewBottom - 40) return null;
    return found;
  }

  bindPrefButtons("data-mode-btn", "mode", function () {
    if (prefs.mode === "chapter") {
      var id = visibleChapterId();
      showChapter(id);
      scrollToEl(id ? document.getElementById(id) : hero, false);
    } else {
      var keep = currentChapter ? document.getElementById(currentChapter) : null;
      showChapter(null);
      if (keep) scrollToEl(keep, false);
    }
    updateSpy(); updateProgress();
  });

  function scrollToEl(el, smooth) {
    if (!el) return;
    var top = el.getBoundingClientRect().top + window.pageYOffset - (parseInt(getComputedStyle(root).getPropertyValue("--topbar-h"), 10) || 60) - 18;
    if (el.id === "top") top = 0;
    window.scrollTo({ top: Math.max(0, top), behavior: smooth === false ? "auto" : "smooth" });
  }

  function goTo(id, push) {
    var el = document.getElementById(id);
    if (!el) return;
    if (prefs.mode === "chapter") {
      var chId = id === "top" ? null : (chapterIds.indexOf(id) !== -1 ? id : chapterOf(el));
      if (id !== "top" && !chId) chId = null;
      showChapter(chId);
    }
    if (push !== false) {
      try { history.pushState(null, "", "#" + id); } catch (e) { location.hash = id; }
    }
    requestAnimationFrame(function () { scrollToEl(el); });
    if (isDrawer()) setDrawer(false);
    setTimeout(function () { updateSpy(); updateProgress(); }, 50);
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var id = a.getAttribute("href").slice(1);
    if (!id || !document.getElementById(id)) return;
    e.preventDefault();
    goTo(id, true);
  });

  window.addEventListener("hashchange", function () {
    var id = decodeURIComponent(location.hash.slice(1));
    if (id && document.getElementById(id)) goTo(id, false);
  });

  /* ---------------- Scroll spy + progress ---------------- */
  var navLinks = $all(".sidebar a[data-target]");
  var spyTargets = navLinks.map(function (a) { return document.getElementById(a.getAttribute("data-target")); }).filter(Boolean);
  var brandSub = $("#brandSub");

  function updateSpy() {
    var y = window.pageYOffset + 150;
    var active = null;
    spyTargets.forEach(function (t) {
      if (prefs.mode === "chapter") {
        var ch = chapterOf(t);
        if (t.id !== "top" && ch !== currentChapter) return;
        if (t.id === "top" && currentChapter) return;
      }
      var top = t.getBoundingClientRect().top + window.pageYOffset;
      if (top <= y) active = t;
    });
    var activeId = active ? active.id : "top";
    var activeChapter = null;
    if (active && active.id !== "top") activeChapter = chapterIds.indexOf(active.id) !== -1 ? active.id : chapterOf(active);
    navLinks.forEach(function (a) {
      var on = a.getAttribute("data-target") === activeId;
      a.classList.toggle("is-active", on);
      if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
    $all(".nav-chapter").forEach(function (li) {
      var link = $(".nav-ch-link", li);
      var t = link.getAttribute("data-target");
      if (activeChapter && t === activeChapter && t !== activeId) link.classList.add("is-active");
    });
    if (active && !isDrawer()) {
      var link = $('.sidebar a[data-target="' + activeId + '"]');
      if (link) {
        var lr = link.getBoundingClientRect(), sr = sidebar.getBoundingClientRect();
        if (lr.top < sr.top + 40 || lr.bottom > sr.bottom - 40) {
          sidebar.scrollTop += (lr.top - sr.top) - sidebar.clientHeight / 2;
        }
      }
    }
    var label = t("overview");
    if (activeChapter) {
      var h = document.getElementById(activeChapter + "-title");
      label = t("chapter") + activeChapter.replace("chapter-", "") + t("chapterEnd") + (h ? " · " + visibleText(h) : "");
    }
    brandSub.textContent = label;
  }

  var progressBar = $("#progressBar");
  var miniBar = $("#miniBar");
  var progressText = $("#sidebarProgressText");
  var toTop = $("#toTop");
  function updateProgress() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var pct = max > 0 ? Math.min(100, Math.max(0, (window.pageYOffset / max) * 100)) : 0;
    var inChapter = prefs.mode === "chapter" && currentChapter;
    if (inChapter) {
      var c = document.getElementById(currentChapter);
      var start = c.offsetTop - 80;
      var end = start + c.offsetHeight - window.innerHeight + 80;
      pct = end > start ? Math.min(100, Math.max(0, ((window.pageYOffset - start) / (end - start)) * 100)) : 100;
    }
    progressBar.style.width = pct + "%";
    miniBar.style.width = pct + "%";
    progressText.textContent = lang === "zh"
      ? (t("read") + Math.round(pct) + "%" + (inChapter ? t("ofChapter") : ""))
      : (Math.round(pct) + t("read") + (inChapter ? t("ofChapter") : ""));
    toTop.hidden = window.pageYOffset < 600;
  }

  var ticking = false;
  var saveTimer = null;
  window.addEventListener("scroll", function () {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(function () { updateSpy(); updateProgress(); ticking = false; });
    }
    clearTimeout(saveTimer);
    saveTimer = setTimeout(savePosition, 400);
  }, { passive: true });
  window.addEventListener("resize", function () { updateSpy(); updateProgress(); if (!isDrawer()) setDrawer(false); });

  toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

  /* ---------------- Resume position ---------------- */
  function savePosition() {
    try {
      localStorage.setItem(POS_KEY, JSON.stringify({ y: window.pageYOffset, chapter: prefs.mode === "chapter" ? currentChapter : null }));
    } catch (e) {}
  }
  var resumeBtn = $("#resumeBtn");
  (function setupResume() {
    var pos = null;
    try { pos = JSON.parse(localStorage.getItem(POS_KEY) || "null"); } catch (e) {}
    if (pos && pos.y > 400 && !location.hash) {
      resumeBtn.hidden = false;
      resumeBtn.addEventListener("click", function () {
        if (prefs.mode === "chapter") showChapter(pos.chapter);
        window.scrollTo({ top: pos.y, behavior: "auto" });
        resumeBtn.hidden = true;
      });
    }
  })();

  /* ---------------- Search ---------------- */
  var overlay = $("#searchOverlay");
  var input = $("#searchInput");
  var resultsEl = $("#searchResults");
  var countEl = $("#searchCount");
  var index = [];
  var results = [];
  var selected = 0;
  var lastFocus = null;

  function buildIndex() {
    var blocks = $all(".chapter-body p, .chapter-body li, .chapter-body h2, .chapter-body h3, .chapter h1, .chapter-body figcaption");
    blocks.forEach(function (b) {
      var text = visibleText(b);
      if (!text) return;
      var ch = b.closest(".chapter");
      var heading = "";
      var node = b;
      while (node && node !== ch) {
        var prev = node.previousElementSibling;
        while (prev) {
          if (/^H[23]$/.test(prev.tagName)) { heading = visibleText(prev); break; }
          prev = prev.previousElementSibling;
        }
        if (heading) break;
        node = node.parentElement;
      }
      var chTitle = ch ? visibleText($(".chapter-head h1", ch)) : "";
      var chNum = ch ? ch.getAttribute("data-chapter") : "";
      var where = lang === "zh"
        ? ("第 " + chNum + " 章 · " + chTitle + (heading && heading !== text ? " › " + heading : ""))
        : ("Chapter " + chNum + " · " + chTitle + (heading && heading !== text ? " › " + heading : ""));
      index.push({ el: b, text: text, lower: text.toLowerCase(), where: where, chapter: ch ? ch.id : null });
    });
  }

  function escapeHtml(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function escapeRe(s) { return s.replace(/[.*+?^\${}()|[\]\\]/g, "\\$&"); }

  function snippet(text, q) {
    var i = text.toLowerCase().indexOf(q);
    var start = Math.max(0, i - 60);
    var end = Math.min(text.length, i + q.length + 110);
    var s = (start > 0 ? "…" : "") + text.slice(start, end) + (end < text.length ? "…" : "");
    return escapeHtml(s).replace(new RegExp(escapeRe(escapeHtml(q)), "ig"), function (m) { return "<mark>" + m + "</mark>"; });
  }

  function clearHighlights() {
    $all("mark.search-hit").forEach(function (m) {
      var parent = m.parentNode;
      parent.replaceChild(document.createTextNode(m.textContent), m);
      parent.normalize();
    });
  }

  function highlightIn(el, q) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    var re = new RegExp(escapeRe(q), "ig");
    var marks = [];
    nodes.forEach(function (n) {
      if (n.parentNode && n.parentNode.closest && n.parentNode.closest("a.anchor")) return;
      if (n.parentNode && n.parentNode.closest && n.parentNode.closest(lang === "zh" ? ".i18n-en" : ".i18n-zh")) return;
      var text = n.nodeValue;
      re.lastIndex = 0;
      if (!re.test(text)) return;
      re.lastIndex = 0;
      var frag = document.createDocumentFragment();
      var last = 0, m;
      while ((m = re.exec(text))) {
        if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        var mark = document.createElement("mark");
        mark.className = "search-hit";
        mark.textContent = m[0];
        frag.appendChild(mark);
        marks.push(mark);
        last = m.index + m[0].length;
        if (m[0].length === 0) re.lastIndex++;
      }
      if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
      n.parentNode.replaceChild(frag, n);
    });
    return marks;
  }

  function runSearch(q) {
    var ql = q.trim().toLowerCase();
    results = [];
    var cjk = /[\u3400-\u9fff]/.test(ql);
    var minLen = (lang === "zh" && cjk) ? 1 : 2;
    if (ql.length >= minLen) {
      index.forEach(function (item) {
        var pos = item.lower.indexOf(ql);
        if (pos !== -1) results.push({ item: item, count: item.lower.split(ql).length - 1 });
      });
    }
    selected = 0;
    renderResults(ql);
  }

  function renderResults(q) {
    resultsEl.innerHTML = "";
    var cjkQ = /[\u3400-\u9fff]/.test(q);
    var minLenR = (lang === "zh" && cjkQ) ? 1 : 2;
    if (q.length < minLenR) {
      countEl.textContent = "";
      resultsEl.innerHTML = '<li class="search-empty">' + (lang === "zh" && q.length === 0 ? t("searchMinCjk") : t("searchMin")) + '</li>';
      return;
    }
    var total = results.reduce(function (s, r) { return s + r.count; }, 0);
    countEl.textContent = results.length ? (lang === "zh" ? total + t("matches") : total + (total === 1 ? t("match") : t("matches"))) : "";
    if (!results.length) {
      resultsEl.innerHTML = '<li class="search-empty">' + t("noMatch").replace("{q}", escapeHtml(q)) + '</li>';
      return;
    }
    results.slice(0, 60).forEach(function (r, i) {
      var li = document.createElement("li");
      if (i === selected) li.className = "is-selected";
      var btn = document.createElement("button");
      btn.type = "button";
      btn.innerHTML = '<span class="res-where">' + escapeHtml(r.item.where) + '</span><span class="res-text">' + snippet(r.item.text, q) + "</span>";
      btn.addEventListener("click", function () { jumpToResult(i); });
      li.appendChild(btn);
      resultsEl.appendChild(li);
    });
  }

  function jumpToResult(i) {
    var r = results[i];
    if (!r) return;
    var q = input.value.trim();
    closeSearch(false);
    clearHighlights();
    if (prefs.mode === "chapter") showChapter(r.item.chapter);
    var marks = highlightIn(r.item.el, q);
    var target = marks[0] || r.item.el;
    if (marks[0]) marks[0].classList.add("is-current");
    requestAnimationFrame(function () {
      var top = target.getBoundingClientRect().top + window.pageYOffset - window.innerHeight / 3;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      r.item.el.classList.add("flash");
      setTimeout(function () { r.item.el.classList.remove("flash"); }, 1700);
    });
    setTimeout(updateSpy, 100);
  }

  function openSearch() {
    lastFocus = document.activeElement;
    overlay.hidden = false;
    if (!index.length) buildIndex();
    input.value = "";
    runSearch("");
    setTimeout(function () { input.focus(); }, 10);
  }
  function closeSearch(restore) {
    overlay.hidden = true;
    if (restore !== false && lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $("#searchTrigger").addEventListener("click", openSearch);
  $("#searchClose").addEventListener("click", function () { closeSearch(); });
  overlay.addEventListener("click", function (e) { if (e.target === overlay) closeSearch(); });
  input.addEventListener("input", function () { runSearch(input.value); });
  input.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!results.length) return;
      var max = Math.min(results.length, 60);
      selected = (selected + (e.key === "ArrowDown" ? 1 : -1) + max) % max;
      $all("li", resultsEl).forEach(function (li, i) { li.classList.toggle("is-selected", i === selected); });
      var sel = resultsEl.children[selected];
      if (sel) sel.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      e.preventDefault();
      jumpToResult(selected);
    }
  });

  /* ---------------- Lightbox ---------------- */
  var lightbox = $("#lightbox");
  var lbImg = $("#lightboxImg");
  var lbCap = $("#lightboxCap");
  var lbLastFocus = null;
  function openLightbox(btn) {
    lbLastFocus = btn;
    lbImg.src = btn.getAttribute("data-full");
    var img = $("img", btn);
    lbImg.alt = img ? img.alt : "";
    lbCap.textContent = (lang === "zh" && btn.getAttribute("data-caption-zh")) || btn.getAttribute("data-caption") || "";
    lbImg.classList.remove("is-zoomed");
    lbImg.parentNode.classList.remove("is-zoomed");
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    $("#lightboxClose").focus();
  }
  function closeLightbox() {
    lightbox.hidden = true;
    lbImg.classList.remove("is-zoomed");
    document.body.style.overflow = "";
    if (lbLastFocus) lbLastFocus.focus();
  }
  $all(".diagram-btn").forEach(function (btn) {
    btn.addEventListener("click", function () { openLightbox(btn); });
  });
  $("#lightboxClose").addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", function (e) {
    if (e.target === lightbox || e.target === lbCap || e.target.classList.contains("lightbox-fig")) closeLightbox();
  });
  lbImg.addEventListener("click", function (e) {
    e.stopPropagation();
    lbImg.classList.toggle("is-zoomed");
    lbImg.parentNode.classList.toggle("is-zoomed", lbImg.classList.contains("is-zoomed"));
  });

  document.addEventListener("keydown", function (e) {
    var tag = (e.target.tagName || "").toLowerCase();
    var typing = tag === "input" || tag === "textarea" || e.target.isContentEditable;
    if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      overlay.hidden ? openSearch() : closeSearch();
      return;
    }
    if (e.key === "/" && !typing && overlay.hidden) {
      e.preventDefault();
      openSearch();
      return;
    }
    if (e.key === "Escape") {
      if (!overlay.hidden) { closeSearch(); return; }
      if (!lightbox.hidden) { closeLightbox(); return; }
      if (!settingsPanel.hidden) { setSettingsOpen(false); return; }
      if (sidebar.classList.contains("is-open")) { setDrawer(false); return; }
      if ($all("mark.search-hit").length) clearHighlights();
    }
  });


  function setLanguage(next) {
    if (next !== "zh" && next !== "en") return;
    if (next === lang) return;
    var snap = anchorSnapshot();
    lang = next;
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
    applyLangAttrs();
    index = [];
    clearHighlights();
    if (!overlay.hidden) { buildIndex(); runSearch(input.value); }
    restoreSnapshot(snap);
    updateSpy();
    updateProgress();
  }
  $all("[data-lang-btn]").forEach(function (b) {
    b.addEventListener("click", function () { setLanguage(b.getAttribute("data-lang-btn")); });
  });
  applyLangAttrs();

  /* ---------------- Init ---------------- */
  applyPrefs();
  var hashId = decodeURIComponent(location.hash.slice(1));
  var hashEl = hashId ? document.getElementById(hashId) : null;
  if (prefs.mode === "chapter") {
    var chId = hashEl ? (chapterIds.indexOf(hashEl.id) !== -1 ? hashEl.id : chapterOf(hashEl)) : null;
    showChapter(chId);
  }
  if (hashEl) {
    setTimeout(function () { scrollToEl(hashEl, false); updateSpy(); updateProgress(); }, 30);
  }
  updateSpy();
  updateProgress();
})();
