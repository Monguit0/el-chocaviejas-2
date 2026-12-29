/* ============================================================
   HUD
   ============================================================ */
const PCOL = ['#ffd23a', '#48c8ff', '#7af04a', '#ff58c8'], PSTY = ['gold', 'ice', 'green', 'pink'];
function box(q, x, y, w, h, c1 = 'rgba(12,8,32,.78)', bd = '#e8e4ff', sk = 0) { q.fillStyle = bd; para(q, x - 1, y - 1, w + 2, h + 2, sk); q.fillStyle = '#0b0820'; para(q, x, y, w, h, sk); q.fillStyle = c1; para(q, x + 1, y + 1, w - 2, h - 2, sk); }
function para(q, x, y, w, h, s) { if (!s) { q.fillRect(x, y, w, h); return; } for (let i = 0; i < h; i++) q.fillRect(Math.round(x + (h - i) * s), y + i, w, 1); }
function bar(q, x, y, w, h, v, cols, sk = 0, seg = 0) { q.fillStyle = '#f4f0ff'; para(q, x - 2, y - 2, w + 4, h + 4, sk); q.fillStyle = '#0b0820'; para(q, x - 1, y - 1, w + 2, h + 2, sk); const W2 = Math.round(w * clamp(v, 0, 1)); for (let i = 0; i < h; i++) { q.fillStyle = cols[Math.min(cols.length - 1, i / h * cols.length | 0)]; q.fillRect(Math.round(x + (h - i) * sk), y + i, W2, 1); } if (seg) { q.fillStyle = 'rgba(11,8,32,.75)'; for (let i = 1; i < seg; i++) para(q, x + w * i / seg | 0, y, 1, h, sk); } }
const kmh = r => Math.round(r.v * 3.6);
const fmt = n => String(Math.round(n)).padStart(7, '0');
const tfmt = t => { const m = Math.floor(t / 60), s = Math.floor(t % 60), c = Math.floor(t * 100 % 100); return m + "'" + String(s).padStart(2, '0') + '"' + String(c).padStart(2, '0'); };
function drawHUD(v) {
  const tc = touchOn && v.w > 400 && v.h > 200, q = v.g, r = v.r, w = v.w, h = v.h, tm = G.t, big = w > 400 && h > 200, sm = h < 200, inf = G.mode === 'inf', tut = G.mode === 'tut', demo = G.demo, C = r.C;
  if (!demo) {
    // retrato + aguante
    const fs = faceS(r.ch, r.col), bx = 6, by = 6, bs = sm ? 22 : 36; q.fillStyle = r.human >= 0 && G.humans.length > 1 ? PCOL[r.human] : '#f4f0ff'; q.fillRect(bx - 2, by - 2, bs + 4, bs + 4); q.fillStyle = r.hurtT > .9 ? '#ff2030' : C.col; q.fillRect(bx, by, bs, bs); const sc = bs / fs.w * 1.55; q.save(); q.beginPath(); q.rect(bx, by, bs, bs); q.clip(); const fsp = r.st === 'crash' ? SPR['losers.' + r.ch] : fs; q.drawImage(fsp.img, fsp.x, fsp.y, fsp.w, fsp.h, bx - bs * .24, by, fsp.w * sc, fsp.h * sc); q.restore();
    const hx = bx + bs + 7, hv = r.hp / C.hp; r.hpS = r.hpS === undefined ? hv : approach(r.hpS, hv, .010); text(q, C.name, hx + 1, by + 1, 'p8', 'white'); const bw = big ? 118 : 74; bar(q, hx + 1, by + 12, bw, sm ? 5 : 8, r.hpS, ['#ff5a5a', '#c01828'], .5); if (hv > 0) { q.fillStyle = 'transparent'; for (let i = 0; i < (sm ? 5 : 8); i++) { q.fillStyle = i < 2 ? '#fff6a8' : i < 5 ? (hv < .35 ? '#ff9a2a' : '#ffd21f') : (hv < .35 ? '#e04a10' : '#f08a10'); q.fillRect(Math.round(hx + 1 + ((sm ? 5 : 8) - i) * .5), by + 12 + i, Math.round(bw * hv), 1); } }
    // puesto
    if (tut) { } else if (!inf) { const ps = r.placeS === undefined ? 0 : r.placeS; if (r.placeP !== r.place) { r.placeP = r.place; r.placeS = 1; } if (r.placeS > 0) r.placeS = Math.max(0, r.placeS - .06 * 60 * Math.min(.05, Math.max(0, v.t - (v.pT || 0)))); v.pT = v.t; const sty = r.place === 1 ? 'gold' : r.place < 4 ? 'ice' : 'white', z = 1 + Math.max(0, ps) * .5; if (sm) { text(q, r.place + '°', 6, 34, 'k26', sty, 0, z); } else { text(q, r.place, 9, 53, 'k44', sty, 0, z); const pw = textW(r.place, 'k44') + 14; text(q, '°', pw, 53, 'b14', sty); text(q, '/' + G.rs.length, pw, 76, 'p8', 'white'); } }
    else { for (let i = 0; i < r.lives; i++) { const c = SPR['items.casco']; drawC(q, c, 16 + i * 20, sm ? 42 : 60, 18 / c.h); } }
    // puntos y tiempo
    const sx = w - 6; text(q, fmt(v.shown), sx, 6, big ? 'b14' : 'p8', 'gold', 1); if (big) { text(q, 'PUNTOS', sx - textW(fmt(0), 'b14') - 6, 9, 'p8', 'white', 1); text(q, tfmt(G.time), sx, 24, 'p8', 'white', 1); if (inf) text(q, (r.z | 0) + ' M', sx, tc ? 52 : 36, 'b14', 'ice', 1); } else if (inf) text(q, (r.z | 0) + ' M', sx, 17, 'p8', 'ice', 1);
    // progreso
    if (!inf && !tut) { const pw = big ? 190 : w * .3, px = big ? w / 2 - pw / 2 : w - pw - 8, py = big ? 12 : 20; q.fillStyle = '#0b0820'; q.fillRect(px - 2, py - 2, pw + 4, 7); q.fillStyle = '#5c5a88'; q.fillRect(px, py, pw, 3); q.fillStyle = '#fff'; q.fillRect(px + pw - 1, py - 4, 3, 11); for (const o of [...G.rs].sort((a, b) => (a === r) - (b === r))) { const X = px + pw * clamp(o.z / G.tr.len, 0, 1); q.fillStyle = '#0b0820'; const s = o === r ? 5 : 3; q.fillRect(X - s / 2 - 1, py + 1 - s / 2 - 1, s + 2, s + 2); q.fillStyle = o === r ? ((tm * 8 | 0) & 1 ? '#fff' : C.col) : o.C.col; q.fillRect(X - s / 2, py + 1 - s / 2, s, s); } }
    // adrenalina
    const aw = big ? 210 : w * .5, ax = tc ? 206 : 10, ay = h - (sm ? 13 : 22), ah = sm ? 6 : 11, full = r.adr >= 100 || r.ext > 0; const cols = r.ext > 0 ? [`hsl(${tm * 400 % 360},100%,80%)`, `hsl(${tm * 400 % 360},100%,60%)`, `hsl(${(tm * 400 + 40) % 360},100%,45%)`] : full ? ((tm * 10 | 0) & 1 ? ['#fff', '#ffb8f0', '#ff4fd0'] : ['#ffc0f0', '#ff4fd0', '#a81a90']) : r.adr >= 25 ? ['#d8ffff', '#38e0ff', '#1878e0'] : ['#b8c8e0', '#6a88b0', '#3c5078']; const nx = v.noT > 0 ? Math.sin(tm * 60) * 3 : 0; bar(q, ax + nx, ay, aw, ah, r.adr / 100, cols, .6, 4); if (!sm) text(q, r.ext > 0 ? '¡ÉXTASIS!' : full ? '¡TURBO = ÉXTASIS!' : 'ADRENALINA', ax + 8, ay - 12, 'p8', full ? 'pink' : r.adr >= 25 ? 'ice' : 'grey');
    // velocidad
    const vs = kmh(r); if (tc) text(q, vs + ' KM/H', w - 6, 38, 'b14', r.ext > 0 ? 'pink' : r.turbo > 0 ? 'fire' : 'white', 1); else if (big) { text(q, vs, w - 46, h - 34, 'k44', r.ext > 0 ? 'pink' : r.turbo > 0 ? 'fire' : 'white', 1, .8); text(q, 'KM/H', w - 8, h - 14, 'p8', 'white', 1); } else text(q, vs + (sm ? '' : ' KM/H'), w - 6, h - 12, 'p8', r.turbo > 0 ? 'fire' : 'white', 1);
    // ítem
    if (!(tc && tut)) { const is = tc ? 30 : big ? 38 : sm ? 20 : 28, ix = tc ? w / 2 - 15 : big ? w - 178 : sm ? w - 58 : w - 40, iy = tc ? 22 : big ? h - 46 : sm ? h - 24 : h - 48, pk = r.itT > 0 ? r.itT : 0; box(q, ix, iy, is, is, 'rgba(40,24,90,.8)', r.item ? '#ffd23a' : '#6a6890'); if (r.item) { const s = SPR['items.' + (pk > .3 ? pick(Object.keys(ITEMS)) : r.item)]; drawC(q, s, ix + is / 2, iy + is / 2, (is - 6) / Math.max(s.w, s.h) * (1 + Math.max(0, pk - .1) * .3)); if (r.n > 1) text(q, 'x' + r.n, ix + is - 1, iy + is - 9, 'p8', 'white', 1); }
    if (!r.item) text(q, '?', ix + is / 2, iy + is / 2 - 4, 'p8', 'grey', .5); if (big && r.item && !(pk > .3)) text(q, ITEMS[r.item], tc ? ix + is + 6 : ix + is / 2, tc ? iy + 11 : iy - 11, 'p8', 'gold', tc ? 0 : .5);
    }
    // alcohol
    if (r.alc > 3) { const lx = tc ? 434 : big ? 238 : ax, ly = big ? h - 21 : ay - (sm ? 10 : 24), lw = big ? 70 : 50; bar(q, lx, ly, lw, sm ? 3 : 6, r.alc / 100, r.alc > 30 ? ['#ff9a8a', '#e01838'] : ['#fff0a0', '#f0b020']); q.fillStyle = '#fff'; q.fillRect(lx + lw * .3, ly - 3, 1, sm ? 9 : 12); if (big) text(q, 'ALCOHOL', lx, ly - 13, 'p8', r.alc > 30 ? 'red' : 'grey'); }
    // combo
    if (r.combo > 1) { const cx = w - 10, cy = sm ? 34 : big ? (tc ? 74 : 66) : 48, k = 1 + v.multT * .5, st = r.mult >= 8 ? 'pink' : r.mult >= 5 ? 'fire' : r.mult >= 3 ? 'gold' : 'ice'; text(q, 'x' + r.mult, cx, cy, big ? 'k44' : 'k26', st, 1, k); const y2 = cy + (big ? 44 : 27); text(q, r.combo + ' COMBO', cx, y2, 'p8', 'white', 1); q.fillStyle = '#0b0820'; q.fillRect(cx - 62, y2 + 11, 62, 4); q.fillStyle = r.cT < 1.2 ? '#ff4030' : '#ffd23a'; q.fillRect(cx - 61, y2 + 12, 60 * clamp(r.cT / 4, 0, 1), 2); }
    if (r.bronca > 1.2 && !sm) { for (let i = 0; i < Math.floor(r.bronca); i++) { const c = SPR['items.chancleta']; drawC(q, c, w - 16 - i * 15, big ? 146 : 104, 15 / c.h); } text(q, 'BRONCA', w - 8, big ? 157 : 115, 'p8', 'red', 1); }
  }
  drawFotoCard(v);
  // globitos de puntaje
  v.pops.forEach((p, i) => { const k = p.t < .1 ? 1 + (1 - p.t / .1) * .8 : 1, y = h * (sm ? .26 : v.co && v.co.big ? .21 : .24) + (v.pops.length - 1 - i) * -13 - p.t * 10; if (p.t > .95 && (tm * 30 | 0) & 1) return; text(q, p.s, w / 2, y, big ? 'b14' : 'p8', p.sty, .5, k); });
  // cartelazo central
  if (v.co && !(r.ch === 'rappi' && v.superT > .18)) { const c = v.co, D = c.big ? 1.7 : 1.2, inn = clamp(c.t / .13, 0, 1), out = clamp((c.t - D + .18) / .18, 0, 1); let fn = c.big ? 'k44' : big ? 'b28' : 'k26'; if (textW(c.s, fn) > w - 12) fn = textW(c.s, 'k26') > w - 12 ? 'b14' : 'k26'; if (textW(c.s, fn) > w - 8) fn = 'p8'; const k = lerp(3.2, 1, ease.out(inn)) * (1 + out * .4), sx = c.t < .25 ? rnd(-3, 3) : 0; q.globalAlpha = 1 - out; if (c.big && inn >= 1 && out <= 0) { q.fillStyle = 'rgba(11,8,32,.55)'; para(q, -20, h * .3 - 6, w + 40, fn === 'k44' ? 48 : 32, .3); } text(q, c.s, w / 2 + sx + out * 80, h * .3 + (c.big ? 0 : 4), fn, c.sty, .5, k); q.globalAlpha = 1; }
  // ayuda de teclas en el primer barrio
  if (big && !demo && G.humans.length === 1 && !tut && (inf || G.tr.def.theme === 1) && G.time < 17 && !(G.time > 15.5 && (tm * 12 | 0) & 1)) { const t = touchOn, L = G.time < 4 ? (t ? 'DEDO IZQUIERDO: DOBLAR · ARRIBA: WILLY · ABAJO: FRENO' : 'ESPACIO: SALTAR · CAÉ ARRIBA DE LOS AUTOS PARA REBOTAR') : G.time < 8 ? (t ? 'SALTO: ESQUIVÁ AUTOS O REBOTÁ EN EL TECHO' : 'MANTENÉ ARRIBA: WILLY · WILLY + ESPACIO: SÚPER SALTO') : G.time < 12 ? (t ? 'EN EL AIRE: GOLPE O ÍTEM + DIRECCIÓN = TRUCOS' : 'EN EL AIRE: F O H + DIRECCIÓN = 13 TRUCOS · ABAJO: APLASTÓN') : (t ? 'GOLPE · TURBO · ÍTEM' : 'G O X: TURBO · F O Z: GOLPE · H O C: ÍTEM'); q.fillStyle = 'rgba(11,8,32,.8)'; const tw = textW(L, 'p8') + 20; const hy = tc ? 56 : 26; q.fillRect(w / 2 - tw / 2, hy, tw, 16); text(q, L, w / 2, hy + 4, 'p8', 'white', .5); }
  if (tut && G.state === 'run' && TUT[G.ts || 0] && !r.done) { const i = G.ts || 0, T0 = TUT[i], T = { a: T0.a, k: touchOn ? T0.t : T0.k }, w1 = Math.max(textW(T.a, 'p8'), textW(T.k, 'p8')) + 32, x = w / 2 - w1 / 2; box(q, x, 40, w1, 46, 'rgba(20,10,70,.9)', G.tw > 0 ? '#8dff5a' : '#ffd23a'); text(q, T.a, w / 2, 49, 'p8', 'white', .5); text(q, T.k, w / 2, 68, 'p8', G.tw > 0 ? 'green' : 'gold', .5); for (let j = 0; j < TUT.length; j++) { q.fillStyle = '#0b0820'; q.fillRect(w / 2 - 65 + j * 16, 24, 13, 8); q.fillStyle = j < i || (j === i && G.tw > 0) ? '#8dff5a' : j === i ? '#ffd23a' : '#4a4878'; q.fillRect(w / 2 - 64 + j * 16, 25, 11, 6); } }
  if (G.state === 'cd' && !demo && big && !tut && !inf) { const M = MISS[G.tr.def.theme], S = starsOf(G.tr.def.theme); q.fillStyle = 'rgba(11,8,32,.78)'; q.fillRect(6, 112, 268, 66); text(q, 'MISIONES', 14, 119, 'p8', 'gold'); M.forEach((m, i) => { const c = SPR['items.moneda'], y = 136 + i * 13; q.globalAlpha = S[i] ? 1 : .3; drawC(q, c, 19, y + 3, 11 / c.h); q.globalAlpha = 1; text(q, m[0], 30, y, 'p8', S[i] ? 'green' : 'white'); }); }
  // El remate queda debajo de la moto, libre de los avisos de puesto y de combo.
  if (r.bubT > 0 && r.bub === TIP_LINE && !r.done && r.st !== 'crash') {
    const fw = textW(TIP_LINE, 'p8') + 18, x = (w - fw) >> 1, y = h - (sm ? 47 : 69);
    q.save();
    q.globalAlpha = clamp(r.bubT * 7, 0, 1);
    q.fillStyle = '#180a21'; q.fillRect(x - 2, y - 2, fw + 4, 22);
    q.fillStyle = '#ffab16'; q.fillRect(x, y, fw, 18);
    q.fillStyle = '#fff8cd'; q.fillRect(x + 1, y + 1, fw - 2, 14);
    for (let i = 0; i < 5; i++) {
      q.fillStyle = '#180a21'; q.fillRect(w / 2 - 7 + i, y - 2 - i, 14 - i * 2, 1);
    }
    q.fillStyle = '#fff8cd';
    for (let i = 0; i < 5; i++) {
      q.fillRect(w / 2 - 5 + i, y - i, 10 - i * 2, 1);
    }
    text(q, TIP_LINE, w / 2, y + 4, 'p8', 'black', .5);
    q.restore();
  }
  // cuenta regresiva
  if (G.state === 'cd' && !demo) { const t = G.cd - .6, n = Math.ceil(t); if (n > 0 && n <= 3) { const f = n - t; text(q, n, w / 2, h * .3, 'k44', 'fire', .5, lerp(sm ? 2.6 : 4, sm ? 1.3 : 2, ease.out(clamp(f * 3, 0, 1)))); } if (r.human >= 0) { const bw = 90, bx = w / 2 - bw / 2, by = h * .62; bar(q, bx, by, bw, 7, r.rev || 0, ['#fff', '#ffb02a', '#e04010'], .5); q.fillStyle = 'rgba(120,255,80,.55)'; q.fillRect(bx + bw * .55, by - 2, bw * .4, 11); text(q, touchOn ? 'STICK ARRIBA: ACELERÁ EN LO VERDE' : 'ARRIBA: ACELERÁ EN LO VERDE', w / 2, by - 13, 'p8', 'white', .5); } }
  if (G.goT > 0) text(q, '¡A FONDO!', w / 2, h * .32, big ? 'k44' : 'k26', 'gold', .5, 1 + (G.goT > .95 ? (G.goT - .95) * 12 : 0));
  // corte de súper estilo SNK
  if (v.superT > 0 && r.ch === 'rappi') drawFiveStars(v);
  else if (v.superT > 0) { const t = 1.15 - v.superT, k = ease.out(clamp(t / .18, 0, 1)), o = ease.in(clamp((t - .9) / .25, 0, 1)), bh = (sm ? 56 : 104) * (1 - o), by = h * .5 - bh / 2; q.fillStyle = `rgba(8,4,30,${.5 * (1 - o)})`; q.fillRect(0, 0, w, h); q.save(); q.beginPath(); q.rect(0, by, w, bh); q.clip(); q.fillStyle = C.col; q.fillRect(0, by, w, bh); q.globalAlpha = .4; for (let i = 0; i < 26; i++) { q.fillStyle = i & 1 ? '#fff' : '#0b0820'; q.fillRect(mod(i * 97 - tm * 1500, w + 200) - 100, by + (i * 37 % bh), 120, 2); } q.globalAlpha = 1; const f = faceS(r.ch, r.col), fs = bh * 1.5 / f.h; q.drawImage(f.img, f.x, f.y, f.w, f.h, lerp(-f.w * fs, sm ? 4 : 20, k) + t * 14, by - bh * .08, f.w * fs, f.h * fs); q.restore(); q.fillStyle = '#fff'; q.fillRect(0, by - 2, w, 2); q.fillRect(0, by + bh, w, 2); text(q, '¡ÉXTASIS!', w * .68, h * .5 - (big ? 34 : 16), big ? 'k44' : 'k26', 'pink', .5, lerp(2, 1, k)); if (!sm) text(q, C.sp, w * .68, h * .5 + 20, big ? 'b14' : 'p8', 'gold', .5); if (t < .07 && OPT.flash) { q.fillStyle = '#fff'; q.fillRect(0, 0, w, h); } }
  if (r.st === 'crash' && !demo && r.human >= 0 && r.t > .35 && !(inf && r.lives <= 0)) { if ((tm * 8 | 0) & 1) text(q, '¡GOLPE GOLPE GOLPE!', w / 2, h * .8, big ? 'b14' : 'p8', 'white', .5); }
  if (r.done && r.human >= 0 && G.humans.length > 1) { q.fillStyle = 'rgba(11,8,32,.45)'; q.fillRect(0, 0, w, h); text(q, r.finPlace + '°', w / 2, h * .3, 'k44', 'gold', .5, sm ? 1 : 1.8); }
  if (r.out) { q.fillStyle = 'rgba(11,8,32,.6)'; q.fillRect(0, 0, w, h); text(q, 'FIN DEL VIAJE', w / 2, h * .42, big ? 'k44' : 'k26', 'red', .5); }
}

