/* ============================================================
   PISTAS: segmentos de 4 m, curvas, lomas, texturas y decorado
   ============================================================ */
const SEG = 4, ROAD = 6.4, WALK = 9.6, LANES = [-4.8, -1.6, 1.6, 4.8];
// o: índice en hoja, h: alto en metros, k: 'pole' | 'mid' | 'big', w: peso
const THEMES = {
  1: { bg: 'bg1', sc: 'sc1', name: 'LA BOCA DEL LOBO', sub: 'MEDIODÍA · VIEJAS EN HORA PICO', mus: 'm_barrio1', fog: '#9fe4ff', sky: '#04b6f8', road: ['#5d5a72', '#565369'], line: '#f4efe0', kerb: ['#ffd23a', '#e8e4d8'], walk: ['#cfc0a4', '#b9a98c'], gnd: ['#8fbf5a', '#7fae4d'], amb: null,
    deco: [[0, 9.5, 'big', 3], [1, 9.5, 'big', 3], [2, 5.4, 'mid', 2], [3, 8.5, 'mid', 3], [4, 7, 'big', 2], [5, 6.4, 'pole', 3], [6, 8, 'mid', 3], [7, 4.8, 'mid', 1]] },
  2: { bg: 'bg2', sc: 'sc2', name: 'LA FERIA DEL CAOS', sub: 'TARDE · CHORIPÁN Y ADRENALINA', mus: 'm_neon2', fog: '#ffb25e', sky: '#8a2f62', road: ['#6a5060', '#624a59'], line: '#ffe9b0', kerb: ['#ff5a3c', '#ffe8c0'], walk: ['#c99a6e', '#b4875f'], gnd: ['#a86a45', '#9a5f3e'], amb: 'rgba(255,110,20,.10)',
    deco: [[0, 5, 'mid', 3], [1, 5.2, 'mid', 3], [2, 5, 'mid', 3], [3, 8, 'pole', 3], [4, 8.5, 'big', 2], [5, 4.6, 'mid', 1], [6, 5, 'mid', 2], [7, 11, 'big', 3]] },
  3: { bg: 'bg3', sc: 'sc3', name: 'COSTANERA SALVAJE', sub: 'ATARDECER · SIN FRENOS', mus: 'm_barrio2', fog: '#ff7a6a', sky: '#4a1a78', road: ['#554468', '#4e3f61'], line: '#ffe0f0', kerb: ['#30d0c8', '#ffe8f0'], walk: ['#d8a08c', '#c48d7c'], gnd: ['#e0a868', '#d39b5e'], amb: 'rgba(255,40,120,.10)',
    deco: [[0, 10, 'mid', 5], [1, 7, 'mid', 3], [2, 5.8, 'mid', 2], [3, 4.6, 'mid', 1], [4, 11, 'big', 2], [5, 7, 'mid', 1], [6, 7.6, 'pole', 3], [7, 4.4, 'mid', 1]] },
  4: { bg: 'bg4', sc: 'sc4', name: 'MICROCENTRO NEÓN', sub: 'MEDIANOCHE · LLUEVE ÉXTASIS', mus: 'm_neon1', fog: '#3a1a86', sky: '#0b0a52', road: ['#312c52', '#2c284b'], line: '#c8f4ff', kerb: ['#ff38b0', '#48e8ff'], walk: ['#4c4478', '#433c6c'], gnd: ['#2a2350', '#251f48'], amb: 'rgba(30,20,120,.16)', wet: 1, night: 1,
    deco: [[0, 9, 'big', 2], [1, 19, 'big', 3], [2, 7.6, 'big', 2], [3, 14, 'big', 3], [4, 5, 'mid', 1], [5, 7.4, 'pole', 4], [6, 7.4, 'big', 2], [7, 4.8, 'mid', 1]] },
  5: { bg: 'bg5', sc: 'sc5', name: 'RUTA DEL ASADO FINAL', sub: 'TORMENTA · SOLO LEYENDAS', mus: 'm_final1', fog: '#a8405a', sky: '#141a4a', road: ['#4c4356', '#463e50'], line: '#ffd860', kerb: ['#e8e0c8', '#c84030'], walk: ['#8a7050', '#7b6446'], gnd: ['#6a7a34', '#5f6e2e'], amb: 'rgba(60,20,90,.12)', storm: 1,
    deco: [[0, 11, 'mid', 2], [1, 3.6, 'mid', 3], [2, 5, 'mid', 2], [3, 12, 'mid', 4], [4, 6.6, 'big', 1], [5, 3.6, 'mid', 3], [6, 5, 'mid', 1], [7, 7, 'big', 1]] }
};

