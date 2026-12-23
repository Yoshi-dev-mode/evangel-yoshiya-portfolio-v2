(() => {
'use strict';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TOUCH = matchMedia('(hover: none), (pointer: coarse)').matches;
const root = document.documentElement, body = document.body;
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const wait = ms => new Promise(r => setTimeout(r, RM ? 0 : ms));
const D = window.PORTFOLIO;

const stage = $('#stage'), frame = $('#frame'), model = $('#model'), mimg = $('#mimg'), glc = $('#gl');
const wm = $('#wm'), card = $('.card'), hint = $('.hint'), tex = $('#tex');
const tip = $('#tip'), spec = $('#spec');
const L = { s: 1, fx: 0, fy: 0, k: 1, tier: 'L' };
const isSmall = () => TOUCH || L.tier === 'P' || innerWidth <= 820;
let mode = 'hero', busy = false;

/* ---------------- contour texture (marching squares over value noise) ---------------- */
(function contour() {
  const small = TOUCH || innerWidth <= 820;
  const W = 1440, H = 900, G = small ? 24 : 12;
  const rnd = (x, y, o) => { const n = Math.sin(x * 127.1 + y * 311.7 + o * 74.7) * 43758.5453; return n - Math.floor(n); };
  const vn = (x, y, sc, o) => {
    x /= sc; y /= sc; const xi = Math.floor(x), yi = Math.floor(y);
    let xf = x - xi, yf = y - yi; xf = xf * xf * (3 - 2 * xf); yf = yf * yf * (3 - 2 * yf);
    const a = rnd(xi, yi, o), b = rnd(xi + 1, yi, o), c = rnd(xi, yi + 1, o), d = rnd(xi + 1, yi + 1, o);
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
  };
  const f = (x, y) => vn(x, y, 260, 1) * .65 + vn(x, y, 120, 2) * .25 + vn(x, y, 55, 3) * .10;
  const nx = W / G + 1, ny = Math.ceil(H / G) + 1, v = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) v[j * nx + i] = f(i * G, j * G);
  const T = [[], [[3, 2]], [[2, 1]], [[3, 1]], [[0, 1]], [[3, 0], [2, 1]], [[0, 2]], [[3, 0]], [[3, 0]], [[0, 2]], [[0, 1], [3, 2]], [[0, 1]], [[3, 1]], [[2, 1]], [[3, 2]], []];
  const wAt = (x, y) => { const dx = Math.abs(x - W / 2) / (W / 2), dy = Math.abs(y - H / 2) / (H / 2); return clamp((Math.max(dx * 1.05, dy * .6) - .35) / .5, 0, 1); };
  const g = ['', '', '', ''];
  const step = small ? .045 : .03;
  for (let lv = .30; lv <= .8001; lv += step) {
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const a = v[j * nx + i], b = v[j * nx + i + 1], c = v[(j + 1) * nx + i + 1], d = v[(j + 1) * nx + i];
      const id = (a > lv) << 3 | (b > lv) << 2 | (c > lv) << 1 | (d > lv);
      if (!id || id === 15) continue;
      const x0 = i * G, y0 = j * G;
      const P = e => {
        if (e === 0) return [x0 + G * (lv - a) / (b - a), y0];
        if (e === 1) return [x0 + G, y0 + G * (lv - b) / (c - b)];
        if (e === 2) return [x0 + G * (lv - d) / (c - d), y0 + G];
        return [x0, y0 + G * (lv - a) / (d - a)];
      };
      for (const [e1, e2] of T[id]) {
        const p = P(e1), q = P(e2), w = wAt((p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
        if (w <= .05) continue;
        const gi = w < .3 ? 0 : w < .55 ? 1 : w < .8 ? 2 : 3;
        g[gi] += `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
      }
    }
  }
  const op = [.18, .36, .55, .75];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 900" preserveAspectRatio="none"><g fill="none" stroke="#9AA0A6" stroke-width="1" stroke-linecap="round">${g.map((d, i) => `<path stroke-opacity="${op[i]}" d="${d}"/>`).join('')}</g></svg>`;
  tex.style.backgroundImage = `url("data:image/svg+xml;base64,${btoa(svg)}")`;
})();

/* ---------------- wordmark slices ---------------- */
const band = $('.band', wm);
const slices = [];
for (let j = 0; j < 6; j++) {
  const s = document.createElement('div');
  s.className = 'slice'; s.textContent = 'YOSHI';
  s.style.clipPath = `inset(${(j / 6 * 100).toFixed(3)}% 0 ${((5 - j) / 6 * 100).toFixed(3)}% 0)`;
  s.style.opacity = 0;
  wm.insertBefore(s, band.nextSibling); slices.push(s);
}

/* ---------------- layout / scaling ---------------- */
function layout() {
  const vw = innerWidth, vh = innerHeight, ar = vw / vh;
  const tier = ar < 1.05 ? 'P' : (vh < 560 ? 'S' : 'L');
  root.classList.remove('tL', 'tS', 'tP'); root.classList.add('t' + tier);
  let s, fx, fy, k, colR = 0;
  if (tier === 'L') {
    s = vw / 1440; fx = 0; fy = ar > 1.6 ? 0 : vh - 900 * s; k = Math.min(vw / 1440, vh / 900);
  } else if (tier === 'S') {
    s = vh / 900; fx = .64 * vw - 700 * s; fy = 0; k = s;
    const colw = clamp(fx + 300 * s - 32, 190, 330);
    root.style.setProperty('--colw', colw + 'px'); colR = 16 + colw;
  } else {
    k = Math.min(1, vw / 900); root.style.setProperty('--k', k + 'px');
    const cardH = card.offsetHeight, hintH = hint.offsetHeight;
    root.style.setProperty('--cardH', cardH + 'px');
    const sb = 64 + cardH + 10 + hintH + 12;
    s = Math.min(vw / 420, (vh - sb) / 780, vw / 900 * 1.9); fx = vw / 2 - 705 * s; fy = vh - 900 * s;
  }
  Object.assign(L, { s, fx, fy, k, tier });
  root.style.setProperty('--s', s); root.style.setProperty('--fx', fx + 'px'); root.style.setProperty('--fy', fy + 'px'); root.style.setProperty('--k', k + 'px');
  const st = root.style;
  if (tier !== 'L') {
    const wl = (colR - fx) / s + 20 / s, wr = (vw - fx) / s - 20 / s, avail = wr - wl;
    const font = 292 * Math.min(1, avail / 1280), inkW = 1280 * font / 292;
    st.setProperty('--wmf', font + 'px'); st.setProperty('--wml', (wl + (avail - inkW) / 2 - .04 * font) + 'px'); st.setProperty('--wmt', (144 - .107 * font) + 'px');
    st.setProperty('--clx', (-fx / s) + 'px'); st.setProperty('--crx', ((vw - fx) / s - 1440) + 'px');
    st.setProperty('--tagx', (tier === 'S' ? Math.max(0, (colR - fx) / s + 16 / s - 190) : 0) + 'px');
  } else ['--wmf', '--wml', '--wmt', '--clx', '--crx', '--tagx'].forEach(p => st.removeProperty(p));
  root.classList.toggle('hide-tags', (tier === 'P' && vw < 640) || (tier === 'S' && vw < 700));
  const hs = $('span', hint);
  if (hs) hs.textContent = (TOUCH || tier === 'P') ? 'Drag to unmask / tap a piece to view' : 'Hover to unmask / click a tag to explore';
  if (isSmall()) { tx = ty = cx = cy = 0; PX.forEach(([el]) => { el.style.translate = ''; }); }
  snapTags();
  sizeGL();
}
function snapTags() {
  const t1 = $('#tag1'), t2 = $('#tag2'), b1 = $('#brk1'), b2 = $('#brk2'), ps = $$('.lead path');
  if (!t1 || !t2 || !b1 || !b2) return;
  const r1 = t1.offsetLeft + t1.offsetWidth, r2 = t2.offsetLeft + t2.offsetWidth;
  b1.style.left = (r1 - 3) + 'px'; b2.style.left = (r2 - 3) + 'px';
  if (ps[0]) ps[0].setAttribute('d', `M${r1 + 4} 412 H447 L622 252`);
  if (ps[1]) ps[1].setAttribute('d', `M${r2 + 4} 466 H452 L638 320`);
}

/* ---------------- WebGL unmask ---------------- */
const TW = 360, TH = 239;
const trail = document.createElement('canvas'); trail.width = TW; trail.height = TH;
const tc = trail.getContext('2d'); tc.fillStyle = '#000'; tc.fillRect(0, 0, TW, TH);
let gl = null, glOk = false, U = {}, energy = 0;
const imgB = new Image(); imgB.decoding = 'async';

function sizeGL() {
  if (!glOk) return;
  const small = isSmall();
  const dpr = Math.min(small ? 1.25 : 2, devicePixelRatio || 1);
  const cap = small ? 1024 : 2048;
  const w = Math.round(Math.min(cap, 1440 * L.s * dpr)), h = Math.round(w * 956 / 1440);
  if (glc.width !== w || glc.height !== h) { glc.width = w; glc.height = h; gl.viewport(0, 0, w, h); draw(performance.now()); }
}
function initGL() {
  try {
    gl = glc.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    if (!gl) return false;
    const vs = 'attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
    const fs = `precision mediump float;
uniform sampler2D A,B,T;uniform float t;uniform vec2 px;varying vec2 uv;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float tr(vec2 u){return texture2D(T,u).r;}
void main(){
  vec4 a=texture2D(A,uv),b=texture2D(B,uv);
  if(max(a.a,b.a)<0.005){gl_FragColor=vec4(0.);return;}
  float nz=vn(uv*vec2(14.,9.3)+t*vec2(.35,-.2))*.55+vn(uv*vec2(34.,22.)-t*.5)*.45;
  float tv=tr(uv)+(nz-.5)*.16;
  float m=smoothstep(.40,.47,tv);
  vec3 rgb=mix(a.rgb,b.rgb,m);float al=mix(a.a,b.a,m);
  float gx=tr(uv+vec2(px.x,0.))-tr(uv-vec2(px.x,0.));
  float gy=tr(uv+vec2(0.,px.y))-tr(uv-vec2(0.,px.y));
  float edge=smoothstep(.012,.07,length(vec2(gx,gy)));
  float glow=edge*(1.-smoothstep(0.,.2,abs(tv-.43)));
  float line=edge*smoothstep(.405,.43,tv)*(1.-smoothstep(.43,.455,tv));
  vec3 red=vec3(.878,.192,.247);
  rgb=mix(rgb,red,glow*.78);
  rgb=mix(rgb,vec3(1.,.86,.87),line*.9);
  rgb+=red*glow*glow*.25;
  gl_FragColor=vec4(rgb*al,al);
}`;
    const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o); return o; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw 'link';
    gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    const tex = (unit, src) => {
      const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); return t;
    };
    tex(0, mimg); tex(1, imgB); U.trail = tex(2, trail);
    ['A', 'B', 'T', 't', 'px'].forEach(n => U[n] = gl.getUniformLocation(pr, n));
    gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1); gl.uniform1i(U.T, 2); gl.uniform2f(U.px, 1.6 / TW, 1.6 / TH);
    if (gl.getError() !== gl.NO_ERROR) return false;
    glOk = true; sizeGL(); draw(performance.now());
    model.classList.add('gl');
    return true;
  } catch (e) { console.warn('WebGL unmask disabled:', e); glOk = false; return false; }
}
const t0 = performance.now();
function draw(now) {
  if (!glOk) return;
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, U.trail);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, trail);
  gl.uniform1f(U.t, (now - t0) / 1000);
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
let lastT = null;
const brush = document.createElement('canvas'); brush.width = brush.height = 64;
{
  const bc = brush.getContext('2d'), bg = bc.createRadialGradient(32, 32, 0, 32, 32, 32);
  bg.addColorStop(0, 'rgba(255,255,255,.9)'); bg.addColorStop(.6, 'rgba(255,255,255,.55)'); bg.addColorStop(1, 'rgba(255,255,255,0)');
  bc.fillStyle = bg; bc.fillRect(0, 0, 64, 64);
}
function toFrame(e) { return { x: (e.clientX - L.fx) / L.s, y: (e.clientY - L.fy) / L.s }; }
function blob(x, y, r) {
  tc.globalCompositeOperation = 'lighter';
  tc.drawImage(brush, x - r, y - r, r * 2, r * 2);
}
function stamp(e) {
  if (RM || !glOk) return;
  const p = toFrame(e), x = p.x / 1440 * TW, y = (p.y + 28) / 956 * TH;
  if (lastT) {
    const dx = x - lastT.x, dy = y - lastT.y, d = Math.hypot(dx, dy);
    if (d > 70) blob(x, y, 24);
    else {
      const r = 24 + 10 * Math.min(1, d / 18), n = Math.max(1, Math.ceil(d / (r * (isSmall() ? .4 : .25))));
      for (let i = 1; i <= n; i++) blob(lastT.x + dx * i / n, lastT.y + dy * i / n, r);
    }
  } else blob(x, y, 24);
  lastT = { x, y }; energy = 1; kick();
}

/* ---------------- parallax ---------------- */
const PX = [
  [$('#chevL'), 24, 0], [$('#chevTR'), 24, 0], [$('#tags'), 20, 0], [$('#deco'), 18, 0], [wm, 14, 0],
  [$('.g1'), 9, 0], [$('.g2'), 9, 0], [tex, 8, 1], [card, 7, 1], [hint, 7, 1]
];
let tx = 0, ty = 0, cx = 0, cy = 0;
function applyPar() {
  for (const [el, d, vp] of PX) { const m = vp ? d * L.k : d; el.style.translate = `${(-cx * m).toFixed(2)}px ${(-cy * m * .7).toFixed(2)}px`; }
}

/* ---------------- shared rAF loop ---------------- */
let raf = 0, lastF = 0;
function kick() { if (!raf && mode === 'hero') { lastF = performance.now(); raf = requestAnimationFrame(tick); } }
function tick(now) {
  raf = 0; const dt = Math.min(64, now - lastF); lastF = now; let more = false;
  if (energy > .004) {
    tc.globalCompositeOperation = 'source-over';
    tc.fillStyle = `rgba(0,0,0,${1 - Math.pow(.05, dt / 850)})`; tc.fillRect(0, 0, TW, TH);
    energy *= Math.pow(.05, dt / 900);
    if (energy <= .004) { tc.fillStyle = '#000'; tc.fillRect(0, 0, TW, TH); energy = 0; }
    draw(now); more = more || energy > 0;
  }
  if (!RM && !isSmall()) {
    const a = 1 - Math.exp(-dt / 220);
    cx += (tx - cx) * a; cy += (ty - cy) * a;
    if (Math.abs(tx - cx) > .0005 || Math.abs(ty - cy) > .0005) more = true; else { cx = tx; cy = ty; }
    applyPar();
  }
  if (more && mode === 'hero') raf = requestAnimationFrame(tick);
}

/* ---------------- kit pieces ---------------- */
const inEl = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
const PIECES = [
  { name: 'RAIN VISOR', specs: ['Smoked anti-fog lens', 'Wraps under the hood', 'Beads and sheds rain'], hit: (x, y) => x >= 605 && x <= 825 && y >= 175 && y < 258 },
  { name: 'FILTER MASK', specs: ['Washable mesh shell', 'Swap-in filter insert', 'Magnetic quick release'], hit: (x, y) => x >= 625 && x <= 805 && y >= 258 && y <= 360 },
  { name: 'STORM HOOD', specs: ['Three-point adjust', 'Wired brim holds shape', 'Glove-friendly cord locks'], hit: (x, y) => inEl(x, y, 718, 225, 130, 175) },
  { name: 'DRY SLING', specs: ['Welded roll-top body', 'Four litre volume', 'One-hand buckle release'], hit: (x, y) => (x >= 615 && x <= 885 && y >= 475 && y <= 750) || (x >= 565 && x <= 665 && y >= 375 && y <= 515) },
  { name: 'TAPED SHELL', specs: ['Three-layer membrane', 'Fully taped seams', 'Pit zips for airflow'], hit: (x, y) => y > 355 && x >= 420 && x <= 1020 && inEl(x, y, 720, 820, 320, 480) }
];
function pieceAt(e) { const p = toFrame(e); return PIECES.find(pc => pc.hit(p.x, p.y)); }
function showTip(pc, e) {
  $('b', tip).textContent = pc.name; tip.classList.add('on');
  const r = tip.getBoundingClientRect(); let x = e.clientX + 18, y = e.clientY + 16;
  if (x + r.width > innerWidth - 8) x = e.clientX - 18 - r.width;
  if (y + r.height > innerHeight - 8) y = e.clientY - 16 - r.height;
  tip.style.transform = `translate(${x}px,${y}px)`;
}
function hideTip() { tip.classList.remove('on'); stage.classList.remove('pt'); }
function openSpec(pc, e) {
  $('#specT span').textContent = pc.name;
  $('ul', spec).innerHTML = pc.specs.map(s => `<li>${s}</li>`).join('');
  spec.hidden = false; spec.classList.remove('on');
  const w = 260, h = spec.offsetHeight; let x, y;
  if (innerWidth < 640) { x = (innerWidth - w) / 2; y = innerHeight - h - 16; }
  else { x = clamp(e.clientX + 20, 8, innerWidth - w - 8); y = clamp(e.clientY - h / 2, 8, innerHeight - h - 8); }
  spec.style.left = x + 'px'; spec.style.top = y + 'px';
  requestAnimationFrame(() => spec.classList.add('on'));
}
function closeSpec() { spec.classList.remove('on'); setTimeout(() => { if (!spec.classList.contains('on')) spec.hidden = true; }, RM ? 0 : 300); }
$('.x', spec).addEventListener('click', closeSpec);

/* ---------------- hero pointer input ---------------- */
let pressed = false, sw = null;
const isUI = t => t.closest('a,button,.card,.hint,.nav,.tag');
stage.addEventListener('pointerdown', e => {
  pressed = true; lastT = null;
  sw = { x: e.clientX, y: e.clientY, t: performance.now() };
  if (e.pointerType !== 'mouse' && !isUI(e.target)) { stamp(e); setTarget(e); }
});
stage.addEventListener('pointermove', e => {
  if (mode !== 'hero') return;
  if (e.pointerType === 'mouse' || pressed) { if (!isUI(e.target)) stamp(e); setTarget(e); }
  if (e.pointerType === 'mouse') {
    const pc = isUI(e.target) ? null : pieceAt(e);
    if (pc) { showTip(pc, e); stage.classList.add('pt'); } else hideTip();
  }
});
function setTarget(e) {
  if (isSmall()) return;
  tx = clamp(e.clientX / innerWidth * 2 - 1, -1, 1); ty = clamp(e.clientY / innerHeight * 2 - 1, -1, 1); kick();
}
function release(e) {
  pressed = false; lastT = null;
  if (e.pointerType !== 'mouse') { tx = ty = 0; kick(); }
  if (sw && e.type === 'pointerup' && e.pointerType !== 'mouse') {
    const dx = e.clientX - sw.x, dy = e.clientY - sw.y, dt = performance.now() - sw.t;
    if (dy < -80 && Math.abs(dy) > 2 * Math.abs(dx) && dt < 600) toCase(0);
  }
  sw = null;
}
stage.addEventListener('pointerup', release);
stage.addEventListener('pointercancel', release);
stage.addEventListener('pointerleave', () => { tx = ty = 0; lastT = null; hideTip(); kick(); });
stage.addEventListener('click', e => {
  if (isUI(e.target)) return;
  const pc = pieceAt(e);
  if (pc) { hideTip(); openSpec(pc, e); } else if (!spec.hidden) closeSpec();
});
$$('.nav a[data-go], .tag[data-go]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); toCase(+a.dataset.go); }));
hint.addEventListener('click', () => toCase(0));

/* ---------------- intro ---------------- */
const ld = $('#ld'), wipe = $('#wipe');
function strips(host, n = 10) {
  for (let i = 0; i < n; i++) { const s = document.createElement('div'); s.className = 'st'; s.style.top = (i * 10) + '%'; s.style.height = 'calc(10% + 1px)'; host.prepend(s); }
  return $$('.st', host);
}
const ldStrips = strips(ld), wpStrips = strips(wipe);
const ldLetters = $$('.word span', ld), ldBar = $('.bar', ld);
const EZ = 'cubic-bezier(.16,.84,.24,1)';
let revealed = false;

function loaderIn() {
  const g = document.createElement('span'); g.className = 'ghost'; g.textContent = 'Y'; ldLetters[0].appendChild(g);
  ldLetters.forEach((l, i) => l.animate([{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: .2, offset: .5 }, { opacity: 1 }], { duration: 200, delay: 40 + i * 70, easing: 'steps(4)', fill: 'both' }));
  ldLetters[0].animate([{ transform: 'translate(-6px,-4px)' }, { transform: 'translate(-6px,-4px)' }], { duration: 120, delay: 300 });
  return ldBar.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(.8)' }], { duration: 420, easing: 'cubic-bezier(.3,.6,.3,1)', fill: 'forwards' });
}
function settleHUD(base) {
  const list = [$('.logo'), $('.nav'), $('#deco'), $('.g1'), $('.g2'), $('#tag1'), $('#tag2'), $('.brks'), $('.lead'), card, hint];
  list.forEach((el, i) => {
    const nav = el.classList.contains('nav'), big = el === card || el === hint;
    const kf = nav ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: `translateY(${big ? 14 : 8}px)` }, { opacity: 1, transform: 'none' }];
    el.animate(kf, { duration: 900, delay: base + i * 55, easing: EZ, fill: 'both' });
  });
}
function heroReveal(T0 = 0) {
  // wordmark slices
  band.style.opacity = 0;
  slices.forEach((s, j) => {
    const off = (40 + Math.random() * 90) * (j % 2 ? 1 : -1);
    s.style.opacity = '';
    s.animate([{ transform: `translateX(${off}px)`, opacity: 0 }, { transform: `translateX(${-off * .25}px)`, opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }],
      { duration: 360, delay: T0 + 60, easing: 'steps(5)', fill: 'both' });
  });
  setTimeout(() => { band.style.opacity = ''; }, T0 + 440);
  setTimeout(() => slices.forEach(s => { s.getAnimations().forEach(a => a.cancel()); s.style.opacity = 0; }), T0 + 520);
  const mkf = isSmall() ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, filter: 'brightness(1.9) contrast(.6)' }, { opacity: 1, filter: 'none' }];
  model.animate(mkf, { duration: 420, delay: T0 + 120, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' });
  $('#chevL').animate([{ transform: 'translateX(-420px)' }, { transform: 'none' }], { duration: 520, delay: T0 + 180, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' });
  $('#chevTR').animate([{ transform: 'translateX(420px)' }, { transform: 'none' }], { duration: 520, delay: T0 + 240, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' });
  settleHUD(T0 + 360);
}
function finish() { root.classList.add('done'); ld.remove(); revealed = true; }
async function boot() {
  layout();
  const bar = RM ? null : loaderIn();
  const load = img => img.complete && img.naturalWidth ? Promise.resolve() : new Promise(r => { img.onload = img.onerror = r; });
  imgB.src = 'assets/model-b.webp?v=6';
  const fail = setTimeout(() => { if (!revealed) finish(); }, 5000);
  await Promise.all([load(mimg), load(imgB), document.fonts.ready.catch(() => { }), wait(420)]);
  layout();
  if (!RM) initGL(); // WebGL needs http(s) — under file:// textures are tainted and the masked <img> stays.
  if (RM) { clearTimeout(fail); finish(); return; }
  if (revealed) return;
  bar && bar.cancel();
  await ldBar.animate([{ transform: 'scaleX(.8)' }, { transform: 'scaleX(1)' }], { duration: 90, fill: 'forwards' }).finished;
  clearTimeout(fail);
  $('.word', ld).animate([{ opacity: 1 }, { opacity: 0 }], { duration: 70, fill: 'forwards' });
  ldBar.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 60, fill: 'forwards' });
  ldStrips.forEach((s, i) => s.animate([{ transform: 'none' }, { transform: `translateX(${i % 2 ? 104 : -104}%)` }],
    { duration: 260, delay: Math.random() * 170, easing: 'cubic-bezier(.7,0,.3,1)', fill: 'forwards' }));
  heroReveal(0);
  setTimeout(() => { root.classList.add('done'); ld.remove(); revealed = true; }, 700);
}

/* ---------------- page wipe (reuses the slice glitch) ---------------- */
function wipeIn() {
  if (RM) return Promise.resolve();
  const anims = wpStrips.map((s, i) => s.animate([{ transform: `translateX(${i % 2 ? 104 : -104}%)` }, { transform: 'none' }],
    { duration: 260, delay: Math.random() * 120, easing: 'cubic-bezier(.7,0,.3,1)', fill: 'forwards' }));
  return Promise.all(anims.map(a => a.finished));
}
function wipeOut() {
  if (RM) return;
  wpStrips.forEach((s, i) => {
    s.getAnimations().forEach(a => a.cancel());
    s.animate([{ transform: 'none' }, { transform: `translateX(${i % 2 ? -104 : 104}%)` }], { duration: 260, delay: Math.random() * 170, easing: 'cubic-bezier(.7,0,.3,1)', fill: 'backwards' });
  });
}

/* =================================================================
   LAPTOP SECTION
   ================================================================= */
const HX = (u, w = 2048) => 'https://images.higgs.ai/?default=1&output=webp&url=' + encodeURIComponent(u) + '&w=' + w + '&q=85';
const CF = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/';
const lap = $('#lap'), lf = $('.lframe'), screen = $('.screen'), flash = $('.flash');
const panes = $$('.pane'), ticket = $('.ticket'), desc = $('.desc');
const caseplate = $('#caseplate');
const isMob = () => innerWidth <= 820;

const CASES = [
  { title: 'About me', rows: ['Evangel Yoshiya G. Aranas', 'Developer · Learner', '2026'], k: '// about me', p: '— a developer learning in public: full-stack, AI, networking and security, one build at a time.' },
  { title: 'Certifications', rows: [D.certifications.length + ' credentials', 'IBM · Google · Cisco · Coursera', '2026'], k: '// certifications', p: '— every credential I’ve earned so far, filed by issuer with a link to verify each one.' },
  { title: 'Skills', rows: ['Toolkit', 'Web · Cloud · AI · Security', '2026'], k: '// skills', p: '— the tools I’ve built with in projects and practised through coursework.' },
  { title: 'Project shelf', rows: ['Yoshi-dev-mode', D.projects.length + ' repositories', '2026'], k: '// project shelf', p: '— my work told as a shelf of tapes: pull one out and its story plays.' }
];
let ci = 0;

function setN() {
  const W = innerWidth, H = innerHeight;
  root.style.setProperty('--n', (W > 820 ? Math.min(W / 1440, H / 900) : W / 430) + 'px');
}
function poseCase() {
  const W = innerWidth, H = innerHeight; let s, x, y;
  if (W > 820) {
    const cover = Math.max(W / 1440, H / 810), u = Math.min(W / 1440, H / 900), top = 66 * u, fit = (H - top - 28 * u) / (762 - 79);
    if (fit >= cover) { s = cover; y = Math.min(0, Math.max(H - 810 * s, top - 79 * s)); } else { s = fit; y = top - 79 * fit; }
    x = (W - 1440 * s) / 2;
  } else {
    const th = ticket.offsetHeight;
    root.style.setProperty('--th', th + 'px');
    return { s: 1, x: 0, y: 0 };
  }
  return { s, x, y };
}
function place(p) {
  lf.style.transform = isMob() ? 'none' : `translate(${p.x}px,${p.y}px) scale(${p.s})`;
  lf.classList.add('m-case');
  lf.classList.toggle('d-fade', !isMob()); lf.classList.toggle('m-fade', isMob());
}
function fitTitle() {
  const h = $('h2', ticket); h.style.fontSize = '';
  const max = ticket.clientWidth - parseFloat(getComputedStyle(ticket).paddingLeft) - parseFloat(getComputedStyle(ticket).paddingRight);
  if (h.scrollWidth > max) h.style.fontSize = (parseFloat(getComputedStyle(h).fontSize) * max / h.scrollWidth * .98) + 'px';
}
function fillCase(i) {
  const c = CASES[i];
  $('h2', ticket).textContent = c.title;
  $$('.rows div', ticket).forEach((d, j) => d.textContent = c.rows[j]);
  $('.k', desc).textContent = c.k; $('p', desc).textContent = c.p;
  $('.num', desc).textContent = String(i + 1).padStart(2, '0') + ' / ' + String(CASES.length).padStart(2, '0');
  $('.nav-case.prev').classList.toggle('dim', i === 0);
  $$('.tabs button').forEach(b => b.classList.toggle('on', +b.dataset.i === i));
  fitTitle();
}
const DEF = 'cubic-bezier(.2,.8,.2,1)';
const A = (el, kf, o) => el.animate(kf, Object.assign({ easing: DEF, fill: 'both' }, o, { duration: RM ? 0 : o.duration, delay: RM ? 0 : (o.delay || 0) }));
function caseIn(i, first) {
  A(ticket, [{ opacity: 0, transform: 'translateY(-60px) rotate(-6deg)' }, { opacity: 1, transform: 'translateY(6px) rotate(1.2deg)', offset: .7 }, { opacity: 1, transform: 'none' }], { duration: 800, delay: first ? 150 : 0 });
  [...desc.children].forEach((c, k) => A(c, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: (first ? 250 : 80) + k * 70 }));
}
function caseOut() {
  const a = [A(ticket, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-40px) rotate(4deg)' }], { duration: 380, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' })];
  [...desc.children].forEach((c, k) => a.push(A(c, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-10px)' }], { duration: 300, delay: k * 40, fill: 'forwards' })));
  return Promise.all(a.map(x => x.finished));
}
function showPane(i) { panes.forEach((p, j) => p.classList.toggle('on', j === i)); }
const flashIt = (peak, d) => A(flash, [{ opacity: 0 }, { opacity: peak }, { opacity: 0 }], { duration: d, easing: 'ease-out', fill: 'none' });

async function toCase(i = 0) {
  if (busy || mode === 'case') { if (mode === 'case' && i !== ci && !busy) swapTo(i); return; }
  busy = true; hideTip(); if (!spec.hidden) closeSpec();
  if (!caseplate.src) caseplate.src = HX(CF + 'hf_20261111_001031_4a7c3fd9-2168-4219-9736-096a17bbb0e2.png');
  // hero out
  A(wm, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-40px)' }], { duration: 380, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' });
  await wipeIn();
  wm.getAnimations().forEach(a => a.cancel());
  mode = 'case'; body.classList.add('lap'); lap.setAttribute('aria-hidden', 'false'); stage.setAttribute('aria-hidden', 'true');
  ci = i; setN(); fillCase(i); showPane(-1); screen.style.opacity = 0;
  ticket.getAnimations().forEach(a => a.cancel()); [...desc.children].forEach(c => c.getAnimations().forEach(a => a.cancel()));
  const tgt = poseCase();
  lap.style.setProperty('--ls', tgt.s);
  renderShelf(false);
  lf.classList.remove('glide', 'm-case');
  if (!isMob()) {
    const s0 = tgt.s * .6, ccx = tgt.x + 720 * tgt.s, ccy = tgt.y + 405 * tgt.s;
    lf.style.transform = `translate(${ccx - 720 * s0}px,${ccy - 405 * s0}px) scale(${s0})`;
  } else {
    lf.style.transform = 'none';
  }
  lf.style.filter = RM ? 'none' : 'blur(8px)';
  lf.getBoundingClientRect();
  lap.style.setProperty('--glide', '1.2s');
  if (!RM) lf.classList.add('glide');
  place(tgt); lf.style.filter = 'none';
  wipeOut();
  await wait(900);
  arriveCase(i);
}
function arriveCase(i) {
  body.classList.add('is-case');
  screen.style.opacity = 1; flashIt(.55, 600);
  showPane(i);
  if (i === 3) renderShelf(false);
  A(panes[i], [{ opacity: 0, transform: 'scale(1.06)' }, { opacity: 1, transform: 'none' }], { duration: 700, fill: 'none' });
  caseIn(i, true);
  setTimeout(() => { busy = false; lf.classList.remove('glide'); }, RM ? 0 : 700);
}
async function swapTo(n) {
  if (busy || n === ci) return; busy = true;
  const old = panes[ci];
  await Promise.all([caseOut(), A(old, [{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: 'forwards' }).finished]);
  old.getAnimations().forEach(a => a.cancel());
  ci = n; fillCase(n); showPane(n);
  if (n === 3) renderShelf(false);
  flashIt(.35, 420);
  A(panes[n], [{ opacity: 0, transform: 'scale(1.04)' }, { opacity: 1, transform: 'none' }], { duration: 500, fill: 'none' });
  caseIn(n, false);
  setTimeout(() => busy = false, RM ? 0 : 520);
}
const nextCase = () => swapTo((ci + 1) % CASES.length);
const prevCase = () => ci === 0 ? toHero() : swapTo(ci - 1);

async function toHero() {
  if (busy || mode !== 'case') return; busy = true;
  caseOut();
  A(screen, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' });
  await wipeIn();
  screen.getAnimations().forEach(a => a.cancel()); screen.style.opacity = 0;
  body.classList.remove('lap', 'is-case'); lap.setAttribute('aria-hidden', 'true'); stage.removeAttribute('aria-hidden');
  showPane(-1); mode = 'hero'; layout();
  wipeOut();
  if (!RM) {
    A(wm, [{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 250, fill: 'none' });
    const mkf = isSmall() ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, filter: 'brightness(1.9) contrast(.6)' }, { opacity: 1, filter: 'none' }];
    A(model, mkf, { duration: 520, delay: 120, fill: 'none' });
    A($('#chevL'), [{ transform: 'translateX(-420px)' }, { transform: 'none' }], { duration: 520, delay: 180, fill: 'none' });
    A($('#chevTR'), [{ transform: 'translateX(420px)' }, { transform: 'none' }], { duration: 520, delay: 240, fill: 'none' });
    settleHUD(360);
  }
  setTimeout(() => busy = false, RM ? 0 : 1000);
}

/* lap UI wiring */
$$('[data-act="hero"]').forEach(b => b.addEventListener('click', toHero));
$('[data-act="work"]').addEventListener('click', () => swapTo(3));
$('.nav-case.next').addEventListener('click', nextCase);
$('.nav-case.prev').addEventListener('click', prevCase);
$$('.tabs').forEach(t => {
  t.innerHTML = ['About', 'Certs', 'Skills', 'Work'].map((n, i) => `<button type="button" data-i="${i}">${n}</button>`).join('');
  t.addEventListener('click', e => { const b = e.target.closest('button'); if (b) swapTo(+b.dataset.i); });
});

/* ---------- pane content ---------- */
$('.learn').innerHTML = D.learning.map(([t, d]) => `<li><b>${t}</b>${d}</li>`).join('');
// certifications
(function certs() {
  const list = $('#clist'), chips = $('#cchips');
  const issuers = ['All', ...new Set(D.certifications.map(c => c[1]))];
  const count = n => n === 'All' ? D.certifications.length : D.certifications.filter(c => c[1] === n).length;
  chips.innerHTML = issuers.map((n, i) => `<button type="button" class="${i ? '' : 'on'}" data-n="${n}">${n.replace(' Networking Academy', '')} ${count(n)}</button>`).join('');
  const render = f => {
    const arr = D.certifications.filter(c => f === 'All' || c[1] === f);
    list.innerHTML = arr.map((c, i) => `<li><a href="${c[3]}" target="_blank" rel="noopener"><span class="n">${String(i + 1).padStart(2, '0')}</span><span class="t">${c[0]}</span><span class="m">${c[1].replace(' Networking Academy', '')}${c[2] ? ' · ' + c[2] : ''} ↗</span></a></li>`).join('');
    list.scrollTop = 0; $('#ccount').textContent = arr.length;
  };
  chips.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('button', chips).forEach(x => x.classList.toggle('on', x === b)); render(b.dataset.n); });
  render('All');
})();
// skills
const skillIcon = k => D.skillIcons[k] ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${D.skillIcons[k]}</svg>` : '';
$('#skills').innerHTML = D.skills.map((s, i) => `<section class="scard"><header><span class="stitle">${skillIcon(s.icon)}<h3>${s.name}</h3></span><span>${s.jp}</span></header><ul>${s.items.map(x => `<li>${skillIcon(x)}<span>${x}</span></li>`).join('')}</ul><footer><span>Tape ${String(i + 1).padStart(2, '0')}</span><span>${s.items.length} items</span></footer></section>`).join('');
// project shelf
const MOTIF = {
  bag: '<path d="M6 9h12l-1 11H7z"/><path d="M9 9V7a3 3 0 0 1 6 0v2"/>',
  ledger: '<rect x="5" y="4" width="14" height="16" rx="1"/><path d="M8 8h8M8 11h8M8 14h5M8 17h3"/>',
  cross: '<path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z"/>',
  wave: '<path d="M2 12h3l2-6 3 12 3-9 2 5 2-2h5"/>',
  note: '<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="16" r="2"/>',
  bars: '<path d="M4 20h16M7 17v-5M11 17V7M15 17v-8M19 17v-3"/>',
  shield: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
  portal: '<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="5" rx="1"/><rect x="13" y="10" width="8" height="11" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/>'
};
const svgM = m => `<svg viewBox="0 0 24 24">${MOTIF[m]}</svg>`;
let sFilter = 'all', sSel = 0;
const shelfList = () => D.projects.map((p, i) => ({ ...p, i })).filter(p => sFilter === 'all' || p.group === sFilter);
$('#sfilter').innerHTML = [['all', 'All すべて'], ['web', 'Web ウェブ'], ['security', 'Security セキュリティ']].map(([k, n], i) => `<button type="button" data-f="${k}" class="${i ? '' : 'on'}">${n}</button>`).join('');
$('#sfilter').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; sFilter = b.dataset.f; sSel = 0; $$('#sfilter button').forEach(x => x.classList.toggle('on', x === b)); renderShelf(true); });
function renderShelf(pop) {
  const list = shelfList(), n = list.length, track = $('#strack');
  sSel = ((sSel % n) + n) % n;
  const SIDE = Math.min(6, Math.max(3, n * 2 - 1));
  let html = '';
  for (let o = -SIDE; o <= SIDE; o++) {
    const p = list[((sSel + o) % n + n) % n];
    const st = `--bg:${p.bg};--fg:${p.fg}`;
    if (o === 0) {
      html += `<div class="cover" style="${st}" data-o="0"><span class="play">▶</span><div class="ct">A Yoshiya project</div><h4>${p.title}</h4><div class="art">${p.image ? `<img src="${p.image}" alt="">` : svgM(p.motif)}</div><div class="cb"><span>${p.tech.slice(0, 2).join(' · ')}<br>${p.tech.slice(2).join(' · ')}</span><b>VHS</b></div></div>`;
    } else {
      html += `<button type="button" class="spine" style="${st}" data-o="${o}" aria-label="${p.title}"><span class="dot">${svgM(p.motif)}</span><span class="vt">${p.title}</span><span class="vb">YOSHIYA<b>VHS</b></span></button>`;
    }
  }
  track.innerHTML = html;
  // center the cover
  const cov = $('.cover', track);
  track.style.transform = `translate(${-(cov.offsetLeft + cov.offsetWidth / 2)}px,-50%)`;
  const p = list[sSel];
  const links = `${p.demo ? `<a href="${p.demo}" target="_blank" rel="noopener">Live demo ↗</a>` : ''}<a href="https://github.com/Yoshi-dev-mode/${p.repo}" target="_blank" rel="noopener">View repository ↗</a>`;
  $('#sinfo').innerHTML = `<h3>${p.title}</h3><span class="cat">${p.category} / No. ${String(p.i + 1).padStart(2, '0')}</span><p>${p.desc}</p><div class="slinks">${links}</div>`;
  if (pop && !RM) cov.animate([{ transform: 'translateY(10px) scale(.96)', opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: DEF });
}
$('#strack').addEventListener('click', e => {
  const sp = e.target.closest('.spine'); if (sp) { sSel += +sp.dataset.o; renderShelf(true); return; }
  if (e.target.closest('.cover')) { const p = shelfList()[sSel]; open(`https://github.com/Yoshi-dev-mode/${p.repo}`, '_blank', 'noopener'); }
});
$$('.sarr').forEach(b => b.addEventListener('click', () => { sSel += +b.dataset.d; renderShelf(true); }));

