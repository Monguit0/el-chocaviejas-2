/* ============================================================
   VICIO: misiones, niveles de calle, colores, récords, entrenamiento
   ============================================================ */
const PROF = Object.assign({ xp: 0, stars: {}, best: {}, inf: 0, tut: 0, col: {}, runs: 0 }, store.get('prof', {}));
const saveProf = () => store.set('prof', PROF);
const MISS = {
  1: [['SALTÁ 4 AUTOS', r => r.stat.saltos >= 4], ['WILLY DE 3 SEGUNDOS', r => r.stat.wmax >= 3], ['GANÁ LA CARRERA', r => r.finPlace === 1, 1]],
  2: [['HACÉ UN DOBLE REBOTE', r => r.stat.reb >= 2], ['CHUZA DE 3 VIEJAS', r => r.stat.chuza >= 3], ['GANÁ LA CARRERA', r => r.finPlace === 1, 1]],
  3: [['SALTÁ UN BONDI (WILLY + SALTO)', r => r.stat.bondi >= 1], ['5 TRUCOS DISTINTOS', r => (r.stat.dist || 0) >= 5], ['GANÁ LA CARRERA', r => r.finPlace === 1, 1]],
  4: [['APLASTÁ 3 VECES', r => r.stat.slams >= 3], ['WILLY DE 6 SEGUNDOS', r => r.stat.wmax >= 6], ['GANÁ CON 2 PALOS O MENOS', r => r.finPlace === 1 && r.stat.choques <= 2, 1]],
  5: [['TRIPLE REBOTE', r => r.stat.reb >= 3], ['COMBO DE 60', r => r.maxC >= 60], ['GANÁ LA CARRERA', r => r.finPlace === 1, 1]]
};
const starsOf = t => PROF.stars[t] || (PROF.stars[t] = [0, 0, 0]);
const starTot = () => Object.values(PROF.stars).reduce((a, s) => a + s.reduce((x, y) => x + y, 0), 0);
const TIT = ['PEATÓN', 'CADETE', 'FITITO', 'PICANTE', 'TAXI LOCO', 'BONDI HUMANO', 'TERROR DE LA CUADRA', 'REY DEL ASFALTO', 'MITO URBANO', 'DIOS DEL CONTRAMANO'];
const lvNeed = n => Math.round(220000 * Math.pow(n, 1.3)); // puntos para pasar del nivel n al n+1
function lvInfo(xp) { let n = 1; while (xp >= lvNeed(n)) { xp -= lvNeed(n); n++; } return { n, xp, need: lvNeed(n), t: TIT[Math.min(TIT.length - 1, n - 1)] }; }
const COLN = ['ORIGINAL', 'BARRIO', 'MEDIANOCHE', 'ORO'];
const colOK = c => c === 0 || (c === 1 && lvInfo(PROF.xp).n >= 2) || (c === 2 && lvInfo(PROF.xp).n >= 4) || (c === 3 && starTot() >= 15);
const COLREQ = ['', 'NIVEL 2', 'NIVEL 4', '15 ESTRELLAS'];
// reglas de repintado por personaje: [tono min, tono max, sat min, sat max]
const PAINT = { pana: [[340, 12, .62, 1], [250, 305, .25, 1], [205, 240, .4, 1]], rappi: [[12, 36, .82, 1]], james: [[0, 360, 0, .24]], norma: [[262, 325, .22, 1], [345, 12, .7, 1]], yesi: [[160, 195, .3, 1], [300, 342, .4, 1]], multa: [[52, 82, .4, 1], [205, 245, .18, 1]] };
function hsv(r, g, b) { const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m; let h = 0; if (d) h = M === r ? 60 * (((g - b) / d) % 6) : M === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4); return [(h + 360) % 360, M ? d / M : 0, M / 255]; }
function rgb(h, s, v) { const f = n => { const k = (n + h / 60) % 6; return 255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))); }; return [f(5), f(3), f(1)]; }
function paint(ch, c) { // crea SPR 'pana.ride#1' etc.
  if (!c || SPR[ch + '.ride#' + c]) return; const R = PAINT[ch];
  for (const k of [ch, ch + '_b', ch + '_c', 'faces']) {
    if (!IMG[k]) continue; const im = IMG[k], fc = k === 'faces' ? SPR['faces.' + ch] : null, x = fc ? fc.x : 0, y = fc ? fc.y : 0, w = fc ? fc.w : im.width, h = fc ? fc.h : im.height, [cv, q] = mkc(w, h); q.drawImage(im, x, y, w, h, 0, 0, w, h); const D = q.getImageData(0, 0, w, h), d = D.data;
    for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const [H0, S0, V0] = hsv(d[i], d[i + 1], d[i + 2]); let hit = -1; R.forEach((r, j) => { if (hit < 0 && (r[0] < r[1] ? H0 >= r[0] && H0 <= r[1] : H0 >= r[0] || H0 <= r[1]) && S0 >= r[2] && S0 <= r[3]) hit = j; }); if (hit < 0) continue; let H1, S1 = S0, V1 = V0;
      if (ch === 'james') { if (V0 < .5) { if (c !== 3 || V0 < .16) continue; } H1 = [0, 352, 226, 44][c]; S1 = V0 < .5 ? .5 : [0, .78, .62, .7][c]; V1 = V0 * (c === 2 ? .55 : .9); } else if (c === 3) { H1 = 44 + (hit ? -8 : 0); S1 = Math.max(.6, Math.min(.92, S0 + .1)); V1 = Math.min(1, V0 * 1.12); } else { H1 = (H0 + (c === 1 ? 135 : 220) + hit * 25) % 360; if (c === 2) { V1 = V0 * .82; } }
      const o = rgb(H1, S1, V1); d[i] = o[0]; d[i + 1] = o[1]; d[i + 2] = o[2]; }
    q.putImageData(D, 0, 0); for (const f in META[k]) { if (fc && f !== ch) continue; const p = META[k][f], key = (fc ? 'faces.' : ch + '.') + f + '#' + c; SPR[key] = { img: cv, x: p[0] - x, y: p[1] - y, w: p[2], h: p[3], ax: p[4], key }; }
  }
}
const chS = (ch, f, c) => SPR[ch + '.' + f + (c ? '#' + c : '')] || SPR[ch + '.' + f] || SPR[ch + '.ride'];
const faceS = (ch, c) => SPR['faces.' + ch + (c ? '#' + c : '')] || SPR['faces.' + ch];

