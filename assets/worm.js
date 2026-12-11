/* W.O.R.M.-style motion piece (background of the contact section).
   A glossy tube crawls around a ring that spins and tilts in 3D; behind it the ring
   dissolves into small glyphs and dots. ~4s loop, timed in real seconds.
   The whole piece drifts slowly around the section. Canvas 2D, no libraries. */
(function () {
  var cv = document.querySelector(".worm"); if (!cv) return;
  var ctx = cv.getContext("2d"), W = 0, H = 0, dpr = 1, running = false, raf = 0, t0 = performance.now(), T = 0;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var TAU = Math.PI * 2, LOOP = 4, ARC = 1.15 * Math.PI, NS = 90, F = 3.6;
  var GL = ["@", "%", "!", "#", "—", "*", "&", "@", "%", "!", "_"];
  var PRISM = ["255,122,162", "255,214,130", "255,150,110", "245,184,200", "255,236,170"];
  var parts = [], stars = [], dust = [];
  for (var i = 0; i < 170; i++) parts.push({ psi: Math.random() * TAU, dr: (Math.random() - .5) * .42, dz: (Math.random() - .5) * .55,
    g: GL[(Math.random() * GL.length) | 0], dot: Math.random() < .42, sz: .55 + Math.random() * .75, gray: Math.random() < .6 });
  for (i = 0; i < 260; i++) stars.push({ a: Math.random(), b: Math.random(), s: Math.random(), plus: Math.random() < .5,
    col: Math.random() < .06 ? ["255,122,162", "255,214,130", "255,170,120"][(Math.random() * 3) | 0] : "255,255,255", tw: Math.random() * TAU });
  for (i = 0; i < 60; i++) dust.push({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random() * 2 - 1, s: Math.random() });

  function size() {
    var r = cv.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  var m;   // current rotation matrix
  function rot(p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function setRot(tilt, spin) {
    var cx = Math.cos(tilt), sx = Math.sin(tilt), cy = Math.cos(spin), sy = Math.sin(spin);
    // Ry(spin) * Rx(tilt)
    m = [cy, sy * sx, sy * cx, 0, cx, -sx, -sy, cy * sx, cy * cx];
  }
  function ring(phi, w) {   // point on the ring (object space) with organic wobble
    var rr = 1 + .09 * Math.sin(phi * 3 + w * 2.1) + w * 0;
    return [rr * Math.cos(phi), rr * Math.sin(phi), .16 * Math.sin(phi * 2 + w * 1.7)];
  }
  var CX, CY, RS;
  function frame() {
    ctx.clearRect(0, 0, W, H);
    var ph = (T % LOOP) / LOOP * TAU;                  // loop phase
    setRot(.75 + .55 * Math.sin(ph), ph + .35 * Math.sin(ph * 2));
    // the piece drifts slowly around the section
    var small = W < 900;
    RS = Math.min(W, H) * (small ? .26 : .22);
    // wander across the whole screen on a slow, never-repeating-looking path
    CX = W * (.5 + (small ? .3 : .36) * Math.sin(T * .047) + .06 * Math.sin(T * .13 + 2));
    CY = H * (.5 + .3 * Math.sin(T * .061 + 1.3) + .05 * Math.sin(T * .17));
    var head = ph * 1;                                 // worm crawls one lap per loop
    function P(o) { var q = rot(o), f = F / (F + q[2] * 1.2); return { x: CX + q[0] * RS * f, y: CY + q[1] * RS * f, z: q[2], f: f }; }
    // dust
    ctx.fillStyle = "#fff";
    dust.forEach(function (d) { var p = P([d.x * 1.3, d.y * 1.3, d.z * 1.3]); ctx.globalAlpha = .25 + .35 * d.s; ctx.beginPath(); ctx.arc(p.x, p.y, .6 + d.s * .8, 0, TAU); ctx.fill(); });
    // glyph trail: rest of the ring, fading in behind the tail
    var glyphs = parts.map(function (o) {
      var rel = ((o.psi - head) % TAU + TAU) % TAU;          // 0 = at head, going backward along body
      var back = TAU - rel;                                   // distance behind head
      var vis = back < ARC ? 0 : Math.min(1, (back - ARC) / .5) * Math.min(1, (TAU - back + .2) / .6);
      var b = ring(o.psi, ph); var len = Math.hypot(b[0], b[1]);
      var o3 = [b[0] * (1 + o.dr / len), b[1] * (1 + o.dr / len), b[2] + o.dz];
      var p = P(o3); p.o = o; p.vis = vis; return p;
    });
    glyphs.forEach(function (p) { if (p.z >= 0) drawGlyph(p); });
    // worm body
    var seg = [];
    for (var i = 0; i < NS; i++) {
      var k = i / (NS - 1), phi = head - k * ARC, p = P(ring(phi, ph));
      var taper = Math.pow(Math.sin(Math.PI * Math.min(1, k * 1.05 + .03)), .5);
      p.r = RS * .17 * p.f * taper * (1 + .22 * Math.sin(phi * 9 - ph * 3));
      p.i = i; seg.push(p);
    }
    var order = seg.slice().sort(function (a, b) { return b.z - a.z; });
    // smooth body: one union fill, then soft shading with no hard disc edges
    ctx.beginPath(); seg.forEach(function (q) { ctx.moveTo(q.x + q.r + 1.2, q.y); ctx.arc(q.x, q.y, q.r + 1.2, 0, TAU); });
    ctx.fillStyle = "rgba(235,225,228,.1)"; ctx.fill();
    ctx.beginPath(); seg.forEach(function (q) { ctx.moveTo(q.x + q.r, q.y); ctx.arc(q.x, q.y, q.r, 0, TAU); });
    ctx.fillStyle = "#100e0f"; ctx.fill();
    ctx.save(); ctx.clip();
    order.forEach(function (q, n) {
      if (n % 2) return;
      var g = ctx.createRadialGradient(q.x - q.r * .35, q.y - q.r * .45, 0, q.x - q.r * .2, q.y - q.r * .25, q.r * 1.1);
      g.addColorStop(0, "rgba(135,125,128,.075)"); g.addColorStop(1, "rgba(135,125,128,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, q.r * 1.1, 0, TAU); ctx.fill();
    });
    ctx.restore();
    // starfield inside the body
    ctx.save(); ctx.beginPath();
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    seg.forEach(function (q) { ctx.moveTo(q.x + q.r, q.y); ctx.arc(q.x, q.y, q.r, 0, TAU);
      x0 = Math.min(x0, q.x - q.r); y0 = Math.min(y0, q.y - q.r); x1 = Math.max(x1, q.x + q.r); y1 = Math.max(y1, q.y + q.r); });
    ctx.clip();
    var fs = Math.max(7, RS * .07);
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    stars.forEach(function (s) {
      var x = x0 + ((s.a + T * .05 * (s.s + .3)) % 1) * (x1 - x0), y = y0 + ((s.b + T * .03) % 1) * (y1 - y0);
      ctx.fillStyle = "rgba(" + s.col + "," + (.45 + .55 * Math.abs(Math.sin(T * 3 + s.tw))) + ")";
      if (s.plus) { ctx.font = "700 " + (fs * (.55 + s.s * .6)) + "px Inter, sans-serif"; ctx.fillText("+", x, y); }
      else { ctx.beginPath(); ctx.arc(x, y, .5 + s.s * .9, 0, TAU); ctx.fill(); }
    });
    ctx.restore();
    // prismatic glints on the bends
    ctx.globalCompositeOperation = "lighter";
    order.forEach(function (q) {
      if (q.i % 3) return;
      var on = Math.sin(q.i * .45 + ph * 2) * .5 + Math.sin(q.i * .17 - ph) * .5;
      if (on < .35) return;
      var a = Math.min(1, (on - .35) / .5), hx = q.x - q.r * .45, hy = q.y - q.r * .45, rw = q.r * .55, rh = q.r * .2;
      var col = PRISM[(q.i / 3 | 0) % PRISM.length];
      var g2 = ctx.createRadialGradient(hx, hy, 0, hx, hy, rw * 1.4);
      g2.addColorStop(0, "rgba(" + col + "," + .85 * a + ")"); g2.addColorStop(1, "rgba(" + col + ",0)");
      ctx.fillStyle = g2; ctx.beginPath(); ctx.ellipse(hx, hy, rw * 1.4, rh * 1.8, -.7, 0, TAU); ctx.fill();
      var w = ctx.createRadialGradient(hx, hy, 0, hx, hy, rw * .8);
      w.addColorStop(0, "rgba(255,255,255," + a + ")"); w.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = w; ctx.beginPath(); ctx.ellipse(hx, hy, rw * .8, rh, -.7, 0, TAU); ctx.fill();
    });
    ctx.globalCompositeOperation = "source-over";
    glyphs.forEach(function (p) { if (p.z < 0) drawGlyph(p); });
  }
  function drawGlyph(p) {
    if (p.vis <= .02) return;
    var o = p.o, front = p.z < 0;
    ctx.globalAlpha = p.vis * (front ? 1 : .6);
    ctx.fillStyle = o.gray ? "#aaa6a7" : "#f3f1f0";
    if (o.dot) { ctx.beginPath(); ctx.arc(p.x, p.y, (.6 + o.sz * .7) * p.f, 0, TAU); ctx.fill(); }
    else { ctx.font = "600 " + (RS * .125 * o.sz * p.f) + "px 'DM Mono', monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(o.g, p.x, p.y); }
    ctx.globalAlpha = 1;
  }
  function loop(now) { T = (now - t0) / 1000; frame(); if (running) raf = requestAnimationFrame(loop); }
  size(); T = 1.2; frame();
  addEventListener("resize", function () { size(); frame(); });
  if (reduce) return;
  running = true; raf = requestAnimationFrame(loop);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { running = false; cancelAnimationFrame(raf); }
    else if (!running) { running = true; raf = requestAnimationFrame(loop); }
  });
})();
