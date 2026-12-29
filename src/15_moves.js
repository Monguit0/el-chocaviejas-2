/* ============================================================
   MOVIDAS: salto, súper salto, rebote en autos, aplastón, trucos y willy
   ============================================================ */
const JUMP = 10, SUPER = 13.8, GRAV = 21, SWEET = [.42, .82];
// [nombre, duración, puntos, pose, movimiento]
const TRK = {
  flip: ['MORTAL', .56, 1000, 'jump', 'back'], front: ['MORTAL ADELANTE', .6, 1200, 'jump', 'front'], spin: ['TROMPO AÉREO', .5, 800, 'jump', 'spin'], whip: ['COLETAZO', .56, 1300, 'whip', 'whip'], super: ['SUPERMAN', .44, 700, 'super', 'sway'], nohands: ['SIN MANOS', .4, 600, 'nohands', 'sway'],
  mate: ['MATE AÉREO', .6, 1500, 'mate', 'sway'], cannon: ['BOMBITA', .58, 1400, 'cannon', 'back'], selfie: ['SELFIE', .55, 1500, 'selfie', 'sway'], split: ['ESPAGAT', .5, 1200, 'split', 'sway'], hand: ['PARADO DE MANOS', .66, 2000, 'hand', 'sway'], surf: ['SURFISTA', .55, 1600, 'surf', 'surf'], nap: ['SIESTITA', .7, 2200, 'nap', 'sway']
};
// botón (0 golpe, 1 ítem) x dirección (neutro, lado, arriba): repetir la misma entrada va alternando
const TGR = [[['flip', 'front'], ['spin', 'whip'], ['super', 'nohands']], [['mate', 'cannon'], ['selfie', 'split'], ['hand', 'surf', 'nap']]];
const BUB = {
  pana: ['¡CHAU, PANA!', '¡EPA!', '¡TODO FINO!'], rappi: ['¡PERMISO, MI PANA!', '¡VOY CON LA PIZZA!', '¡VÁMONOS, PUES!'], james: ['ENCANTADO...', '¿UNA BANANITA?', 'ADIEU'],
  norma: ['¡CORRETE, NENE!', '¡A DORMIR!', '¡MALEDUCADO!'], yesi: ['¡CHAU, GIL!', '¡COMÉ POLVO!', '¿TE DORMISTE?'], multa: ['¡CIRCULE!', '¡INFRACCIÓN!', '¡DOCUMENTOS!']
};
function bubble(r, s) {
  if (!s && r.ch === 'rappi' && (r.ext > 5 || r.bubT > 0 && (r.bub === TIP_LINE || r.ext > 0))) return;
  r.bub = s || pick(BUB[r.ch]); r.bubT = 1.6; r.panT = .75;
}

