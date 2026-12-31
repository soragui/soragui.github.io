/*
Homepage embed of Firework Simulator (Apache-2.0).
https://github.com/NianBroken/Firework_Simulator
Sources live in assets/firework-simulator/. Homepage only. New shells launch for LAUNCH_MS, then the overlay stays until those shells finish.
*/
(function () {
	if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

	var current = document.currentScript;
	var base = current && current.src
		? current.src.replace(/\/assets\/js\/home-fireworks\.js(?:\?.*)?$/, "/assets/firework-simulator")
		: "/assets/firework-simulator";

	window.HOME_FIREWORKS_BASE = base;
	window.HOME_FIREWORKS_SILENT = true;

	// 新烟花持续发射多久（毫秒）。到点后不再发射，等已经升空的散完再收场。
	var LAUNCH_MS = 4000;
	var FILES = [
		"js/lib/fscreen.js",
		"js/lib/Stage.js",
		"js/lib/MyMath.js",
		"js/app/config.js",
		"js/app/store.js",
		"js/app/background-manager.js",
		"js/app/ui.js",
		"js/fireworks/runtime.js",
		"js/fireworks/shells.js",
		"js/fireworks/interaction.js",
		"js/fireworks/simulation.js",
		"js/fireworks/audio.js",
		"js/fireworks/engine.js"
	];

	var style = document.createElement("style");
	style.textContent = [
		"#home-fireworks{position:fixed;top:0;right:0;bottom:0;left:0;z-index:2000;background:rgba(0,0,0,.38);opacity:0;transition:opacity .45s ease;pointer-events:auto;touch-action:none}",
		"#home-fireworks.is-on{opacity:1}",
		"#home-fireworks.is-out{opacity:0;pointer-events:none}",
		"#home-fireworks .stage-container{position:absolute;top:0;left:0;overflow:hidden;margin:0;border:0}",
		"#home-fireworks .canvas-container{position:relative;width:100%;height:100%;background:transparent!important}",
		"#home-fireworks canvas{position:absolute;top:0;left:0}",
		"#home-fireworks .controls,#home-fireworks .menu,#home-fireworks .help-modal,#home-fireworks .loading-init{display:none!important}"
	].join("");
	document.head.appendChild(style);

	var root = document.createElement("div");
	root.id = "home-fireworks";
	root.setAttribute("aria-hidden", "true");
	root.innerHTML = [
		'<div style="height:0;width:0;position:absolute;visibility:hidden">',
		'<svg xmlns="http://www.w3.org/2000/svg">',
		'<symbol id="icon-play" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></symbol>',
		'<symbol id="icon-pause" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></symbol>',
		'<symbol id="icon-sound-on" viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3z"/></symbol>',
		'<symbol id="icon-sound-off" viewBox="0 0 24 24"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63z"/></symbol>',
		"</svg></div>",
		'<div class="loading-init"><div class="loading-init__status">正在点燃导火线</div></div>',
		'<div class="stage-container remove">',
		'<div class="canvas-container"><canvas id="trails-canvas"></canvas><canvas id="main-canvas"></canvas></div>',
		'<div class="controls">',
		'<button class="pause-btn" type="button"><svg><use class="pause-btn-use" href="#icon-pause" xlink:href="#icon-pause"></use></svg></button>',
		'<button class="sound-btn" type="button"><svg><use href="#icon-sound-off" xlink:href="#icon-sound-off"></use></svg></button>',
		"</div>",
		'<div class="menu hide"><div class="menu__inner-wrap">',
		'<form>',
		'<label class="shell-type-label">烟花类型</label><select class="shell-type"></select>',
		'<label class="shell-size-label">烟花大小</label><select class="shell-size"></select>',
		'<label class="quality-ui-label">画质</label><select class="quality-ui"></select>',
		'<label class="sky-lighting-label">照亮天空</label><select class="sky-lighting"></select>',
		'<label class="scaleFactor-label">缩放</label><select class="scaleFactor"></select>',
		'<label class="word-shell-label">文字烟花</label><input class="word-shell" type="checkbox">',
		'<label class="auto-launch-label">自动放烟花</label><input class="auto-launch" type="checkbox">',
		'<div class="form-option--finale-mode"><label class="finale-mode-label">同时放更多的烟花</label><input class="finale-mode" type="checkbox"></div>',
		'<label class="hide-controls-label">隐藏控制按钮</label><input class="hide-controls" type="checkbox">',
		'<div class="form-option--fullscreen"><label class="fullscreen-label">全屏</label><input class="fullscreen" type="checkbox"></div>',
		'<label class="long-exposure-label">保留烟花的火花</label><input class="long-exposure" type="checkbox">',
		'<label class="background-label">自定义背景</label>',
		'<input class="background-input" type="text">',
		'<button class="background-apply-btn" type="button">应用</button>',
		'<button class="background-clear-btn" type="button">清除</button>',
		'<div class="background-status"></div>',
		"</form>",
		'<span class="copyright-year"></span>',
		"</div></div>",
		"</div>",
		'<div class="help-modal">',
		'<div class="help-modal__overlay"></div>',
		'<div class="help-modal__header"></div>',
		'<div class="help-modal__body"></div>',
		'<button type="button" class="help-modal__close-btn">关闭</button>',
		"</div>"
	].join("");

	document.body.appendChild(root);
	window.requestAnimationFrame(function () {
		root.classList.add("is-on");
	});

	var closed = false;
	var armed = false;

	function teardown() {
		if (typeof handleKeydown === "function") window.removeEventListener("keydown", handleKeydown);
		if (typeof handleResize === "function") window.removeEventListener("resize", handleResize);
		if (typeof Stage !== "undefined" && Stage.mouseHandler) {
			document.removeEventListener("mousedown", Stage.mouseHandler);
			document.removeEventListener("mousemove", Stage.mouseHandler);
			document.removeEventListener("mouseup", Stage.mouseHandler);
			document.removeEventListener("touchstart", Stage.touchHandler);
			document.removeEventListener("touchmove", Stage.touchHandler);
			document.removeEventListener("touchend", Stage.touchHandler);
		}
		if (window.FireworksTicker && typeof update === "function") {
			window.FireworksTicker.removeListener(update);
		}
		if (root.parentNode) root.parentNode.removeChild(root);
		if (style.parentNode) style.parentNode.removeChild(style);
	}

	function shutdown() {
		if (closed) return;
		closed = true;
		root.classList.add("is-out");
		try {
			if (typeof togglePause === "function") togglePause(true);
		} catch (err) {}
		window.setTimeout(teardown, 520);
	}

	function particleCount() {
		var n = 0;
		var codes = typeof COLOR_CODES_W_INVIS !== "undefined" ? COLOR_CODES_W_INVIS : [];
		var i;
		var list;
		for (i = 0; i < codes.length; i++) {
			list = typeof Star !== "undefined" && Star.active[codes[i]];
			if (list) n += list.length;
			list = typeof Spark !== "undefined" && Spark.active[codes[i]];
			if (list) n += list.length;
		}
		return n;
	}

	function finishWhenQuiet() {
		window.__homeFireworksDone = true;
		var started = performance.now();
		function tick() {
			if (closed) return;
			var waited = performance.now() - started;
			if ((particleCount() === 0 && waited > 400) || waited > 12000) {
				shutdown();
				return;
			}
			window.requestAnimationFrame(tick);
		}
		window.requestAnimationFrame(tick);
	}

	function arm() {
		if (armed) return;
		armed = true;
		window.clearTimeout(watchdog);
		window.setTimeout(finishWhenQuiet, LAUNCH_MS);
	}

	var watchdog = window.setTimeout(shutdown, 8000);

	function loadScript(src) {
		return new Promise(function (resolve, reject) {
			var el = document.createElement("script");
			el.src = src;
			el.async = false;
			el.onload = function () { resolve(); };
			el.onerror = function () { reject(new Error(src)); };
			document.body.appendChild(el);
		});
	}

	FILES.reduce(function (chain, file) {
		return chain.then(function () {
			return loadScript(base + "/" + file);
		});
	}, Promise.resolve()).then(function () {
		toggleSound(false);
		updateConfig({ hideControls: true, autoLaunch: true, finale: true });
		window.startSequence = function () {
			if (window.__homeFireworksDone) return 60000;
			seqRandomFastShell();
			// 模拟器还会再乘 1.25，所以 150 大约是每 190 毫秒一发。
			return 150;
		};
		var nativeInit = init;
		window.init = function () {
			nativeInit();
			arm();
		};
		if (typeof store !== "undefined" && store.state && !store.state.paused) arm();
	}).catch(function () {
		shutdown();
	});
})();