/* --- textura de calle: 32 m de ancho x 24 m de largo --- */
const TXW = 1024, TXH = 768, PPM = 32, ROADTEX = {};
function roadTex(id) {
  if (ROADTEX[id]) return ROADTEX[id];
  const T = THEMES[id], [c, g] = mkc(TXW, TXH), R = RNG(id * 77 + 5), cx = TXW / 2, px = m => cx + m * PPM;
  const F = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
  // fondo / vereda / asfalto
  for (let y = 0; y < TXH; y += 192) F(T.gnd[(y / 192) & 1], 0, y, TXW, 192);
  for (let i = 0; i < 2600; i++) F(i & 1 ? 'rgba(255,255,220,.10)' : 'rgba(10,0,30,.12)', R() * TXW, R() * TXH, 3 + R() * 7, 2 + R() * 3);
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? px(-WALK) : px(ROAD); F(T.walk[0], x0, 0, (WALK - ROAD) * PPM, TXH);
    for (let y = 0; y < TXH; y += 24) for (let x = 0; x < (WALK - ROAD) * PPM; x += 24) { if ((x / 24 + y / 24) & 1) F(T.walk[1], x0 + x, y, 24, 24); F('rgba(0,0,20,.16)', x0 + x, y, 24, 2); F('rgba(0,0,20,.16)', x0 + x, y, 2, 24); }
    F('rgba(0,0,20,.35)', s < 0 ? px(-WALK) - 6 : px(WALK), 0, 6, TXH);
  }
  F(T.road[0], px(-ROAD), 0, ROAD * 2 * PPM, TXH); F(T.road[1], px(-ROAD), TXH / 2, ROAD * 2 * PPM, TXH / 2);
  for (let i = 0; i < 5200; i++) F(R() < .5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,20,.13)', px(-ROAD) + R() * ROAD * 2 * PPM, R() * TXH, 2 + R() * 4, 2);
  // huellas, parches, grietas, tapas
  for (const l of LANES) for (const o of [-.7, .7]) for (let y = 0; y < TXH; y += 8) F('rgba(8,2,24,.14)', px(l + o) - 7 + Math.sin(y * .02 + l) * 4, y, 15, 8);
  for (let i = 0; i < 7; i++) { const x = px(-ROAD + .5 + R() * (ROAD * 2 - 3)), y = R() * (TXH - 120), w = 40 + R() * 70, h = 50 + R() * 70; F('rgba(10,4,28,.22)', x, y, w, h); F('rgba(255,255,255,.07)', x, y, w, 2); }
  for (let i = 0; i < 9; i++) { let x = px(-ROAD + R() * ROAD * 2), y = R() * TXH; for (let k = 0; k < 26; k++) { F('rgba(6,0,18,.45)', x, y, 3, 5); x += (R() - .5) * 12; y += 5; } }
  for (let i = 0; i < 3; i++) { const x = px(LANES[i] + 1), y = 90 + i * 240; g.fillStyle = '#2a2638'; g.beginPath(); g.arc(x, y, 15, 0, TAU); g.fill(); g.fillStyle = '#7a7690'; g.beginPath(); g.arc(x, y - 1, 12, 0, TAU); g.fill(); for (let k = -8; k < 9; k += 5) F('#3c384e', x - 9, y + k, 18, 2); }
  // carriles (6 m) y flechas que te apuntan: vas a contramano
  for (const m of [-3.2, 0, 3.2]) for (let y = 0; y < TXH; y += 192) { F('rgba(0,0,20,.4)', px(m) - 3, y + 14, 8, 98); F(T.line, px(m) - 4, y + 10, 8, 98); F('rgba(0,0,30,.12)', px(m) - 4, y + 40, 8, 10); }
  g.fillStyle = T.line; g.globalAlpha = .55; for (const l of [LANES[0], LANES[2]]) { const x = px(l), y = 500; g.fillRect(x - 6, y, 12, 90); g.beginPath(); g.moveTo(x - 24, y + 80); g.lineTo(x + 24, y + 80); g.lineTo(x, y + 140); g.fill(); } g.globalAlpha = 1;
  // cordón
  for (const s of [-1, 1]) { const x = s < 0 ? px(-ROAD) - 14 : px(ROAD) - 2; for (let y = 0; y < TXH; y += 64) { F(T.kerb[(y / 64) & 1], x, y, 16, 64); F('rgba(255,255,255,.35)', x, y, 3, 64); F('rgba(0,0,20,.35)', x + 13, y, 3, 64); } F(T.line, s < 0 ? px(-ROAD) + 8 : px(ROAD) - 14, 0, 5, TXH); }
  // cebra y línea de meta como tiras
  const [z, zg] = mkc(TXW, 8); zg.drawImage(c, 0, 300, TXW, 8, 0, 0, TXW, 8); for (let x = px(-ROAD) + 18; x < px(ROAD) - 20; x += 44) { zg.fillStyle = '#f6f2e6'; zg.fillRect(x, 0, 24, 8); zg.fillStyle = '#c4bdb8'; zg.fillRect(x + 21, 0, 3, 8); }
  const [k, kg] = mkc(TXW, 16); kg.drawImage(c, 0, 300, TXW, 16, 0, 0, TXW, 16); for (let x = px(-ROAD), i = 0; x < px(ROAD); x += 25.6, i++) { kg.fillStyle = i & 1 ? '#fff' : '#14101e'; kg.fillRect(x, 0, 26, 8); kg.fillStyle = i & 1 ? '#14101e' : '#fff'; kg.fillRect(x, 8, 26, 8); }
  const mip = f => { const [m, mg] = mkc(TXW / f, TXH / f); mg.imageSmoothingEnabled = true; mg.imageSmoothingQuality = 'high'; mg.drawImage(c, 0, 0, TXW / f, TXH / f); return m; };
  return ROADTEX[id] = { m: [c, mip(4), mip(16)], zebra: z, check: k };
}