function doJump(r) {
  const sup = r.pitch > .3; r.jb = 0; r.vy = (sup ? SUPER : JUMP) * (r.C.jmp || 1); r.y = .05; r.airT = 0; r.tn = 0; r.chain = 0; r.jsup = sup; r.jmp = 1; r.slam = 0; r.atk = 0; r.stat.brincos = (r.stat.brincos || 0) + 1;
  if (sup) { say(r, '¡SÚPER SALTO!', 'ice'); combo(r); score(r, 400); shake(r, .3); hitFx(r.z, r.x, .3, 1, 3, r.v); }
  r.pitch = 0; r.pv = 0; sfx('jump', r, sup ? 1 : .8, sup ? .8 : rnd(1, 1.15)); dust(r, sup ? 5 : 2);
}
// próximo auto alineado: el rebote se calcula solo para caer justo encima
function nextCar(r, not) { let b = null, bd = 1e9; for (const c of G.carsNear(r.z, 135, 0)) { const d = c.z - r.z; if (c === not || c.dead > G.t || c.big || d < 26 || d > 125 || Math.abs(c.x - r.x) > 2.6) continue; if (d < bd) { bd = d; b = c; } } return b; }
function bounce(r, c) {
  r.chain = (r.chain || 0) + 1; const n = r.chain, nx = nextCar(r, c), T = nx ? (nx.z - r.z) / (r.v + CARV) : 0; r.y = CARD[c.s] * 1.15; r.vy = nx ? clamp(GRAV / 2 * T, 7.2, 14) : 9.6; r.jmp = 0; r.airT = 0; r.near.set(c, G.t); r.stat.reb = Math.max(r.stat.reb || 0, n); r.stat.saltos++; r.nx = nx;
  const sl = r.slam; r.slam = 0; c.hitT = .5; c.sq = .4;
  if (sl) { blowCar(r, c); score(r, 1800, '¡APLASTADO!', 'fire'); say(r, '¡APLASTADO!', 'fire'); vo('aplastado', r); }
  else { score(r, 700 * n, n > 1 ? '¡REBOTE x' + n + '!' : '¡REBOTE!', n > 2 ? 'pink' : 'green'); if (n > 1) say(r, ['', '', '¡DOBLE REBOTE!', '¡TRIPLE REBOTE!', '¡CUÁDRUPLE!'][n] || '¡IMPARABLE x' + n + '!', n > 2 ? 'pink' : 'green', n > 2); vo(['rebote', 'rebote', 'doble', 'triple', 'imparable'][Math.min(4, n)], r, n > 1 ? 1 : 0); }
  combo(r, 2); adren(r, 11 + n * 2); sfx('stomp', r, 1, .9 + n * .1); shake(r, .42); hitstop(r, .05); hitFx(c.z, c.x, CARD[c.s], 0, 3.4, r.v); spark(r, 12);
}
function blowCar(r, c) { part({ z: c.z + 1, x: c.x, y: .6, vx: rnd(-9, 9), vy: rnd(9, 14), vz: r.v * .9, g: 19, life: 1.7, sp: (c.big ? 'trucks.' : 'cars.') + c.s, size: CARD[c.s], vr: rnd(-7, 7) }); boom(c.z, c.x, .3, 4.6); debris(c.z, c.x, r.v * .7, ['tacho', 'gomas', 'cono'], 5); sfx('explosion', r); shake(r, .6); c.dead = G.t + 6; c.hitT = 1.2; }
function startTrick(r, set) {
  const bot = r.human < 0 || G.auto || G.demo, d = bot ? rint(0, 2) : r.in.up ? 2 : Math.abs(r.in.x) > .3 ? 1 : 0; if (bot) set = rnd() < .4 ? 1 : 0; const L = TGR[set][d], tg = r.tg || (r.tg = {}), key = set * 3 + d; tg[key] = tg[key] === undefined ? 0 : (tg[key] + 1) % L.length;
  r.trick = 1; r.trK = L[tg[key]]; r.trD = r.in.x < 0 ? -1 : 1; r.shotS = 0; sfx('nearmiss', r, .8, .8);
}
function endTrick(r) {
  const k = r.trK, t = TRK[k], u = r.tu || (r.tu = {}), n = u[k] = (u[k] || 0) + 1, js = r.js || (r.js = []), fresh = n === 1, ras = r.vy < 0 && r.y < 1.15; r.trick = 0; r.tn = (r.tn || 0) + 1; r.stat.trucos++; if (fresh) r.stat.dist = (r.stat.dist || 0) + 1; if (!js.includes(k)) js.push(k);
  const val = t[2] * r.tn * [1, 1, .8, .6, .45][Math.min(4, n)] * (ras ? 1.6 : 1) * (js.length > 1 ? 1 + js.length * .15 : 1); score(r, val, '¡' + t[0] + '!' + (r.tn > 1 ? ' x' + r.tn : ''), fresh ? 'pink' : 'green'); combo(r, 2); adren(r, fresh ? 14 : 10); if (r.human >= 0) SND.play('powerup', .4, 1 + r.tn * .15);
  if (ras) { say(r, '¡AL RAS!', 'fire'); vo('alras', r); r.turbo = Math.max(r.turbo, .8); } else if (r.tn === 3) { say(r, '¡TRES TRUCOS EN EL AIRE!', 'pink', 1); vo('locura', r, 1); sfx('crowd', r, .6); } else if (r.tn === 2) { say(r, '¡DOBLETE!', 'green'); if (rnd() < .6) vo('truco', r); }
  if (r.stat.dist === 13 && fresh) { say(r, '¡LOS 13 TRUCOS!', 'gold', 1); vo('leyenda', r, 2); score(r, 20000); }
}
function shockwave(r) {
  r.slam = 0; r.wave = 1; r.stat.slams = (r.stat.slams || 0) + 1; shake(r, .85); sfx('slam', r); hitstop(r, .06); dust(r, 8); spark(r, 16); hitFx(r.z, r.x, .4, 1, 5, r.v); let n = 0;
  for (const l of G.ladies) if (l.st !== 'fly' && l.z - r.z > -5 && l.z - r.z < 16 && Math.abs(l.x - r.x) < 8) { r.far = r.shk = 1; hitLady(r, l); r.far = r.shk = 0; n++; r.stat.viejas += 0; }
  for (const o of G.rs) if (o !== r && o.st !== 'crash' && Math.abs(o.z - r.z) < 13 && Math.abs(o.x - r.x) < 7 && o.y < 1) { o.stun = .6; o.vx += sgn(o.x - r.x) * 13; o.v *= .75; hurt(o, 28, r); n += 2; pop(o, '¡TERREMOTO!', 'red'); }
  for (const c of G.carsNear(r.z, 13, 3)) if (!(c.dead > G.t) && Math.abs(c.x - r.x) < 2.2) { blowCar(r, c); n += 2; }
  score(r, 300 + 500 * n, n ? '¡TERREMOTO x' + n + '!' : '¡CULAZO!', 'fire'); if (n) { combo(r, n); adren(r, 5 * n); } r.vy = 0; r.v *= .94;
}
// salto, vuelo y aterrizaje. Devuelve true si se estroló
function stepAir(r, I) {
  if (I.pj) r.jb = .15; const air = r.y > .02;
  if (r.jb > 0 && !air && r.vy <= 0 && r.stun <= 0 && !(r.landT > 0) && !r.done) doJump(r);
  if (!(r.y > .02 || r.vy > 0)) return;
  if (r.jmp && !r.jsup && !I.j && r.vy > 4.6) r.vy = 4.6; // salto corto si soltás
  if (I.pd && r.y > .5 && !r.slam && !r.trick) { r.slam = 1; r.vy = -34; sfx('nearmiss', r, 1, .5); }
  r.y += r.vy * DT; r.vy -= GRAV * DT; r.airT = (r.airT || 0) + DT;
  if (r.vy < 0 && !r.slam) for (const c of G.carsNear(r.z, 60, 0)) if (!c.big && Math.abs(c.x - r.x) < 1.9 && c.z > r.z) { r.x += clamp(c.x - r.x, -1, 1) * 2.6 * DT; break; }
  if (r.trick > 0) { const t = TRK[r.trK]; r.trick -= DT / t[1]; if (r.trK === 'selfie' && r.trick < .5 && !r.shotS) { r.shotS = 1; hitFx(r.z, r.x + .5, r.y + 1.4, 3, 1.6, r.v); if (r.human >= 0) SND.play('tick', 1); } if (r.trick <= 0) endTrick(r); }
  if (r.y > 0) return;
  r.y = 0; const v0 = r.vy; r.vy = 0;
  if (r.slam) { shockwave(r); r.js = null; r.tn = 0; r.landT = .22; r.trick = 0; r.chain = 0; return; }
  if (r.trick > .3) { say(r, '¡MAL ATERRIZAJE!', 'red'); r.trick = 0; crash(r, 'trick'); return true; }
  r.trick = 0; r.landT = .06; dust(r, 4); shake(r, clamp(-v0 * .03, .1, .45)); sfx('punch', r, .45, .8); if (r.airT > 1.05) { score(r, 300, '¡VUELO ' + (r.airT * r.v | 0) + 'M!', 'ice'); adren(r, 6); }
  if (r.tn > 0) { r.turbo = Math.max(r.turbo, .55 + r.tn * .15); }
  if (I.up && r.human >= 0) { r.pitch = .46; r.pv = .1; pop(r, '¡ENGANCHASTE WILLY!', 'green'); combo(r); } r.airT = 0; r.tn = 0; r.chain = 0; r.js = null;
}
// willy: péndulo inestable. Arriba levanta, abajo baja, y hay una zona dulce
function stepWheelie(r, I) {
  const R = G, C = r.C, air = r.y > .02, hum = r.human >= 0 && !R.demo && !R.auto; r.pv = r.pv || 0;
  if (!air && r.stun <= 0 && r.v > 16 && !r.done && (I.up || r.pitch > .02)) {
    if (I.up && r.pitch < .4) { if (r.pitch < .05) { sfx('turbo', r, .3, 1.7); dust(r); } r.pitch += 2.1 * DT; r.pv = .28; }
    else { const a = (I.up ? .95 : I.dn ? -4.2 : -1.25) + (r.pitch - .6) * 1.5; r.pv = (r.pv + a * DT) * Math.pow(.13, DT); r.pitch += r.pv * DT; }
    if (r.pitch < 0) { r.pitch = 0; r.pv = 0; }
  } else { r.pitch = Math.max(0, r.pitch - 3 * DT); r.pv = 0; }
  if (r.pitch > .12 && !air) {
    r.wT += DT; r.stat.willy += DT; r.stat.wmax = Math.max(r.stat.wmax || 0, r.wT); const sw = r.pitch > SWEET[0] && r.pitch < SWEET[1], k = (C.wly || 1) * (sw ? 1.6 : .7); adren(r, 9 * k * DT); r.wA = (r.wA || 0) + 420 * k * (1 + r.wT * .25) * DT; if (r.wA > 50) { r.score += Math.round(r.wA * r.mult * (r.human < 0 ? .5 : 1)); r.wA = 0; }
    const ST = [[1.5, '¡WILLY!', 'willy', 'green', 1], [3, '¡WILLAZO!', 'willazo', 'ice', 2], [5, '¡REY DEL WILLY!', 'rey', 'gold', 3], [8, '¡WILLY DE LEYENDA!', 'leyenda', 'pink', 5], [12, '¡WILLY ETERNO!', 'imparable', 'pink', 8]], s = ST[r.wP || 0];
    if (s && r.wT > s[0]) { r.wP = (r.wP || 0) + 1; score(r, 800 * s[4], s[1], s[3]); combo(r, s[4]); if (s[4] > 1) say(r, s[1], s[3], s[4] > 2); vo(s[2], r, 1); }
    if (rnd() < .35) spark(r, 1, 0, '#ffb04a'); if (r.pitch > .84 && hum && (R.t * 9 | 0) !== r.wb) { r.wb = R.t * 9 | 0; if (r.wb & 1) SND.play('tick', 1); }
    if (r.pitch > 1.02) { if (hum && r.ext <= 0 && OPT.diff > 0) { say(r, '¡TE FUISTE DE ESPALDA!', 'red'); crash(r, 'willy'); return true; } r.pitch = .97; r.pv = Math.min(r.pv, 0); }
  } else {
    if (r.ch === 'yesi' && r.wT >= .55 && !air && !r.done) SND.rider(r, 'willy');
    if (r.wT > 1.5) { pop(r, 'WILLY DE ' + r.wT.toFixed(1) + ' S', 'gold'); sfx('punch', r, .3, .9); } r.wT = 0; r.wP = 0; }
}