/* --- misiones en carrera --- */
function stepMissions() {
  const R = G; if (R.demo || R.mode === 'inf' || R.mode === 'tut' || R.rule === undefined || (R.mt = (R.mt || 0) + 1) % 12) return; const t = R.tr.def.theme, M = MISS[t]; R.ms = R.ms || [0, 0, 0];
  for (const r of R.humans) M.forEach((m, i) => { if (R.ms[i] || !m[1](r)) return; R.ms[i] = 1; const st = starsOf(t), nw = !st[i]; st[i] = 1; R.nw = R.nw || []; if (nw) R.nw.push(i); saveProf(); pop(r, 'MISIÓN: ' + m[0], 'gold'); say(r, '¡MISIÓN CUMPLIDA!', 'gold', 1); vo('mision', r, 1); sfx('levelup', r, .7); score(r, 3000); });
}

/* --- entrenamiento --- */
function spawnCar(s, x, z, big) { const c = { s, big: !!big, z0: z + CARV * G.t, x, sw: 0, ph: 0 }; G.tr.rows.push(c); if (G.cars) { const k = { ...c, i: G.tr.rows.length - 1 }; k.z = mod(k.z0 - CARV * G.t, G.tr.L); G.cars.push(k); G.carT = -9; } }
const TUT = [
  { a: 'LA MOTO ACELERA SOLA. DOBLÁ PARA LOS DOS LADOS', k: 'FLECHAS O A / D', t: 'DESLIZÁ EL DEDO EN LA MITAD IZQUIERDA', ok: r => (r.tL |= r.in.x < -.5, r.tR |= r.in.x > .5, r.tL && r.tR) },
  { a: 'SALTÁ POR ARRIBA DE 2 AUTOS', k: 'ESPACIO', t: 'BOTÓN SALTO', ev: 2.3, sp: r => spawnCar(pick(['fitito', 'taxi', 'sedan']), r.x, r.z + 125), ok: r => r.stat.saltos >= 2 },
  { a: 'CAÉ SOBRE EL TECHO Y ENCADENÁ 2 REBOTES', k: 'ESPACIO ANTES DEL AUTO Y DEJATE CAER', t: 'SALTO ANTES DEL AUTO Y DEJATE CAER', ev: 5.4, sp: r => { for (let i = 0; i < 4; i++) spawnCar(pick(['lowrider', 'fitito', 'surf']), LANES[r.x < 0 ? 1 : 2], r.z + 150 + i * 60); }, ok: r => r.stat.reb >= 2 },
  { a: 'PARATE EN LA RUEDA DE ATRÁS 3 SEGUNDOS', k: 'MANTENÉ ARRIBA. EN LO ROJO SOLTÁ; EN LO VERDE, TOQUECITOS', t: 'STICK ARRIBA. EN LO ROJO SOLTÁ; EN LO VERDE, TOQUECITOS', ok: r => r.wT >= 3 },
  { a: 'WILLY + SALTO = SÚPER SALTO. ¡PASÁ UN BONDI!', k: 'ARRIBA Y, CON LA RUEDA EN ALTO, ESPACIO', t: 'STICK ARRIBA Y, CON LA RUEDA EN ALTO, SALTO', ev: 4.2, sp: r => spawnCar('bus', r.x, r.z + 190, 1), ok: r => r.stat.bondi >= 1 },
  { a: 'EN EL AIRE: UN TRUCO Y UN APLASTÓN', k: 'F O H + DIRECCIÓN = TRUCO · ABAJO = APLASTÓN', t: 'GOLPE O ÍTEM + STICK = TRUCO · STICK ABAJO = APLASTÓN', ok: r => r.stat.trucos >= 1 && r.stat.slams >= 1 },
  { a: 'GASTÁ UN CUARTO DE ADRENALINA', k: 'TURBO (G O X)', t: 'BOTÓN TURBO', on: r => { r.adr = 60; }, ok: r => r.turbo > .4 && r.tb, chk: r => { if (r.in.b) r.tb = 1; } },
  { a: 'BARRA LLENA + TURBO = ¡ÉXTASIS!', k: 'TURBO (G O X) Y REVENTÁ TODO', t: 'TURBO Y REVENTÁ TODO', on: r => { r.adr = 100; }, ev: 1.1, sp: r => { spawnCar(pick(['taxi', 'pickup', 'van']), pick(LANES), r.z + 170); }, ok: r => r.stat.extasis > 0 && r.ext < 2.5 }
];
function stepTut() {
  const R = G, r = R.humans[0]; if (R.state !== 'run' || !r) return; R.ts = R.ts || 0; R.tt = (R.tt || 0) + DT; if (R.tw > 0) { R.tw -= DT; if (R.tw <= 0) { R.ts++; R.tt = 0; R.te = .6; R.tOn = 0; for (const c of R.cars) if (c.z > r.z + 40) c.dead = 1e9; if (R.ts >= TUT.length) { r.done = R.time; r.finPlace = 1; PROF.tut = 1; saveProf(); say(r, '¡YA SOS UN PELIGRO!', 'gold', 1); vo('gana', r, 2); sfx('crowd', r); } } return; }
  const T = TUT[R.ts]; if (!T) return; if (!R.tOn) { R.tOn = 1; T.on && T.on(r); } T.chk && T.chk(r); if (T.ev) { R.te = (R.te ?? .6) - DT; if (R.te <= 0) { R.te = T.ev; T.sp(r); } } if (R.ts === 7 && r.ext <= 0 && !r.stat.extasis) r.adr = 100; if (R.ts === 6 && !r.tb) r.adr = Math.max(r.adr, 60);
  if (r.st !== 'crash' && T.ok(r)) { R.tw = 1.3; say(r, '¡ESO!', 'green', 1); vo('eso', r, 1); sfx('levelup', r, .6); }
}
