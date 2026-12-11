(function () {
  var lab = document.querySelector(".lab"); if (!lab) return;
  var world = lab.querySelector(".lab__world"), lines = lab.querySelector(".lab__lines");
  var C = 116, PW = 12 * C, PH = 6 * C;           // repeating pattern: 12 x 8 cells
  var BG = { pink: "#F5B8C8", hot: "#FF7AA2", cream: "#F3EEE9", yel: "#FFD98E", navy: "#5A2E44", teal: "#FFB997", vio: "#E79AB5", grn: "#F6C9A8", red: "#FF8A7A", ink: "#2A2224" };
  function bars(a) { return '<div class="bars">' + a.map(function (h) { return '<span style="height:' + h + '%"></span>'; }).join("") + "</div>"; }
  function dots(on) { var s = ""; for (var i = 0; i < 24; i++) s += '<span class="' + (on.indexOf(i) > -1 ? "on" : "") + '"></span>'; return '<div class="dots">' + s + "</div>"; }
  function spark(p) { return '<svg class="spark" viewBox="0 0 100 40" preserveAspectRatio="none"><polyline fill="none" stroke="currentColor" stroke-width="2.5" points="' + p + '"/></svg>'; }
  function t(bg, html, cls, fg) { return '<div class="tl ' + (cls || "") + '" style="background:' + bg + ";--bg:" + bg + ";color:" + (fg || "#141010") + '">' + html + "</div>"; }
  var clusters = [
    { x: 0, y: 0, href: "/work/blinkit.html", h:
      t(BG.yel, "<small>Project 01</small><b>Blinkit Tier-2/3 Market Entry</b>", "tl--w") +
      t(BG.ink, "<small>Cities scored</small>" + dots([1,3,4,8,10,13,15,18,21,22]), "", BG.yel) +
      t(BG.cream, "<small>Unit economics</small>" + bars([40, 62, 48, 80, 95])) +
      t(BG.yel, "<i>Tier-2</i><small>led expansion</small>") +
      t(BG.ink, "<i>first!</i><small>expansion strategy</small>", "", BG.cream) },
    { x: 4, y: 0, href: "/work/hdfc.html", h:
      t(BG.navy, "<small>Project 02</small><b>HDFC Bank Valuation</b>", "tl--w", "#fff") +
      t(BG.cream, "<small>Merger EPS</small>" + spark("0,34 20,30 40,26 60,18 80,14 100,6")) +
      t("#fff", "<small>Implied value</small><code>Range  ₹771–839\nMarket ₹729\nUpside 6–15%</code>") +
      t(BG.navy, "<i>dividend</i><small>discount model</small>", "", "#fff") +
      t(BG.teal, '<span class="big">SQL</span><small>valuation logic</small>') },
    { x: 4, y: 3, href: "/work/defi.html", h:
      t(BG.vio, "<small>Project 03</small><b>DeFi Liquidity Risk Monitor</b>", "tl--w") +
      t(BG.ink, '<div class="ring" style="--p:72%"></div><small>risk score</small>', "", BG.vio) +
      t(BG.cream, "<small>Withdrawal shocks</small>" + spark("0,30 15,28 30,31 45,8 60,26 75,24 90,12 100,22")) +
      t(BG.ink, "<code>SELECT pool,\n  SUM(out)\nFROM flows</code>", "tl--w", BG.teal) },
    { x: 8, y: 3, href: "/#certificate", h:
      t("#fff", '<small>Certified</small><b>Google Data Analytics</b><small style="color:#FF7AA2">● <span style="color:#FFB997">●</span> <span style="color:#FFD98E">●</span> <span style="color:#E79AB5">●</span></small>', "tl--w") +
      t(BG.pink, '<span class="big">8</span><small>courses, all verifiable</small>') +
      t(BG.grn, "<i>verified</i><small>coursera</small>") +
      t(BG.cream, "<small>Capstone</small>" + bars([30, 55, 70, 50, 85, 65])) +
      t(BG.ink, "<small>Jio</small><b>Internship</b>", "", BG.pink) },
    { x: 0, y: 3, href: "/#skills", h:
      t(BG.ink, "<code>SELECT city,\n  AVG(aov)\nFROM orders\nGROUP BY 1;</code>", "", BG.pink) +
      t(BG.yel, "<small>Dashboards</small><b>Power BI</b>") +
      t(BG.grn, "<small>Models</small><b>Excel</b>") +
      t(BG.cream, "<small>Analysis</small><b>Python · pandas</b>", "tl--w") +
      t(BG.hot, "<i>DAX</i><small>measures</small>") },
    { x: 8, y: 0, href: "/about.html", h:
      t(BG.cream, "<small>About</small><b>Anishka Sinha</b>", "tl--w") +
      t(BG.hot, "<small>Based in</small><i>Mumbai</i>") +
      t(BG.ink, '<small>KJSCE · B.Tech</small><span class="big">8.10</span>', "", BG.cream) +
      t(BG.pink, "<small>E-Cell</small><b>Corporate relations</b>") +
      t(BG.cream, "<small>School</small><b>DPS Navi Mumbai</b>") }
  ];
  var html = "";
  for (var gy = -1; gy <= 1; gy++) for (var gx = -1; gx <= 1; gx++) clusters.forEach(function (c) {
    html += '<a class="cl" draggable="false" href="' + c.href + '" style="left:' + (gx * PW + c.x * C + 2) + "px;top:" + (gy * PH + c.y * C + 2) + 'px">' + c.h + "</a>";
  });
  world.insertAdjacentHTML("beforeend", html);

  var ox = -PW / 2 + 140, oy = -PH / 2 + 70, vx = 0, vy = 0, drag = false, moved = 0, lx = 0, ly = 0, idle = 0;
  var xyL = lab.querySelector(".lab__xy--l"), xyR = lab.querySelector(".lab__xy--r");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function wrap(v, m) { return ((v % m) + m) % m; }
  function render() {
    var x = wrap(ox, PW) - PW, y = wrap(oy, PH) - PH;
    world.style.transform = "translate3d(" + (x - PW / 2) + "px," + (y - PH / 2) + "px,0)";
    lines.style.backgroundPosition = x + "px " + y + "px";
    if (xyL) { xyL.textContent = (ox / 12.7).toFixed(6); xyR.textContent = (oy / 9.3).toFixed(6); }
  }
  function tick() {
    if (!drag) { ox += vx; oy += vy; vx *= .94; vy *= .94;
      if (++idle > 120 && !reduce) { ox -= .25; oy -= .12; } }
    render(); requestAnimationFrame(tick);
  }
  lab.addEventListener("pointerdown", function (e) { if (e.button) return; drag = true; moved = 0; lx = e.clientX; ly = e.clientY; vx = vy = 0; idle = 0; lab.classList.add("is-drag"); });
  addEventListener("pointermove", function (e) { if (!drag) return; var dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
    moved += Math.abs(dx) + Math.abs(dy); ox += dx * 1.25; oy += dy * 1.9; vx = dx * 1.25; vy = dy * 1.9; });
  addEventListener("pointerup", function () { drag = false; idle = 0; lab.classList.remove("is-drag"); });
  lab.addEventListener("click", function (e) { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
  render(); requestAnimationFrame(tick);
})();
