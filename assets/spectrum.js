/* "Spectrum" background: a fluid gradient field (WebGL) that cycles through named warm
   colour states. Glowing light bodies drift and swirl; the cursor pulls and disturbs the
   field, and a click sends a ripple through it. Sits fixed behind everything above the
   contact section. Falls back to a static gradient if WebGL is unavailable. */
(function () {
  var cv = document.createElement("canvas");
  cv.className = "spectrum"; cv.setAttribute("aria-hidden", "true");
  document.body.prepend(cv);
  var gl = cv.getContext("webgl", { antialias: false, premultipliedAlpha: false, alpha: false });
  if (!gl) { document.documentElement.classList.add("no-spectrum"); return; }
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // named colour states: deep, mid, bright, highlight (warm only, no blue)
  var STATES = [
    ["Graphite Rose", "#0c0b0b", "#1b191a", "#2e2629", "#6e4a58"],
    ["Charcoal",      "#0b0b0b", "#1a1a1a", "#2b2a2a", "#5c5456"],
    ["Ash Blush",     "#0c0b0c", "#1c1a1b", "#332a2e", "#7a5262"],
    ["Smoke",         "#0b0b0b", "#191818", "#2a2828", "#565052"],
    ["Ink Pink",      "#0c0a0b", "#1d1719", "#382630", "#84506a"]
  ];
  function hex(h) { return [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255]; }
  var PAL = STATES.map(function (s) { return [hex(s[1]), hex(s[2]), hex(s[3]), hex(s[4])]; });

  var VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  var FS = [
    "precision highp float;",
    "uniform vec2 R;uniform float T;uniform vec2 M;uniform float MV;uniform vec3 C0,C1,C2,C3;uniform vec3 RP;",
    "float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}",
    "float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);",
    " return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}",
    "float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}",
    "float orb(vec2 uv,vec2 c,float r){float d=length(uv-c);return exp(-d*d/(r*r));}",
    "void main(){",
    " vec2 uv=(gl_FragCoord.xy-.5*R)/R.y; float t=T*.06;",
    " vec2 m=(M-.5*R)/R.y;",
    // cursor swirl + click ripple disturb the domain
    " vec2 dm=uv-m; float dl=length(dm); float sw=MV*.9*exp(-dl*dl*5.);",
    " float ang=sw*1.6; uv=m+mat2(cos(ang),-sin(ang),sin(ang),cos(ang))*dm;",
    " vec2 rp=(RP.xy-.5*R)/R.y; float rd=length(uv-rp); float rk=RP.z;",
    " uv+=normalize(uv-rp+1e-4)*sin(rd*22.-rk*9.)*.035*exp(-rk*1.6)*exp(-rd*2.)*step(0.,rk);",
    // domain-warped flow
    " vec2 q=vec2(fbm(uv*1.1+t),fbm(uv*1.1-t+5.2));",
    " vec2 r=vec2(fbm(uv*1.3+2.2*q+vec2(1.7,9.2)+t*1.3),fbm(uv*1.3+2.2*q+vec2(8.3,2.8)-t*1.1));",
    " float f=fbm(uv*1.2+2.4*r);",
    " vec3 col=mix(C0,C1,smoothstep(.42,.86,f));",
    " col=mix(col,C2,smoothstep(.72,1.05,length(r)*.95)*.55);",
 " col*=.55+.6*smoothstep(.25,.8,fbm(uv*.7-t*.6+q));",
    // drifting light bodies (one hot core with a white centre, two softer)
    " vec2 a=vec2(.6*sin(T*.11),.26*cos(T*.09)+.05)+(q-.5)*.3;",
    " vec2 b=vec2(-.7*cos(T*.07+1.),.35*sin(T*.13+2.))+(r-.5)*.3;",
    " vec2 c=vec2(.8*sin(T*.05+4.),-.3*cos(T*.08));",
    " float oa=orb(uv,a,.34), ob=orb(uv,b,.46), oc=orb(uv,c,.5), om=orb(uv,m,.2)*MV;",
    " col+=C2*(ob*.8+oc*.3+om*.6);",
    " col+=C2*orb(uv,a,.5)*.5; col=mix(col,C3,oa*.55); col+=C3*pow(orb(uv,a,.12),2.)*.35;",
    " col+=C3*pow(om,2.)*.25;",
    // gentle vignette + film grain
    " vec2 v=gl_FragCoord.xy/R-.5; col*=1.-dot(v,v)*1.1;",
    " col+=(h(gl_FragCoord.xy+fract(T)*100.)-.5)*.025;",
    " col=mix(vec3(.055,.052,.054),col,.7);",
" gl_FragColor=vec4(col,1.);",
    "}"
  ].join("\n");

  function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  var pr = gl.createProgram();
  try { gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); }
  catch (e) { console.warn(e); document.documentElement.classList.add("no-spectrum"); cv.remove(); return; }
  gl.linkProgram(pr); gl.useProgram(pr);
  var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var U = {}; ["R", "T", "M", "MV", "C0", "C1", "C2", "C3", "RP"].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });

  var SCALE = .5, W = 0, H = 0;
  function size() { W = Math.max(1, Math.round(innerWidth * SCALE)); H = Math.max(1, Math.round(innerHeight * SCALE));
    cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); }
  size(); addEventListener("resize", size);

  // cursor (smoothed), movement energy, click ripple
  var mx = innerWidth * .6, my = innerHeight * .4, tx = mx, ty = my, mv = 0, rpx = 0, rpy = 0, rk = -1;
  addEventListener("pointermove", function (e) { var dx = e.clientX - tx, dy = e.clientY - ty;
    mv = Math.min(1, mv + Math.hypot(dx, dy) / 260); tx = e.clientX; ty = e.clientY; }, { passive: true });
  addEventListener("pointerdown", function (e) { rpx = e.clientX; rpy = e.clientY; rk = 0; }, { passive: true });

  var HOLD = 7, FADE = 3, t0 = performance.now(), last = t0, running = true;
  function lerp(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function draw(now) {
    var T = Math.max(0, (now - t0) / 1000), dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now;
    mx += (tx - mx) * .06; my += (ty - my) * .06; mv *= Math.pow(.25, dt); if (rk >= 0) { rk += dt; if (rk > 3) rk = -1; }
    var cyc = HOLD + FADE, i = Math.floor(T / cyc) % PAL.length, j = (i + 1) % PAL.length, ph = (T % cyc) - HOLD;
    var k = ph > 0 ? ph / FADE : 0; k = k * k * (3 - 2 * k);
    gl.uniform2f(U.R, W, H); gl.uniform1f(U.T, T + 20);
    gl.uniform2f(U.M, mx * SCALE, (innerHeight - my) * SCALE); gl.uniform1f(U.MV, mv);
    gl.uniform3f(U.RP, rpx * SCALE, (innerHeight - rpy) * SCALE, rk);
    for (var c = 0; c < 4; c++) gl.uniform3fv(U["C" + c], lerp(PAL[i][c], PAL[j][c], k));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    document.documentElement.dataset.spectrum = STATES[k > .5 ? j : i][0];
    if (running && !reduce) requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) running = false; else if (!running) { running = true; last = performance.now(); requestAnimationFrame(draw); }
  });
})();
