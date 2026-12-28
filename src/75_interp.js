/* ============================================================
   FLUIDEZ: la física va a 60 pasos fijos; el dibujo interpola entre pasos,
   así se ve igual de suave en 60, 75, 120 o 144 Hz
   ============================================================ */
const IP = { a: 1, keep: [] };
function ipSnap() { // guarda de dónde viene cada cosa, antes de cada paso
  if (!G) return; const S = e => { e.pz = e.z; e.px_ = e.x; e.py = e.y; };
  for (const r of G.rs) { S(r); r.pcy = r.cy; } if (G.cars) for (const c of G.cars) { c.pz = c.z; c.px_ = c.x; } for (const l of G.ladies) { S(l); l.prot = l.rot; } for (const s of G.shots) S(s); for (const p of G.parts) { S(p); p.prot = p.rot; }
  if (G.views) for (const v of G.views) { v.pcx = v.cx; v.pbg = v.bgx; v.pf = v.f; v.pyy = v.yy; v.ppt = v.pt; }
  if (SCR === S_Demo && S_Demo.v) { const v = S_Demo.v; v.pcx = v.cx; v.pbg = v.bgx; v.pf = v.f; v.pyy = v.yy; v.ppt = v.pt; }
}
function ipOn(a) { // mueve todo a la posición intermedia solo para dibujar
  if (!G || a >= .999) return; const K = IP.keep, P = (e, k, p) => { const c = e[k], o = e[p]; if (o === undefined || c === undefined || c === o || Math.abs(c - o) > 12) return; K.push(e, k, c); e[k] = o + (c - o) * a; };
  for (const r of G.rs) { P(r, 'z', 'pz'); P(r, 'x', 'px_'); P(r, 'y', 'py'); P(r, 'cy', 'pcy'); } if (G.cars) for (const c of G.cars) { P(c, 'z', 'pz'); P(c, 'x', 'px_'); } for (const l of G.ladies) { P(l, 'z', 'pz'); P(l, 'x', 'px_'); P(l, 'y', 'py'); P(l, 'rot', 'prot'); } for (const s of G.shots) { P(s, 'z', 'pz'); P(s, 'x', 'px_'); P(s, 'y', 'py'); } for (const p of G.parts) { P(p, 'z', 'pz'); P(p, 'x', 'px_'); P(p, 'y', 'py'); P(p, 'rot', 'prot'); }
  const V = SCR === S_Demo ? [S_Demo.v] : G.views || []; for (const v of V) if (v) { P(v, 'cx', 'pcx'); const b = v.bgx; if (v.pbg !== undefined) { K.push(v, 'bgx', b); v.bgx = lerp(v.pbg, b, a); } P(v, 'f', 'pf'); P(v, 'yy', 'pyy'); P(v, 'pt', 'ppt'); }
}
function ipOff() { const K = IP.keep; for (let i = K.length - 3; i >= 0; i -= 3) K[i][K[i + 1]] = K[i + 2]; K.length = 0; }