/* ---------------- global input: wheel / keys / swipe ---------------- */
let wheelLock = 0;
function canScroll(t, dy) {
  for (let el = t; el && el !== document.body; el = el.parentElement) {
    if (el.classList && el.classList.contains('scroll') && el.scrollHeight > el.clientHeight + 1) {
      if (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
    }
  }
  return false;
}
addEventListener('wheel', e => {
  if (mode === 'case' && canScroll(e.target, e.deltaY)) return;
  e.preventDefault();
  if (Math.abs(e.deltaY) < 18 || busy || performance.now() < wheelLock) return;
  wheelLock = performance.now() + 900;
  if (mode === 'hero') { if (e.deltaY > 0) toCase(0); }
  else e.deltaY > 0 ? nextCase() : prevCase();
}, { passive: false });
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!spec.hidden) closeSpec(); return; }
  const tag = e.target.tagName;
  if ((tag === 'BUTTON' || tag === 'A' || tag === 'INPUT') && (e.key === ' ' || e.key === 'Enter')) return;
  const nextK = ['ArrowDown', 'PageDown', ' '], prevK = ['ArrowUp', 'PageUp'];
  if (mode === 'hero') { if (nextK.includes(e.key)) { e.preventDefault(); toCase(0); } return; }
  if (busy) return;
  if (nextK.includes(e.key) || e.key === 'ArrowRight') { e.preventDefault(); nextCase(); }
  else if (prevK.includes(e.key) || e.key === 'ArrowLeft') { e.preventDefault(); prevCase(); }
});
let ts = null;
lap.addEventListener('touchstart', e => { const t = e.touches[0]; ts = { x: t.clientX, y: t.clientY, el: e.target }; }, { passive: true });
lap.addEventListener('touchend', e => {
  if (!ts || busy) return; const t = e.changedTouches[0], dx = t.clientX - ts.x, dy = t.clientY - ts.y;
  const inScroll = ts.el.closest && ts.el.closest('.scroll, .svp');
  if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 40 && !inScroll) dy < 0 ? nextCase() : prevCase();
  else if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) && !(ts.el.closest && ts.el.closest('.svp'))) dx < 0 ? nextCase() : prevCase();
  ts = null;
}, { passive: true });

/* ---------------- resize ---------------- */
let rzT = 0;
addEventListener('resize', () => {
  layout(); setN();
  if (mode === 'case') {
    lf.classList.remove('glide'); const p = poseCase(); lap.style.setProperty('--ls', p.s); place(p); fitTitle();
    clearTimeout(rzT); rzT = setTimeout(() => renderShelf(false), 120);
  }
});

setN(); renderShelf(false); boot();
})();
