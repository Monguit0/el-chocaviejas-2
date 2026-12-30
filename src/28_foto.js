/* ============================================================
   FOTOMULTA: homenaje al acta del primer Choca Viejas. Puro bonus
   ============================================================ */
const FM_TXT = ['ELLA BIEN, PAPAS NO', 'YA TIENE ABOGADO', 'DEBÉS 12 HUEVOS', 'SALISTE RE LINDO', '60 HS CON JUBILADOS', 'LA ABUELA APELA', 'FOTO PARA EL LIVING', 'SIN DERECHO A SOPA', 'PAGÁS EN EMPANADAS', 'EL NIETO ES BOXEADOR'];
const SHOT = .2; // segundos hasta el clic: la vieja ya está en el aire
const plate = () => { const L = () => 'ABCDEFGHJKLMNPRSTUVWXYZ'[rint(0, 22)]; return L() + L() + ' ' + rint(100, 999) + ' ' + L() + L(); };
function fotomulta(r, l) {
  const v = view(r); if (!v || G.demo || (r.far && !r.shk)) return; const top = r.v >= VMAX * r.C.top * .985 || r.turbo > 0;
  const w = r.ext > 0 ? ['EN ÉXTASIS', 6000] : r.shk ? ['APLASTÓN', 4000] : r.trick > 0 ? [TRK[r.trK][0], 5000] : r.pitch > .3 ? ['EN WILLY', 3500] : top ? ['A FONDO', 2500] : null; if (!w) return;
  const wait = w[0] === 'A FONDO' ? 7 : 4; if (r.fmT !== undefined && G.t - r.fmT < wait) return; r.fmT = G.t; r.stat.fotos = (r.stat.fotos || 0) + 1;
  l.pose = .42; v.fm = { l, t: 0, why: w[0], pts: w[1], kmh: Math.round(r.v * 3.6), txt: pick(FM_TXT), pl: r.plate || (r.plate = plate()), n: r.stat.fotos };
  r.score += w[1]; adren(r, 8); sfx('foto', r); if (r.stat.fotos === 1 || rnd() < .3) vo('foto', r, 1);
}
// arma la tarjeta una sola vez, con la imagen real del choque
function fmCard(v) {
  const f = v.fm, r = v.r, sm = v.h < 200, md = v.w < 400, PW = sm ? 84 : md ? 112 : 152, PH = sm ? 50 : md ? 72 : 94, tx = sm ? 13 : md ? 38 : 53, [c, q] = mkc(PW + 10, PH + tx + 5);
  q.fillStyle = '#0b0820'; q.fillRect(0, 0, c.width, c.height); q.fillStyle = '#f4efdd'; q.fillRect(1, 1, c.width - 2, c.height - 2); q.fillStyle = '#ddd3b8'; for (let y = PH + 12; y < c.height - 2; y += 12) q.fillRect(2, y, c.width - 4, 1);
  // encuadre cerrado: vieja a la izquierda, corredor a la derecha
  const p = v.proj(r.z, r.x, r.y) || { x: v.w / 2, y: v.h * .9, s: v.k }, W1 = Math.min(v.w, 5.5 * p.s), H1 = W1 * PH / PW, X = clamp(p.x - .72 * p.s - W1 / 2, 0, v.w - W1), Y = clamp(p.y + .3 * p.s - H1, 0, v.h - H1); q.fillStyle = '#0b0820'; q.fillRect(4, 4, PW + 2, PH + 2); q.imageSmoothingEnabled = true; q.drawImage(v.c, X, Y, W1, H1, 5, 5, PW, PH); q.imageSmoothingEnabled = false;
  q.fillStyle = 'rgba(255,236,190,.14)'; q.fillRect(5, 5, PW, PH); q.fillStyle = 'rgba(11,8,32,.72)'; q.fillRect(5, PH - 6, PW, 11); text(q, sm ? f.kmh + ' KM/H' : f.kmh + ' KM/H' + (md ? '' : '  ' + f.pl), 8, PH - 4, 'p8', 'gold');
  q.fillStyle = '#fff'; for (const [x, y, a, b] of [[9, 9, 1, 1], [PW, 9, -1, 1]]) { q.fillRect(a > 0 ? x : x - 7, y, 8, 1); q.fillRect(x, y, 1, 7); }
  if (sm) text(q, 'FOTOMULTA', c.width / 2, PH + 8, 'p8', 'black', .5); else { text(q, md ? 'FOTOMULTA' : 'CHOCASTE UNA VIEJA', c.width / 2, PH + 13, 'p8', 'black', .5); text(q, f.why, c.width / 2, PH + (md ? 25 : 26), 'p8', 'black', .5, Math.min(1, (PW + 2) / textW(f.why, 'p8'))); if (!md) text(q, f.txt, c.width / 2, PH + 39, 'p8', 'black', .5, Math.min(1, (PW + 2) / textW(f.txt, 'p8'))); }
  return c;
}
function drawFoto(v) { // antes del dibujo normal: una sola pasada extra, en el cuadro del flash
  const f = v.fm; if (!f || f.img || f.t < SHOT) return; const P = G.parts;
  // foto posada: misma escena, sin estallidos, con la vieja en primer plano. Después todo vuelve a su lugar
  const l = f.l, r = v.r, L0 = { st: l.st, x: l.x, y: l.y, z: l.z, rot: l.rot }, sh = v.sh, fl = r.flash, iv = r.inv, bb = r.bubT; G.parts = []; v.sh = [0, 0]; r.flash = 0; r.inv = 0; r.bubT = 0; Object.assign(l, { st: 'fly', x: r.x - 1.75, y: r.y + .55 + rnd(.35), z: r.z + .35, rot: rnd(-.5, .5) });
  for (const [k, x, y] of [['verdura', -.7, 2.5], ['banana', -2.9, 2.3], ['sandia', -3, .7]]) G.parts.push({ z: r.z + .5, x: r.x + x, y: r.y + y, life: 9, t: 1, size: .5, rot: rnd(6), sp: 'items.' + k });
  v.render(true); f.img = fmCard(v); G.parts = P; v.sh = sh; r.flash = fl; r.inv = iv; r.bubT = bb; Object.assign(l, L0);
}
function drawFotoCard(v) {
  const f = v.fm, q = v.g; if (!f || !f.img) return; const t = f.t - SHOT, sm = v.h < 200, md = v.w < 400, c = f.img, D = 2.7;
  if (t < .1) { q.fillStyle = `rgba(255,255,255,${(OPT.flash ? .8 : .22) * (1 - t / .1)})`; q.fillRect(0, 0, v.w, v.h); }
  const k = ease.out(clamp(t / .3, 0, 1)), o = ease.in(clamp((t - D + .35) / .35, 0, 1)), hx = 10 + c.width / 2, hy = (sm ? 90 : md ? 156 : 106) + c.height / 2, x = lerp(v.w / 2, hx, k) - o * (c.width + 40), y = lerp(v.h * .46, hy, k), s = lerp(1.7, 1, k), rot = lerp(.14, -.055, k) + (t > .55 && t < .7 ? Math.sin(t * 90) * .02 : 0);
  q.save(); q.translate(x, y); q.rotate(rot); q.scale(s, s); q.fillStyle = 'rgba(8,2,24,.45)'; q.fillRect(-c.width / 2 + 4, -c.height / 2 + 5, c.width, c.height); q.drawImage(c, -c.width / 2, -c.height / 2);
  if (t > .5) { if (!f.st) { f.st = 1; SND.play('punch', .7, .8); } const e = lerp(2.6, 1, ease.out(clamp((t - .5) / .1, 0, 1))), a = sm ? 'MULTA' : 'DENUNCIA', b = 'GRAVE', sw = textW(a, 'p8') + 12, sh = sm ? 14 : 25; q.translate(c.width / 2 - sw / 2 + 8, -c.height / 2 + (sm ? 4 : 8)); q.rotate(.17); q.scale(e, e); q.fillStyle = '#f4efdd'; q.fillRect(-sw / 2 - 2, -sh / 2 - 2, sw + 4, sh + 4); q.fillStyle = '#c02c2c'; q.fillRect(-sw / 2, -sh / 2, sw, sh); q.fillStyle = '#ffb0a0'; q.fillRect(-sw / 2 + 2, -sh / 2 + 2, sw - 4, 1); q.fillRect(-sw / 2 + 2, sh / 2 - 3, sw - 4, 1); text(q, a, 0, sm ? -3 : -8, 'p8', 'white', .5); if (!sm) text(q, b, 0, 2, 'p8', 'white', .5); }
  q.restore();
  if (t > .62 && t < D - .3) { const z = 1 + Math.max(0, .8 - t) * 3; text(q, 'BONUS +' + f.pts, x, sm ? y - c.height / 2 - 10 : y + c.height / 2 + 8, sm || md ? 'p8' : 'b14', 'gold', .5, z); }
  if (t > D) v.fm = null;
}
