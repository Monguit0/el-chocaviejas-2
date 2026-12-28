'use strict';
/* ============================================================
   CHOCA VIEJAS 2 — motor arcade super-scaler, 640x360 nativo
   ============================================================ */
const W = 640, H = 360, DT = 1 / 60, TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const rint = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const sgn = v => v < 0 ? -1 : 1;
const mod = (a, n) => ((a % n) + n) % n;
const approach = (v, t, s) => v < t ? Math.min(t, v + s) : Math.max(t, v - s);
const ease = {
  out: t => 1 - Math.pow(1 - t, 3), in: t => t * t * t,
  back: t => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  io: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
};
function RNG(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const mkc = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };

const store = {
  get(k, d) { try { const v = localStorage.getItem('cv2_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('cv2_' + k, JSON.stringify(v)); } catch { } }
};
const OPT = Object.assign({ crt: 1, shake: 1, flash: 1, music: 8, sfx: 9, diff: 1, split: 0, q: 0, vib: 1 }, (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches ? { shake: 0, flash: 0 } : {}; } catch { return {}; } })(), store.get('opt', {}));
const QL = { v: 0, t: 0, n: 0, bad: 0 };
const saveOpt = () => store.set('opt', OPT);

/* ---------- ASSETS ---------- */
const IMG = {}, META = ASSETS.meta;
function loadImages(onp) {
  const ks = Object.keys(ASSETS.img); let n = 0;
  return Promise.all(ks.map(k => new Promise((ok, no) => {
    const i = new Image(); i.onload = () => { const [c, q] = mkc(i.width, i.height); q.drawImage(i, 0, 0); IMG[k] = c; n++; onp && onp(n / ks.length); ok(); }; i.onerror = () => no(new Error('img ' + k));
    i.src = 'data:image/webp;base64,' + ASSETS.img[k];
  })));
}
// SPR['pana.ride'] = {img,x,y,w,h,ax}
const SPR = {};
function buildSprites() {
  for (const s in META) { if (META[s].w && META[s].h && !Array.isArray(META[s].w)) continue; for (const f in META[s]) { const p = META[s][f]; const S1 = s.replace(/_[bc]$/, ''); if (IMG[s]) SPR[S1 + '.' + f] = { img: IMG[s], x: p[0], y: p[1], w: p[2], h: p[3], ax: p[4], key: S1 + '.' + f }; } }
}
// siluetas de un color (flash de golpe, estelas): se tiñe la hoja entera una sola vez
const silC = {}, silS = {}; let silN = 0;
function silSheet(img, col) { const id = img._id || (img._id = ++silN), k = id + col; if (silS[k]) return silS[k]; const [c, g] = mkc(img.width, img.height); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return silS[k] = c; }
function sil(sp, col) { const k = sp.key + col; return silC[k] || (silC[k] = { img: silSheet(sp.img, col), x: sp.x, y: sp.y, w: sp.w, h: sp.h, ax: sp.ax, key: k }); }

/* ---------- TEXTO ARCADE: máscara 1-bit + degradé + contorno ---------- */
const FSTY = {
  white: { g: ['#ffffff', '#ffffff', '#c9d4f2'], o: '#0b0820' },
  gold: { g: ['#fffbd0', '#ffe14a', '#ff9a1f', '#d84a10'], o: '#2a0614' },
  fire: { g: ['#fff6a8', '#ffb01f', '#ff3b14', '#a80a2c'], o: '#1c0418' },
  ice: { g: ['#ffffff', '#a8f2ff', '#29a9ff', '#1b46d8'], o: '#070b38' },
  pink: { g: ['#ffe8ff', '#ff8fe0', '#ff2d9b', '#8a1290'], o: '#200428' },
  green: { g: ['#f4ffd0', '#a6f04a', '#2fb53c', '#0d6b3c'], o: '#04200f' },
  red: { g: ['#ffd9c8', '#ff6a50', '#e01030', '#7a0430'], o: '#1c0210' },
  grey: { g: ['#b9bccf', '#8a8fae', '#676c90'], o: '#0b0820' },
  black: { g: ['#1a1030', '#1a1030'], o: null }
};
const fontC = {};
function font(name, sty) {
  const k = name + sty; if (fontC[k]) return fontC[k];
  // Se pinta la hoja completa (no letra por letra): 10 veces más barato, sin tirones al aparecer un color nuevo
  const M = ASSETS.fonts[name], im = IMG['f_' + name], S = FSTY[sty] || FSTY.white, p = M.p, big = M.h > 24, w = im.width, h = im.height, n = S.g.length, top = M.base - M.cap;
  const tint = (src, paintFn) => { const [t, q] = mkc(w, h); paintFn(q); q.globalCompositeOperation = 'destination-in'; q.drawImage(src, 0, 0); return t; };
  const [c, g] = mkc(w, h), off = big ? 2 : 1;
  if (S.o) { const o = tint(im, q => { q.fillStyle = S.o; q.fillRect(0, 0, w, h); }); for (let dy = -p; dy <= p; dy++) for (let dx = -p; dx <= p; dx++) if (dx * dx + dy * dy <= p * p + 1) g.drawImage(o, dx, dy); g.drawImage(o, off, p + off - (name === 'p8' ? 1 : 0)); }
  g.drawImage(tint(im, q => { for (let r = 0; r < M.n; r++) { const Y = r * M.rh + p; const F = (col, y, hh) => { q.fillStyle = col; q.fillRect(0, y, w, hh); };
    if (name === 'p8') { F(S.g[Math.min(1, n - 1)], Y, M.h); F(S.g[Math.max(1, n - 2)], Y + top + 5, M.h - top - 5); F(S.g[0], Y - p, top + 3 + p); }
    else { F(S.g[0], Y - p, M.h); for (let i = 0; i < n; i++) { const y = Y + top + (i * M.cap / n | 0); F(S.g[i], y, Y + M.h + p - y); if (i && M.cap > 14) { q.fillStyle = S.g[i - 1]; for (let x = 0; x < w; x += 2) q.fillRect(x, y, 1, 1); } } if (big) F('rgba(255,255,255,.55)', Y + top, 2); } } }), 0, 0);
  const G = {}; for (const ch in M.g) { const [x, y, gw, adv, l] = M.g[ch]; G[ch] = [x - p, y - p, gw + p * 2 + off, adv, l]; }
  return fontC[k] = { c, G, h: M.h + p * 2 + off, p, cap: M.cap, top, sp: name === 'p8' ? 0 : name[0] === 'k' ? 1 : 0 };
}
function textW(s, name) { const M = ASSETS.fonts[name].g, sp = name[0] === 'k' ? 1 : 0; let w = 0; for (const ch of String(s).toUpperCase()) w += (M[ch] || M[' '])[3] + sp; return w; }
// al: 0 izq, .5 centro, 1 der. y = línea superior de las mayúsculas
function text(g, s, x, y, name = 'p8', sty = 'white', al = 0, sc = 1, wob) {
  s = String(s).toUpperCase(); const F = font(name, sty); let cx = x - textW(s, name) * al * sc, i = 0;
  if (sc === 1) cx = Math.round(cx);
  for (const ch of s) {
    const q = F.G[ch] || F.G[' ']; let yy = y - (F.top + F.p) * sc; if (wob) yy += wob(i);
    if (ch !== ' ') g.drawImage(F.c, q[0], q[1], q[2], F.h, sc === 1 ? Math.round(cx + q[4] - F.p) : cx + (q[4] - F.p) * sc, sc === 1 ? Math.round(yy) : yy, q[2] * sc, F.h * sc);
    cx += (q[3] + F.sp) * sc; i++;
  }
}
function drawS(g, sp, x, y, sc = 1, flip = false, rot = 0, sy) {
  if (!sp) return; const w = sp.w * sc, h = sp.h * (sy || sc);
  if (flip || rot) { g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (flip) g.scale(-1, 1); g.drawImage(sp.img, sp.x, sp.y, sp.w, sp.h, -sp.ax * sc, -h, w, h); g.restore(); }
  else g.drawImage(sp.img, sp.x, sp.y, sp.w, sp.h, Math.round(x - sp.ax * sc), Math.round(y - h), Math.round(w), Math.round(h));
}
function drawC(g, sp, x, y, sc = 1, rot = 0, flip = false) { // centrado
  if (!sp) return; g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (flip) g.scale(-1, 1); g.drawImage(sp.img, sp.x, sp.y, sp.w, sp.h, -sp.w * sc / 2, -sp.h * sc / 2, sp.w * sc, sp.h * sc); g.restore();
}
