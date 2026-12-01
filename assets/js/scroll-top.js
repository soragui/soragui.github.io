(function () {
    var btn = document.querySelector(".scroll-top");
    if (!btn) return;

    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var frame = 0;
    var ticking = false;

    function pastThird() {
        var y = window.pageYOffset || document.documentElement.scrollTop || 0;
        return y > document.documentElement.scrollHeight / 3;
    }

    function sync() {
        ticking = false;
        btn.classList.toggle("is-visible", pastThird());
    }

    function onScroll() {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(sync);
    }

    function easeOutQuart(t) {
        return 1 - Math.pow(1 - t, 4);
    }

    function cancel() {
        if (!frame) return;
        window.cancelAnimationFrame(frame);
        frame = 0;
    }

    function scrollToTop() {
        var start = window.pageYOffset || document.documentElement.scrollTop || 0;
        if (start <= 0) return;
        cancel();
        if (reduce) {
            window.scrollTo(0, 0);
            return;
        }

        var duration = Math.min(820, Math.max(460, start * 0.38));
        var t0 = 0;

        function step(now) {
            if (!t0) t0 = now;
            var p = Math.min(1, (now - t0) / duration);
            window.scrollTo(0, Math.round(start * (1 - easeOutQuart(p))));
            if (p < 1) {
                frame = window.requestAnimationFrame(step);
            } else {
                frame = 0;
            }
        }

        frame = window.requestAnimationFrame(step);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("wheel", cancel, { passive: true });
    window.addEventListener("touchstart", cancel, { passive: true });
    window.addEventListener("keydown", function (event) {
        var keys = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "];
        if (keys.indexOf(event.key) !== -1) cancel();
    });
    btn.addEventListener("click", scrollToTop);

    if (window.ResizeObserver) {
        new ResizeObserver(onScroll).observe(document.documentElement);
    }

    onScroll();
})();