// Medalla de 21 px, con bisel a mano. Se amplía sin suavizado en las vistas grandes.
function ratingIcon(lit) {
  const key = lit ? 'ratingGold' : 'ratingEmpty';
  if (AUX[key]) return AUX[key];
  const [c, q] = mkc(21, 21);
  const rows = [
    '          1          ',
    '         121         ',
    '         131         ',
    '        12341        ',
    '        12451        ',
    '       1234511       ',
    '  11111233445111111  ',
    '112222333344522222211',
    ' 1233333344455444411 ',
    '  12444444455555511  ',
    '   124444455555611   ',
    '    1244455555611    ',
    '     14555555661     ',
    '     14555755661     ',
    '    1245577755661    ',
    '    1455771775661    ',
    '    145771 177661    ',
    '   147711   117661   ',
    '   1711       1171   ',
    '   11           11   ',
  ];
  const ink = lit ? ['', '#310c23', '#fffdf4', '#fff89a', '#ffdc27', '#ff9b0d', '#db4815', '#b63016']
    : ['', '#995467', '#2b1037', '#210e31', '#1c0a2b', '#1c0a2b', '#28113b', '#58264b'];
  rows.forEach((s, y) => { for (let x = 0; x < s.length; x++) if (s[x] !== ' ') { q.fillStyle = ink[s[x]]; q.fillRect(x, y, 1, 1); } });
  return AUX[key] = c;
}

