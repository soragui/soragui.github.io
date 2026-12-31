(function () {
	if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

	var canvas = document.createElement("canvas");
	canvas.id = "click-fireworks";
	canvas.setAttribute("aria-hidden", "true");
	canvas.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:1800;";
	document.body.appendChild(canvas);

	var ctx = canvas.getContext("2d");
	if (!ctx) return;

	var colors = ["#ff5d8f", "#ffd166", "#7ad7ff", "#c9a0ff", "#7dffe0", "#ff9f1c"];
	var sparks = [];
	var running = false;
	var last = 0;
	var width = 0;
	var height = 0;

	function resize() {
		width = window.innerWidth;
		height = window.innerHeight;
		var dpr = Math.min(window.devicePixelRatio || 1, 2);
		canvas.width = Math.floor(width * dpr);
		canvas.height = Math.floor(height * dpr);
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	}

	function burst(x, y) {
		var color = colors[(Math.random() * colors.length) | 0];
		var count = 14 + ((Math.random() * 8) | 0);
		var i;
		for (i = 0; i < count; i++) {
			var angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
			var speed = 0.9 + Math.random() * 2.1;
			sparks.push({
				x: x,
				y: y,
				vx: Math.cos(angle) * speed,
				vy: Math.sin(angle) * speed - 0.4,
				life: 1,
				decay: 0.009 + Math.random() * 0.006,
				color: i % 5 === 0 ? "#fff6dd" : color,
				w: 1.35,
				g: 0.028
			});
		}
		if (!running) {
			running = true;
			last = 0;
			window.requestAnimationFrame(frame);
		}
	}

	function frame(now) {
		var dt = last ? Math.min(2.2, (now - last) / (1000 / 60)) : 1;
		last = now;
		ctx.clearRect(0, 0, width, height);
		var i;
		for (i = sparks.length - 1; i >= 0; i--) {
			var spark = sparks[i];
			var drag = Math.pow(0.986, dt);
			spark.vx *= drag;
			spark.vy = spark.vy * drag + spark.g * dt;
			spark.x += spark.vx * dt;
			spark.y += spark.vy * dt;
			spark.life -= spark.decay * dt;
			if (spark.life <= 0) {
				sparks.splice(i, 1);
				continue;
			}
			ctx.globalAlpha = Math.max(0, spark.life);
			ctx.strokeStyle = spark.color;
			ctx.lineWidth = spark.w * (0.35 + spark.life);
			ctx.lineCap = "round";
			ctx.beginPath();
			ctx.moveTo(spark.x - spark.vx * dt * 2.2, spark.y - spark.vy * dt * 2.2);
			ctx.lineTo(spark.x, spark.y);
			ctx.stroke();
		}
		ctx.globalAlpha = 1;
		if (sparks.length) {
			window.requestAnimationFrame(frame);
			return;
		}
		running = false;
		last = 0;
	}

	resize();
	window.addEventListener("resize", resize);
	document.addEventListener("click", function (event) {
		if (event.button !== 0) return;
		var intro = document.getElementById("home-fireworks");
		if (intro && !intro.classList.contains("is-out")) return;
		var target = event.target;
		if (target && target.closest && target.closest("input, textarea, select")) return;
		burst(event.clientX, event.clientY);
	});
})();
