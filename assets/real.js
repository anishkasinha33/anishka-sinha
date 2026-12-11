/* Gentle physical tilt for the hero monitor: it turns slightly toward the pointer
   and the screen glare slides across the glass. */
(function () {
  var d = document.querySelector("[data-device]"); if (!d) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(pointer: fine)").matches) return;
  var tx = 0, ty = 0, x = 0, y = 0, raf = 0;
  addEventListener("pointermove", function (e) {
    tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5;
    if (!raf) raf = requestAnimationFrame(step);
  }, { passive: true });
  function step() {
    x += (tx - x) * .08; y += (ty - y) * .08;
    d.style.setProperty("--ry", (-10 + x * 14).toFixed(2) + "deg");
    d.style.setProperty("--rx", (6 - y * 8).toFixed(2) + "deg");
    d.style.setProperty("--gx", x.toFixed(3));
    raf = Math.abs(tx - x) + Math.abs(ty - y) > .001 ? requestAnimationFrame(step) : 0;
  }
})();