// El corte ocupa el cielo. La calle, la moto y los controles quedan a la vista.
function drawFiveStars(v) {
  const {g:q, r, w, h} = v, t = RATING_DURATION - v.superT;
  const small = h < 200, wide = w > 400, row = small && wide;
  const H1 = small ? 54 : wide ? 107 : 75;
  const enter = ease.out(clamp(t / .16, 0, 1)), leave = ease.in(clamp((t - 1.48) / .27, 0, 1));
  const edge = Math.round(w * (row ? .19 : .32)), center = Math.round(w * .64);
  const dx = Math.round((1 - enter) * w * .24), bump = OPT.flash && t >= .88 && t < 1.08 ? Math.sin((t - .88) * Math.PI * 5) : 0;
  q.save();
  q.translate(0, Math.round((enter - 1 - leave) * (H1 + 10)));
  q.fillStyle = '#0c061b'; q.fillRect(0, 0, w, H1 + 7);
  q.fillStyle = '#ee4320'; q.fillRect(0, H1 + 3, w, 2);
  q.fillStyle = '#ffdf54'; q.fillRect(0, H1, w, 3);
  q.beginPath(); q.rect(0, 0, w, H1); q.clip();
  q.fillStyle = '#271035'; q.fillRect(0, 0, w, H1);
  q.fillStyle = '#3b1235'; para(q, edge, 0, w * .44, H1, .64);
  // Damero en movimiento, líneas de velocidad y relámpago de separación.
  const cell = Math.round(H1 / 6);
  q.fillStyle = '#521835';
  for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) {
    para(q, w - 6 * cell + (2 * i + (j & 1) - 1) * cell - Math.floor(t * 95) % (2 * cell) + (5 - j) * cell * .4 | 0, j * cell, cell, cell, .4);
  }
  q.fillStyle = '#ee4720'; para(q, -H1, 0, H1 + edge, H1, .44);
  q.fillStyle = '#ff9222'; para(q, -H1, 0, H1 + edge * .67, H1, .44);
  for (let i = 0; i < 25; i++) {
    q.fillStyle = i % 3 ? '#ffb51a45' : '#fff7a640';
    q.fillRect(Math.floor(mod(i * 137 - t * (850 + i * 17), w + 150)) - 120, (7 + i * 31) % H1, 20 + i * 11 % 100, i % 4 ? 1 : 2);
  }
  q.fillStyle = '#180a21'; para(q, edge, 0, 8, H1, .44);
  q.fillStyle = '#fff49d'; para(q, edge + 2, 0, 3, H1, .44);
  const f = faceS(r.ch, r.col), size = Math.round(H1 * (1.79 - .15 * t)), fx = Math.round(edge * .54 - size * .58 - dx);
  q.drawImage(f.img, f.x, f.y, f.w, f.h, fx, -Math.round(size * .051), size, size);
  const fn = wide ? 'k44' : 'k26', sz = row ? .88 : small ? .9 : 1;
  const tx = (row ? 264 : center) + dx;
  text(q, '5 ESTRELLAS', tx, row ? 10 : small ? 4 : wide ? 8 : 7, fn, 'gold', .5, sz + bump * .055);
  const step = row ? 46 : small ? 29 : wide ? 51 : 31, side = row ? 38 : small ? 24 : wide ? 43 : 31;
  const mid = (row ? 485 : center) + dx, y = row ? 28 : small ? 40 : wide ? 78 : 54;
  for (let i = 0; i < 5; i++) {
    const age = t - RATING_TIMES[i], lit = age >= -1e-9, x = mid + (i - 2) * step;
    const kick = lit ? 1 - ease.out(clamp(age / .21, 0, 1)) : 0;
    const d = Math.round(side * (1 + .36 * kick));
    if (lit) {
      q.globalAlpha = OPT.flash ? .46 + .42 * kick : .35;
      q.drawImage(AUX.gy, x - side, y - side, side * 2, side * 2);
      q.globalAlpha = 1;
    }
    q.drawImage(ratingIcon(lit), x - (d >> 1), y - (d >> 1), d, d);
    if (lit && OPT.flash) {
      const glint = Math.max(kick, 1 - Math.abs(t - 1.01 - i * .085) * 9);
      const a = Math.round(side * glint * .28), gx = x + Math.round(side * .23), gy = y - Math.round(side * .18);
      if (a > 0) {
        q.fillStyle = '#fffde7'; q.fillRect(gx - a, gy, 2 * a + 1, 1); q.fillRect(gx, gy - a, 1, 2 * a + 1);
        q.fillRect(gx - (a >> 2), gy - (a >> 2), (a >> 2) * 2 + 1, (a >> 2) * 2 + 1);
      }
    }
  }
  q.restore();
}