/* --- armado de pista --- */
const TRACKS = [
  { theme: 1, len: 4300, gap: 78, seed: 11, ladies: 1.0, twist: .75, hill: .6 },
  { theme: 2, len: 4700, gap: 68, seed: 24, ladies: 1.35, twist: .9, hill: .5 },
  { theme: 3, len: 5200, gap: 62, seed: 37, ladies: 1.0, twist: 1.15, hill: 1.0 },
  { theme: 4, len: 5600, gap: 55, seed: 45, ladies: 1.1, twist: 1.0, hill: .8 },
  { theme: 5, len: 6300, gap: 55, seed: 58, ladies: 1.25, twist: 1.25, hill: 1.35 }
];
const ENDLESS = { theme: 1, len: 26000, gap: 70, seed: 99, ladies: 1.3, twist: 1, hill: 1, endless: 1 };

function buildTrack(def, seed) {
  const R = RNG(seed || def.seed), n = Math.ceil((def.len + 700) / SEG), S = new Array(n);
  let i = 0, y = 0;
  const cur = new Float32Array(n), ys = new Float32Array(n);
  const put = (len, c, h) => { const N = Math.max(12, Math.round(len / SEG)), a = Math.round(N * .28), y0 = y; for (let k = 0; k < N && i < n; k++, i++) { const e = k < a ? ease.io(k / a) : k > N - a ? ease.io((N - k) / a) : 1; cur[i] = c * e; ys[i] = y0 + h * ease.io((k + 1) / N); } y = y0 + h; };
  put(180, 0, 0);
  while (i * SEG < def.len - 160) {
    const t = R(), s = R() < .5 ? -1 : 1, tw = def.twist, hl = def.hill;
    if (t < .22) put(90 + R() * 90, 0, (R() - .5) * 14 * hl);
    else if (t < .5) put(120 + R() * 110, s * (.0022 + R() * .0022) * tw, (R() - .5) * 18 * hl);
    else if (t < .68) { put(90, s * .0042 * tw, 6 * hl); put(90, -s * .0046 * tw, -6 * hl); }
    else if (t < .86) { const h = (6 + R() * 7) * hl; put(64, 0, h); put(56, 0, -h); if (R() < .5) { put(56, 0, h * .8); put(56, 0, -h * .8); } }
    else put(150, s * .0058 * tw, -8 * hl * R());
  }
  put(5000, 0, 0);
  for (let k = 0; k < n; k++) {
    const z = k * SEG, th = def.endless ? 1 + Math.floor(z / 2600) % 5 : def.theme;
    S[k] = { i: k, z, y: ys[k], c: cur[k], th, deco: null, mark: 0 };
  }
  const tr = { def, S, n, len: def.len, seed: seed || def.seed, L: n * SEG };
  const seg = z => S[clamp(Math.floor(z / SEG), 0, n - 1)];
  tr.seg = seg;
  tr.yAt = z => { const f = clamp(z / SEG, 0, n - 1.001), a = f | 0; return lerp(S[a].y, S[a + 1].y, f - a); };
  tr.slope = z => { const a = clamp(z / SEG | 0, 0, n - 2); return (S[a + 1].y - S[a].y) / SEG; };
  // decorado: fila de atrás (edificios) y fila de adelante (postes/puestos)
  const wp = (arr, r) => { let s = 0; for (const a of arr) s += a[3]; r *= s; for (const a of arr) if ((r -= a[3]) < 0) return a; return arr[0]; };
  const add = (z, o) => { const s = seg(z); (s.deco = s.deco || []).push(o); o.z = z; };
  for (const side of [-1, 1]) {
    let z = 10; while (z < tr.L - 20) { const T = THEMES[seg(z).th], bigs = T.deco.filter(d => d[2] !== 'pole'), d = wp(bigs, R()), sp = SPR[T.sc + '.o' + d[0]]; const w = sp ? d[1] * sp.w / sp.h : 6; add(z + w / 4, { s: T.sc + '.o' + d[0], h: d[1], x: side * (WALK + 1.6 + w / 2 + R() * 1.5) }); z += T.storm ? 13 + R() * 16 : 7 + R() * 7; }
    z = 20 + (side > 0 ? 14 : 0); while (z < tr.L - 20) { const T = THEMES[seg(z).th], ps = T.deco.filter(d => d[2] === 'pole'); if (ps.length) { const d = pick(ps); add(z, { s: T.sc + '.o' + d[0], h: d[1], x: side * (WALK - .5), glow: T.night || T.wet ? 1 : 0 }); } z += 34; }
    z = 60 + R() * 60; while (z < tr.L - 60) { const r = R(); if (r < .5) add(z, { s: 'props.crowd', h: 2.7, x: side * (WALK + .3), anim: 'hop' }); else if (r < .62) add(z, { s: 'props.speakers', h: 4, x: side * (WALK + 1), anim: 'beat' }); z += 90 + R() * 150; }
  }
  // tribuna larga en la largada y en la meta
  for (const zz of [6, 14, 22, 30, 38, def.len - 40, def.len - 30, def.len - 20, def.len - 10, def.len + 4, def.len + 14, def.len + 24]) for (const s of [-1, 1]) add(zz, { s: 'props.crowd', h: 2.9, x: s * (WALK - .2), anim: 'hop' });
  /* --- tráfico: filas a contramano con siempre al menos un hueco --- */
  tr.rows = []; tr.cross = []; tr.objs = []; tr.gates = [];
  tr.gates.push({ z: 60, kind: 'start' }); if (!def.endless) tr.gates.push({ z: def.len, kind: 'finish' });
  if (def.endless) for (let z = 2600; z < def.len; z += 2600) tr.gates.push({ z, kind: 'stage' });
  const ctl = def.endless ? [] : [Math.round(def.len * .55)]; if (def.endless) for (let z = 1500; z < def.len; z += 2600) ctl.push(z);
  for (const z of ctl) tr.gates.push({ z, kind: 'control' });
  // cruces peatonales
  let z = 210; while (z < def.len - 140) { if (!ctl.some(c => Math.abs(c - z) < 70)) { const k = Math.round(z / SEG); S[k].mark = S[k + 1].mark = 1; tr.cross.push({ z: k * SEG + SEG, n: Math.max(2, Math.round((2 + R() * 3.2) * def.ladies)) }); } z += (150 + R() * 130) / (.75 + def.ladies * .25); }
  S[Math.round(60 / SEG)].mark = 2; if (!def.endless) S[Math.round(def.len / SEG)].mark = 2;
  const freeAt = (zz, m) => !tr.cross.some(c => Math.abs(c.z - zz) < m) && !tr.gates.some(c => Math.abs(c.z - zz) < m + 8);
  // rampas, obstáculos, monedas, cajas, chupi
  z = 260; let phase = 0;
  while (z < def.len - 90) {
    const r = R(), lane = LANES[Math.floor(R() * 4)];
    if (!freeAt(z, 14)) { z += 16; continue; }
    if (r < .17) { tr.objs.push({ t: 'ramp', z, x: lane }); for (let k = 0; k < 6; k++) tr.objs.push({ t: 'moneda', z: z + 16 + k * 7, x: lane, y: 1.2 + Math.sin((k + 1) / 7 * Math.PI) * 3 }); z += 60; }
    else if (r < .42) { const l2 = LANES[Math.floor(R() * 4)], N = 6 + (R() * 4 | 0); for (let k = 0; k < N; k++) tr.objs.push({ t: 'moneda', z: z + k * 5, x: lerp(lane, l2, k / (N - 1)) }); z += N * 5; }
    else if (r < .60) { const w = R() < .4 ? 3 : 2; for (let k = 0; k < w; k++) tr.objs.push({ t: 'caja', z, x: LANES[(Math.floor(R() * 4) + k) % 4] }); }
    else if (r < .74) tr.objs.push({ t: pick(['birra', 'birra', 'mate', 'empanada', 'casco', 'nitro']), z, x: lane });
    else if (r < .85) tr.objs.push({ t: 'pothole', z, x: lane + (R() - .5) * 2 });
    else if (r < .93) for (let k = -1; k < 2; k++) tr.objs.push({ t: 'cono', z: z + Math.abs(k) * 3, x: lane + k * .9 });
    else tr.objs.push({ t: R() < .5 && def.theme > 2 ? 'gomas' : 'barrier', z, x: lane });
    z += 24 + R() * 34; phase++;
  }
  for (let q = 130; q < def.len; q += 45 + R() * 80) tr.objs.push({ t: R() < .7 ? 'tacho' : 'verdura', z: q, x: (R() < .5 ? -1 : 1) * (7.6 + R() * 1.4) });
  tr.objs.sort((a, b) => a.z - b.z);
  // autos: posición = z0 - v*t (mod L)
  const cars = ['taxi', 'taxi', 'fitito', 'sedan', 'pickup', 'van', 'lowrider', 'police', 'surf'], trucks = ['bus', 'bus', 'garbage', 'cattle', 'bus2'];
  z = 420; let last = -1;
  while (z < tr.L) {
    const pr = clamp(z / def.len, 0, 1), dens = def.endless ? clamp(z / 12000, 0, 1) : clamp(def.theme * .11 + pr * .35, 0, 1);
    const cnt = R() < .30 - .1 * dens ? 1 : R() < .82 - .25 * dens ? 2 : 3, L4 = [0, 1, 2, 3].sort(() => R() - .5).slice(0, cnt);
    if (cnt === 3) { const fr = [0, 1, 2, 3].find(q => !L4.includes(q)); if (fr === last) { L4[0] = fr; } last = [0, 1, 2, 3].find(q => !L4.includes(q)); }
    for (const l of L4) { const big = R() < .2; tr.rows.push({ s: big ? pick(trucks) : pick(cars), big, z0: z + (R() - .5) * 12, x: LANES[l] + (R() - .5) * .5, sw: R() < .22 && cnt < 3 ? .5 + R() * .5 : 0, ph: R() * 6 }); }
    z += def.gap * (.75 + R() * .5) * (def.endless ? lerp(1.15, .62, dens) : lerp(1.1, .9, pr));
  }
  // --- escenas de salto: paredes de 4 autos bajitos y caravanas para encadenar rebotes
  tr.sets = []; const low = ['fitito', 'lowrider', 'taxi', 'sedan', 'surf']; let q = 1150, alt = 0;
  while (q < tr.L - 260) {
    const k = alt++ % 3 === 1 ? 'car' : 'wall', len = k === 'car' ? 62 * 3 : R() < .4 && alt > 2 ? 62 : 0; tr.rows = tr.rows.filter(c => c.z0 < q - 62 || c.z0 > q + len + 60);
    const one = (x, z0) => tr.rows.push({ s: low[Math.floor(R() * low.length)], big: false, z0, x, sw: 0, ph: 0, set: 1 });
    if (k === 'wall') for (let j = 0; j <= len; j += 62) for (const l of LANES) one(l, q + j); else { const l = LANES[1 + Math.floor(R() * 2)]; for (let j = 0; j < 4; j++) one(l, q + j * 62); }
    tr.sets.push({ z0: q, k }); q += 620 + R() * 380;
  }
  // flechas de turbo, siempre un poco antes de algo divertido
  for (const o of [...tr.objs]) if (o.t === 'ramp' && R() < .7) tr.objs.push({ t: 'pad', z: o.z - 30, x: o.x });
  for (let z = 480; z < def.len - 60; z += 260 + R() * 260) if (freeAt(z, 10)) tr.objs.push({ t: 'pad', z, x: LANES[Math.floor(R() * 4)] });
  tr.objs.sort((a, b) => a.z - b.z);
  if (def.tut) { tr.rows = []; tr.objs = []; tr.cross = []; tr.sets = []; tr.gates = []; for (const s of S) s.mark = 0; }
  return tr;
}
