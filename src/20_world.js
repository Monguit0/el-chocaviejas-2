/* ============================================================
   MUNDO: física, combate, viejas, ítems, éxtasis, bots
   ============================================================ */
const CHARS = {
  pana: { name: 'PANA', full: 'PANA', bio: 'NUTRIA DE RÍO, ALMA DE BARRIO', top: 1.0, acc: 1.0, hnd: 1.0, pow: 1.0, hp: 100, adr: 1.05, col: '#b05aff', sp: 'BAFLE SÍSMICO', spd: 'ONDA QUE VUELA RIVALES Y VIEJAS', st: [4, 3, 3, 3], win: '¡TODO FINO, MI PANA! NUTRÍ A TODOS', lose: '¿NO TENÉS UN PESCADITO, PANA?' },
  rappi: { name: 'YONAIKER', full: 'YONAIKER', bio: 'DE CARACAS AL BARRIO, PIZZA EN MANO', top: .985, acc: 1.3, hnd: 1.12, pow: .85, hp: 90, adr: 1.0, col: '#ff7a1a', sp: '5 ESTRELLAS', spd: 'RÁFAGA DE PIZZAS TELEDIRIGIDAS', st: [3, 5, 4, 2], win: '¡CINCO ESTRELLAS, POR FAVOR!', lose: 'PEDIDO CANCELADO...' },
  james: { name: 'JAMES', full: 'JAMES ENSALADA DU FRUTA', bio: 'AGENTE 0,07 KM/H... O NO', top: .97, acc: 1.15, hnd: 1.34, pow: .85, hp: 90, adr: 1.4, col: '#ffe14a', sp: 'ENSALADA DU FRUTA', spd: 'LLUVIA DE FRUTA PARA TODOS LADOS', st: [2, 4, 5, 2], win: 'AGITADO, NO LICUADO.', lose: 'ME HICIERON JUGO...', bici: 1 },
  norma: { name: 'NORMA', full: 'DOÑA NORMA', bio: 'JUBILADA. NO RETIRADA', top: .99, acc: .95, hnd: .92, pow: 1.35, hp: 130, adr: 1.0, col: '#ff4f7a', sp: 'CENTRO DE JUBILADAS', spd: 'ESTAMPIDA SOBRE LOS DE ADELANTE', st: [3, 3, 2, 5], win: '¡A TOMAR LA SOPA, MOCOSOS!', lose: '¡AY, MIS RULEROS!' },
  yesi: { name: 'YESI', full: 'LA YESI', bio: 'REINA DEL WILLY', top: 1.02, acc: 1.05, hnd: 1.06, pow: .9, hp: 80, adr: .95, wly: 1.6, col: '#28e0d0', sp: 'WILLY INFERNAL', spd: 'MÁS VELOCIDAD Y RASTRO DE FUEGO', st: [5, 3, 4, 2], win: '¡COMÉ TIERRA, GIL!', lose: 'SE ME PINCHÓ EL GLOBO...' },
  multa: { name: 'MULTA', full: 'SARGENTO MULTA', bio: 'LA LEY VA A CONTRAMANO', top: 1.05, acc: .8, hnd: .84, pow: 1.4, hp: 145, adr: .9, col: '#4a8cff', sp: 'OPERATIVO SORPRESA', spd: 'FRENA A TODOS LOS DE ADELANTE', st: [5, 2, 1, 5], win: '¡MULTA PARA TODOS!', lose: 'ESTO VA AL ACTA...' }
};
const CK = Object.keys(CHARS);
const VMAX = 62, CARV = 15, RH = 1.95;
const ITEMS = { chancleta: 'CHANCLETA', banana: 'BANANA', sandia: 'SANDÍA', pizza: 'PIZZAS', gomas: 'PIQUETE', verdura: 'ESTAMPIDA' };
const CARD = { taxi: 1.55, fitito: 1.45, sedan: 1.5, pickup: 2.35, van: 2.1, lowrider: 1.4, police: 1.75, surf: 1.8, bus: 3.6, garbage: 3.7, cattle: 4.0, bus2: 3.6 };
const LADY = ['coca', 'tota', 'beba'];
let G = null; // carrera en curso

class Racer {
  constructor(ch, human, grid, name) {
    this.ch = ch; this.C = CHARS[ch]; this.col = 0; this.human = human; this.name = name || this.C.name; this.z = 46 - Math.floor(grid / 2) * 5 - (grid & 1) * 2; this.x = grid & 1 ? 2.2 : -2.2;
    if (grid % 4 > 1) this.x *= 2; this.y = 0; this.vy = 0; this.v = 0; this.vx = 0; this.lean = 0; this.st = 'ride'; this.t = 0; this.hp = this.C.hp; this.adr = 25; this.item = null; this.n = 0;
    this.score = 0; this.combo = 0; this.cT = 0; this.maxC = 0; this.turbo = 0; this.ext = 0; this.inv = 0; this.alc = 0; this.casco = 0; this.stun = 0; this.slow = 0; this.atk = 0; this.atkS = -1; this.atkK = 0; this.pitch = 0; this.trick = 0; this.drift = 0; this.draft = 0; this.wT = 0; this.sway = rnd(9); this.done = 0; this.place = grid + 1; this.lives = 3; this.flash = 0; this.bump = 0; this.multa = 0; this.lastA = null; this.near = new Map(); this.bronca = 0;
    this.wager = null; this.wagerUsed = false;
    this.stat = { casi: 0, viejas: 0, ko: 0, choques: 0, willy: 0, max: 0, coins: 0, extasis: 0, trucos: 0, saltos: 0, reb: 0, bondi: 0, wmax: 0, slams: 0, chuza: 0 };
    this.in = { x: 0, up: 0, dn: 0, a: 0, b: 0, c: 0, pa: 0, pb: 0, pc: 0 };
    this.ai = { tx: this.x, t: 0, skill: rnd(.75, 1), agg: rnd(.3, 1), itT: 2, wob: rnd(9), top: rnd(-.015, .02) };
  }
  get mult() { return Math.min(9, 1 + Math.floor(this.combo / 3)); }
  get alive() { return this.st !== 'crash'; }
}
const view = r => r.human >= 0 && G.views ? G.views[r.human] : null;
const say = (r, s, sty, big) => { const v = view(r); v && v.callout(s, sty, big); };
const pop = (r, s, sty) => { const v = view(r); v && v.pop(s, sty); };
const shake = (r, a) => { const v = view(r); if (v) v.trauma = Math.min(1, v.trauma + a); };
const sfx = (n, r, vol = 1, rate = 1) => { if (!G || G.demo && !G.demoSound) return; if (!r) return SND.play(n, vol, rate); if (r.human >= 0) return SND.play(n, vol, rate, r.human); let d = 1e9; for (const h of G.humans) d = Math.min(d, Math.abs(h.z - r.z)); if (d < 60) SND.play(n, vol * (1 - d / 60) * .6, rate); };
const vo = (n, r, p) => { if (G && G.demo) return; if (!r || r.human >= 0) SND.voice(n, p); };

function newRace(o) { // o:{def, players:[{ch,dev}], bots:[ch], mode, demo}
  const tr = buildTrack(o.def), R = { tr, mode: o.mode, demo: o.demo, t: 0, cd: 4.2, cdN: 4, state: 'cd', rs: [], parts: [], shots: [], drops: [], ladies: [], throwers: [], hs: 0, time: 0, fin: 0, views: [], o, slowmo: 1, slowT: 0 };
  G = R;
  const tot = o.players.length + o.bots.length; let slots = [...Array(tot).keys()];
  // los humanos largan atrás en campeonato: remontar es la gracia
  const order = [...o.bots.map(b => ({ ch: b, h: -1 })), ...o.players.map((p, i) => ({ ch: p.ch, h: i }))];
  if (o.mode === 'vs') order.sort(() => rnd() - .5);
  order.forEach((q, i) => { const r = new Racer(q.ch, q.h, i); r.id = i; if (q.h >= 0) { r.col = o.players[q.h].col || 0; paint(r.ch, r.col); } R.rs.push(r); });
  R.humans = R.rs.filter(r => r.human >= 0).sort((a, b) => a.human - b.human);
  if (!R.humans.length) R.focus = R.rs[R.rs.length - 2];
  for (const c of tr.cross) for (let i = 0; i < c.n; i++) R.ladies.push(mkLady(c.z + (i % 3) * 1.4 - 1.4, rnd(-9, 9), pick(LADY)));
  for (let z = 330; z < o.def.len - 60; z += rnd(120, 260)) R.throwers.push({ z, x: (rnd() < .5 ? -1 : 1) * 7.9, k: pick(LADY), t: 0, cd: 0 });
  for (const t of tr.objs) { t.off = 0; }
  if (o.mode === 'inf' && PROF.inf > 400) tr.gates.push({ z: PROF.inf, kind: 'record' }); if (o.mode === 'tut') { R.ladies = []; R.throwers = []; }
  R.rank = [...R.rs];
  return R;
}
const mkLady = (z, x, k, dir) => ({ z, x, y: 0, vx: 0, vy: 0, vz: 0, k, d: dir || (rnd() < .5 ? -1 : 1), sp: rnd(1.1, 2.4), st: 'walk', t: rnd(9), rot: 0, h: k === 'beba' ? 2.15 : k === 'tota' ? 1.95 : 1.8 });

/* ---------- partículas ---------- */
function part(o) { if (G.parts.length < 420) G.parts.push(Object.assign({ x: 0, y: 1, z: 0, vx: 0, vy: 0, vz: 0, g: 0, life: .5, t: 0, size: .4, rot: 0, vr: 0 }, o)); }
function boom(z, x, y, size = 3.4) { part({ z, x, y, vz: 0, life: .5, anim: ['fx.ex0', 'fx.ex1', 'fx.ex2', 'fx.ex3'], size }); }
function spark(r, n, side = 0, col = '#ffd24a') { for (let i = 0; i < n; i++) part({ z: r.z + rnd(-.3, .5), x: r.x + side * .5, y: rnd(.2, .9), vx: side * rnd(1, 7) + rnd(-2, 2), vy: rnd(1, 6), vz: r.v * rnd(.55, 1), g: 16, life: rnd(.2, .5), dot: col, size: rnd(.05, .13) }); }
function dust(r, n = 1, crashOwner) { for (let i = 0; i < n; i++) part({ crashOwner, z: r.z - .3, x: r.x + rnd(-.3, .3), y: .1, vz: r.v * .5, vy: rnd(.4, 1.4), life: .45, anim: ['fx.du0', 'fx.du1', 'fx.du2', 'fx.du3'], size: rnd(.7, 1.3) }); }
function debris(z, x, v, list, n, crashOwner) { for (let i = 0; i < n; i++) part({ crashOwner, z, x: x + rnd(-.5, .5), y: rnd(.6, 1.8), vx: rnd(-6, 6), vy: rnd(4, 11), vz: v * rnd(.4, 1.05), g: 20, life: rnd(.8, 1.4), sp: 'items.' + pick(list), size: rnd(.35, .6), rot: rnd(6), vr: rnd(-14, 14) }); }
function hitFx(z, x, y, k = 0, size = 2.2, v = 0) { part({ z: z - .2, x, y, vz: v, life: .2, sp: 'fx.hit' + k, size, grow: 1 }); }

/* ---------- puntaje, combo, adrenalina ---------- */
function score(r, pts, label, sty) { const p = Math.round(pts * r.mult * (r.human < 0 ? .5 : 1)); r.score += p; if (label) pop(r, label + ' +' + p, sty); else return p; }
function adren(r, a) { if (r.ext > 0) return; const b = r.adr; r.adr = clamp(r.adr + a * r.C.adr * (r.human < 0 ? .42 : 1), 0, 100); if (b < 100 && r.adr >= 100 && r.human >= 0) { say(r, '¡ÉXTASIS LISTO!', 'pink'); SND.play('powerup', .7); } }
function hitstop(r, t) { if (G.humans.length <= 1 && r.human >= 0) G.hs = Math.max(G.hs, t); }

// En las otras cámaras se ven los objetos y el polvo a su distancia real.
// El primer plano sólo aparece en la vista del piloto que chocó.
function startCrashFX(r, obstacle, from) {
  const source = obstacle || from;
  const dx = source ? r.x - source.x : r.vx;
  const side = dx < 0 ? -1 : 1;
  const heavy = !!obstacle?.big;
  r.crashFX = { frame: 0, side, heavy, fast: r.cv > 72, bounce: -1 };
  playCrashImpact(r, side, heavy);
}
function tickCrashFX(r) {
  const fx = r.crashFX;
  if (!fx) return;
  if (++fx.frame === 38) playCrashWheel(r, fx.side);
  if (fx.bounce >= 0) fx.bounce++;
}
function crash(r, why, from, obstacle) {
  if (r.st === 'crash' || r.inv > 0 || r.done) return;
  if (r.ext > 0) return;
  if (r.casco) { r.casco = 0; r.inv = 1.2; r.v *= .6; r.flash = .25; hitFx(r.z, r.x, 1.4, 1, 3, r.v); debris(r.z, r.x, r.v, ['casco'], 1); say(r, '¡TE SALVÓ EL CASCO!', 'ice'); sfx('punch', r); shake(r, .6); hitstop(r, .08); return; }
  resetStunts(r);
  r.st = 'crash'; r.t = 0; r.dur = 1.9; r.cv = r.v; r.cy = .5; r.cvy = 6 + r.v * .07; r.crot = 0; r.stat.choques++; r.pitch = 0; r.turbo = 0; r.atk = 0; r.trick = 0; r.y = 0; r.vy = 0; r.drift = 0;
  boom(r.z + .3, r.x, .1, 4.2); hitFx(r.z, r.x, 1.4, 3, 4.5, r.v * .3); debris(r.z, r.x, r.v * .5, r.ch === 'james' ? ['sandia', 'anana', 'banana', 'verdura'] : r.ch === 'rappi' ? ['pizza', 'pizza', 'tacho'] : ['tacho', 'cono', 'moneda'], 7, r); spark(r, 14);
  sfx('crash', r); sfx('explosion', r, .7); shake(r, 1); hitstop(r, .13);
  if (r.combo > 5) pop(r, 'COMBO PERDIDO', 'red'); breakCombo(r); r.adr = Math.max(0, r.adr - 18);
  if (from && from !== r) { r.venge = from; if (from.venge === r) { from.venge = null; score(from, 5000, '¡VENGANZA!', 'red'); vo('venganza', from, 1); from.stat.veng = 1; }
    from.stat.ko++; score(from, 2500, '¡KO A ' + r.name + '!', 'fire'); adren(from, 25); combo(from, 3); if (from.human >= 0) say(from, '¡KO!', 'fire', 1); }
  if (r.human >= 0) { startCrashFX(r, obstacle, from); SND.duck(.9); SND.rider(r, 'crash'); const v = view(r); v && (v.crashT = 1); }
  if (G.mode === 'inf') { r.lives--; if (r.lives <= 0) { r.dur = 2.4; } }
}
function hurt(r, dmg, from) { if (r.inv > 0 || r.st === 'crash' || r.ext > 0 || r.done) return false; r.hp -= dmg; r.flash = .15; r.hurtT = 1.2; if (r.hp <= 0) { r.hp = r.C.hp; crash(r, 'ko', from); return true; } return false; }

/* ---------- ataque ---------- */
function nearest(r, range = 4, filt) { let b = null, bd = 1e9; for (const o of G.rs) if (o !== r && o.st !== 'crash' && !o.done && (!filt || filt(o))) { const dz = Math.abs(o.z - r.z), dx = Math.abs(o.x - r.x); if (dz < range && dx < 3.6 && dz + dx < bd) { bd = dz + dx; b = o; } } return b; }
function startAtk(r) {
  if (r.atk > 0 || r.stun > 0) return; const o = nearest(r, 4.2); let s = o ? sgn(o.x - r.x) : r.in.x ? sgn(r.in.x) : r.atkS;
  if (!o && !r.in.x) { let bd = 1e9; for (const l of G.ladies) { const dz = l.z - r.z; if (dz > -2 && dz < 26 && l.st !== 'fly' && Math.abs(l.x - r.x) < bd && Math.abs(l.x - r.x) < 3.4) { bd = Math.abs(l.x - r.x); s = sgn(l.x - r.x); } } }
  r.atkS = s; r.atk = .34; r.atkK ^= 1; r.atkHit = 0; sfx('nearmiss', r, .5, 1.5);
}
function doAtk(r) {
  const s = r.atkS;
  if (r.atk > .24 || r.atk < .1) return;
  if (!r.atkHit) for (const o of G.rs) {
    if (o === r || o.st === 'crash' || o.inv > 0 || Math.abs(o.z - r.z) > 3.3 || Math.abs(o.y - r.y) > 1.6) continue; const dx = (o.x - r.x) * s; if (dx < -.4 || dx > 2.7) continue;
    r.atkHit = 1; const d = 26 * r.C.pow * (r.atkK ? 1.15 : 1); o.vx += s * (11 + 4 * r.C.pow); o.stun = .32; o.v *= .9; o.inv = Math.max(o.inv, .05); hitFx(o.z, (o.x + r.x) / 2 + s * .3, 1.35, r.atkK ? 0 : 2, 2.8, r.v); sfx('punch', r, 1, rnd(.9, 1.15)); sfx('punch', o, 1);
    shake(r, .32); shake(o, .55); hitstop(r, .07); score(r, 300, r.atkK ? '¡PATADÓN!' : '¡SOPAPO!', 'fire'); combo(r); adren(r, 10); o.lastA = r; o.lastT = 3; pop(o, '¡AUCH!', 'red'); const dead = hurt(o, d, r); if (!dead && o.item && rnd() < .5 && !r.item) { r.item = o.item; r.n = o.n; o.item = null; pop(r, '¡LE AFANASTE EL ÍTEM!', 'green'); }
    SND.rider(r, 'hit'); return;
  }
  for (const l of G.ladies) if (l.st !== 'fly' && l.st !== 'sit' && Math.abs(l.z - r.z) < 3.2) { const dx = (l.x - r.x) * s; if (dx > -.4 && dx < 2.5) { hitLady(r, l, 1); } }
}
function hitLady(r, l, kicked) {
  fotomulta(r, l);
  l.st = 'fly'; l.t = 0; l.vy = rnd(9, 14); l.vz = r.v * rnd(.75, 1.02); l.vx = kicked ? r.atkS * rnd(7, 12) : (l.x - r.x) * 3 + rnd(-4, 4); l.rot = 0; l.vr = rnd(6, 13) * (rnd() < .5 ? -1 : 1); l.y = .4; l.by = r;
  r.stat.viejas++; r.stat.chuza = Math.max(r.stat.chuza || 0, r.lt > 0 ? (r.ln || 0) + 1 : 1); r.bronca = Math.min(5, r.bronca + .34); if (r.far) { l.vz = r.v * .7; hitFx(l.z, l.x, 1.3, 3, 3); debris(l.z, l.x, 30, ['verdura', 'banana'], 2); sfx('trolley', r, .35, 1.2); score(r, 100); return; } if (r.ext <= 0 && r.ch !== 'norma' && !(r.pitch > .3)) r.v *= kicked ? .97 : .9; hitFx(l.z, l.x, 1.3, 3, 3, r.v * .6); debris(l.z, l.x, r.v * .8, ['verdura', 'verdura', 'banana', 'sandia', 'pizza'], 4); sfx('trolley', r, .9, rnd(.9, 1.2)); if (l.k === 'beba') sfx('poodle', r, .7);
  shake(r, .34); hitstop(r, .045); r.lt = r.lt > 0 ? r.lt : 0; r.ln = r.lt > 0 ? (r.ln || 0) + 1 : 1; r.lt = 1.6; combo(r); adren(r, 7);
  const L = ['', '¡VIEJAZO!', '¡DOBLE VIEJA!', '¡TRIPLE VIEJA!', '¡CHUZA!', '¡GERIÁTRICO!']; score(r, 500 * r.ln, L[Math.min(5, r.ln)], r.ln > 2 ? 'pink' : 'gold');
  if (r.ln === 3) { say(r, '¡CHUZA DE VIEJAS!', 'pink', 1); vo('strike', r); sfx('crowd', r, .7); } else if (r.human >= 0 && rnd() < .6) SND.voice('v' + pick([1, 2, 3, 4, 5, 6, 8]), 0);
}
function casi(r, o, gap) {
  const tight = gap < .55; r.stat.casi++; combo(r); adren(r, tight ? 15 : 9); score(r, tight ? 400 : 200, tight ? '¡POR UN PELO!' : '¡CASI CASI!', tight ? 'pink' : 'ice'); sfx('nearmiss', r, 1, rnd(.85, 1.2)); shake(r, tight ? .26 : .13); if (gap < .3 && G.humans.length === 1 && r.human >= 0) G.slowT = Math.max(G.slowT, .14); if (r.C.bici && rnd() < .35) sfx('bell', r, .8);
  const v = view(r); if (v) { v.zoomT = 1; if (tight && rnd() < .5) vo('uff', r); else if (rnd() < .18) vo('casi', r); }
}

/* ---------- ítems ---------- */
function giveItem(r) {
  if (r.item) { score(r, 200, 'CAJA', 'gold'); adren(r, 6); return; }
  const back = r.place / G.rs.length; let p = back < .3 ? ['banana', 'banana', 'gomas', 'sandia', 'chancleta'] : back < .7 ? ['chancleta', 'sandia', 'pizza', 'banana', 'chancleta'] : ['chancleta', 'pizza', 'verdura', 'verdura', 'sandia'];
  if (G.rs.length === 1) p = ['pizza', 'sandia', 'sandia']; r.item = pick(p); r.n = r.item === 'pizza' ? 3 : 1; r.itT = 1; sfx('pick', r, .8); if (r.human >= 0) pop(r, ITEMS[r.item] + '!', 'gold');
}
function ahead(r, n = 1) { const a = G.rs.filter(o => o !== r && o.z > r.z + 1 && !o.done && o.st !== 'crash').sort((p, q) => p.z - q.z); return n === 1 ? a[0] : a; }
function shot(o) { G.shots.push(Object.assign({ t: 0, life: 3.2, rot: 0, y: 1.1, vy: 0 }, o)); }
function useItem(r) {
  if (!r.item || r.stun > 0) return; const k = r.item; r.n--; if (r.n <= 0) r.item = null;
  const back = r.in.dn && k !== 'verdura';
  if (k === 'chancleta') shot({ k, by: r, z: r.z + 2, x: r.x, v: r.v + 46, tg: ahead(r) }), sfx('nearmiss', r, 1, .7);
  else if (k === 'pizza') shot({ k, by: r, z: r.z + 2, x: r.x, v: r.v + 60, tg: ahead(r), str: .6 }), sfx('nearmiss', r, .8, 1.3);
  else if (k === 'sandia') shot({ k, by: r, z: r.z + (back ? -2 : 2), x: r.x, v: back ? r.v * .2 : r.v + 34, vx: r.in.x * 5, y: .5, life: 4, bowl: 1 }), sfx('splat', r, .5, 1.4);
  else if (k === 'banana') G.drops.push({ k, z: r.z - 2.2, x: r.x, by: r, t: 0 }), sfx('splat', r, .5, 1.6);
  else if (k === 'gomas') { for (let i = -1; i < 2; i++) G.drops.push({ k, z: r.z - 3, x: clamp(r.x + i * 1.7, -6, 6), by: r, t: 0 }); sfx('explosion', r, .4, 1.5); say(r, '¡PIQUETE!', 'fire'); }
  else if (k === 'verdura') { for (const o of ahead(r, 9)) stampede(o.z + 55 + rnd(12), 6, r); say(r, '¡ESTAMPIDA!', 'pink'); sfx('whistle', r); }
}
function stampede(z, n, by, parade = false) { for (let i = 0; i < n; i++) { const l = mkLady(z + rnd(-5, 5), rnd(-9, 9), pick(LADY)); l.sp = rnd(3.5, 6.5); l.mad = by; l.parade = parade; l.tmp = 1; G.ladies.push(l); } }
// Se conserva la clave rappi para las partidas guardadas y las hojas de sprites.
const TIP_LINE = '¡Y LA PROPINA, MI PANA!';
// La barra, la estela y el globo final comparten los colores del poder.
const SUPER_STYLE = {
  pana:  { colors: ['#a842ff','#caff37','#fff','#932aff'], bar: ['#edffbb','#caff37','#952cf0'], text:'green', glow:'gp', pitch:.80, line:'¡Y ESO QUE ESTABA EN UNO!' },
  rappi: { colors: ['#ffd820','#fff','#ffd820','#ffd820'], bar: ['#fff8cd','#ffab16','#eb700b'], text:'pink', glow:'gy', pitch:1, line:TIP_LINE },
  james: { colors: ['#ffbf13','#96f726','#fff','#ff6a21'], bar: ['#fffac1','#ffb617','#93ed23'], text:'gold', glow:'gy', pitch:1.20, line:'¡CON PULPA Y TODO!' },
  norma: { colors: ['#ff51ac','#ffc6e5','#fff','#d92374'], bar: ['#ffe7f4','#ff62ad','#d92374'], text:'pink', glow:'gp', pitch:.88, line:'¡AL BINGO, CHICAS!' },
  yesi:  { colors: ['#26ffef','#ff198b','#fff','#0cedff'], bar: ['#ccfffa','#22ffec','#f81990'], text:'ice', glow:'gc', pitch:1.15, line:'¡LA DE ADELANTE NI LA USO!' },
  multa: { colors: ['#389cff','#ff274a','#fff','#2554ff'], bar: ['#e0f6ff','#49aaff','#e62047'], text:'ice', glow:'gc', pitch:.94, line:'¡FIRME ACÁ ABAJITO!' }
};
const RATING_TIMES = [.16, .34, .52, .70, .88];
const RATING_DURATION = 1.75;
const isFiveStarPizza = s => s.k === 'pizza' && s.str === 1 && s.by?.ch === 'rappi';

function startTurbo(r) {
  if (r.stun > 0) return;
  if (r.adr >= 100) {
    r.ext = 7; r.adr = 100; r.inv = .2; r.stat.extasis++; r.spT = 0; r.hp = r.C.hp; r.alc *= .3; score(r, 1000); sfx('extasis', r, .32); shake(r, .8); const v = view(r); if (v) { v.superT = RATING_DURATION; vo('extasis', r, 2); SND.rider(r, 'special'); if (G.humans.length === 1) G.slowT = .75; } hitstop(r, 0); SND.ext(1);
    if (r.ch === 'rappi') {
      for (let i = 0; i < 16; i++) part({ z: r.z, x: r.x, y: 1, vx: Math.cos(i / 16 * TAU) * 12, vy: Math.sin(i / 16 * TAU) * 12, vz: r.v, life: .5, size: .25, pizzaFX: 'star', vr: (i % 2 ? 1 : -1) * 5 });
    } else superBurst(r);
  } else if (r.adr >= 25 && r.turbo <= .2 && r.ext <= 0) { r.adr -= 25; r.turbo = 1.5; sfx('turbo', r, .9, SUPER_STYLE[r.ch].pitch * rnd(.95, 1.1)); shake(r, .3); for (let i = 0; i < 4; i++) dust(r); }
  else if (r.human >= 0 && r.ext <= 0 && r.turbo <= 0) { SND.play('no', .5); const v = view(r); v && (v.noT = .4); }
}
function special(r) { // pulso de la habilidad durante el éxtasis
  const c = r.ch;
  if (c === 'pana') { r.wave = 1; sfx('explosion', r, .8, .6); shake(r, .5); for (const o of G.rs) if (o !== r && Math.abs(o.z - r.z) < 38 && o.st !== 'crash' && o.ext <= 0) { o.v *= .6; o.vx += sgn(o.x - r.x) * 12; o.stun = .5; hitFx(o.z, o.x, 1.4, 1, 3, o.v); hurt(o, 22, r); score(r, 400, '¡BAFLAZO!', 'pink'); } for (const l of G.ladies) if (l.st !== 'fly' && l.z > r.z && l.z - r.z < 30) hitLady(r, l); return 2.2; }
  if (c === 'rappi') { const t = ahead(r); shot({ k: 'pizza', by: r, z: r.z + 2, x: r.x + rnd(-1, 1), v: r.v + 60, tg: t, str: 1 }); sfx('nearmiss', r, .62, 1.4); return .55; }
  if (c === 'james') { for (const s of [-1, 1]) shot({ k: pick(['sandia', 'anana']), by: r, z: r.z + 2, x: r.x + s, v: r.v + 36, vx: s * rnd(0, 6), y: .5, bowl: 1, fruitFX: 1, life: 3 }); shot({ k: 'anana', by: r, z: r.z - 2, x: r.x + rnd(-2, 2), v: r.v * .35, bowl: 1, fruitFX: 1, y: .5, life: 3 }); sfx('splat', r, .6, 1.3); return .7; }
  if (c === 'norma') { for (const o of ahead(r, 9).slice(0, 3)) stampede(o.z + 60, 5, r, true); sfx('whistle', r, .7); return 3; }
  if (c === 'yesi') { G.drops.push({ k: 'gomas', z: r.z - 3, x: r.x, by: r, t: 0, small: 1, life: 6 }); sfx('turbo', r, .3, 1.4); return .45; }
  if (c === 'multa') { sfx('siren', r, .7); let n = 0; for (const o of ahead(r, 9)) if (o.ext <= 0 && o.z - r.z < 400) { o.multa = 1.9; o.multaBy = r.id; n++; pop(o, '¡MULTA!', 'red'); } if (n) score(r, 300 * n, 'MULTADOS x' + n, 'ice'); return 3; }
  return 9;
}

/* ---------- bots ---------- */
function think(r) {
  const I = r.in, A = r.ai, t = G.t, diff = [.8, 1, 1.18][OPT.diff]; I.pa = I.pb = I.pc = I.pj = I.pd = 0; I.up = 0; I.dn = 0;
  if (r.st === 'crash') return; A.t -= DT;
  if (A.t <= 0) {
    A.t = .12 + (1 - A.skill) * .2; const look = r.v * 1.55 + 14, V = r.v + CARV; let best = 0, bc = 1e9;
    for (let i = -4; i <= 4; i++) {
      const x = i * 1.42; let c = Math.abs(x - r.x) * .5 + Math.abs(x) * .12;
      for (const k of G.carsNear(r.z, look * 1.3)) { const dz = k.z - r.z; if (dz < -3 || dz > look * 1.25) continue; const g = Math.abs(k.x - x); if (g < 2.0) c += (2.3 - g) * 60 * (1.4 - dz / (look * 1.3)); else if (g < 2.6) c -= 1.2 * A.agg; }
      for (const l of G.ladies) { const dz = l.z - r.z; if (dz > 0 && dz < 34 && l.st === 'walk' && Math.abs(l.x - x) < 1.1) c += r.ch === 'norma' ? -2 : 3 - A.agg * 5; }
      for (const o of G.objsNear(r.z, 50)) { const dz = o.z - r.z; if (dz < 0 || o.off > 0) continue; const g = Math.abs(o.x - x); if (g < 1.1) c += o.t === 'gomas' || o.t === 'barrier' || o.t === 'pothole' ? 30 : o.t === 'caja' && !r.item ? -9 : o.t === 'ramp' ? -6 : o.t === 'moneda' ? -1.5 : -2; }
      for (const d of G.drops) { const dz = d.z - r.z; if (dz > 0 && dz < 45 && Math.abs(d.x - x) < 1) c += 26; }
      if (Math.abs(x) > 6) c += 8; if (c < bc) { bc = c; best = x; }
    }
    const foe = nearest(r, 9); if (foe && rnd() < A.agg * .5 && bc < 12) best = foe.x - sgn(foe.x - r.x) * 1.3; A.tx = best + Math.sin(t * .7 + A.wob) * .3;
    if (foe && Math.abs(foe.z - r.z) < 3 && Math.abs(foe.x - r.x) < 2.5 && r.atk <= 0 && rnd() < .16 * A.agg * diff) I.pa = 1;
  }
  I.x = clamp((A.tx - r.x) * .9 - r.vx * .06, -1, 1);
  const lead = G.leadHuman, d = lead ? lead.z - r.z : 0; if (G.t > 4) { if (r.adr >= 100 && rnd() < .008 * diff) I.pb = 1; else if (r.adr > 45 && r.adr < 99 && r.turbo <= 0 && rnd() < (.003 + (d > 30 ? .006 : 0)) * diff) I.pb = 1; }
  I.j = 1; if (r.y < .05 && r.stun <= 0) {
    for (const c of G.carsNear(r.z, 45, 0)) { const T = (c.z - r.z) / (r.v + CARV); if (T < .16 || T > .36 || Math.abs(c.x - r.x) > 1.35 || c.dead > t) continue; if (c.big && r.pitch < .3) continue; const luck = mod(c.z0 * 7.3 + r.id * 3.7, 1); if (luck < .55 + A.skill * .35 * diff) I.pj = 1; }
    for (const o of G.objsNear(r.z, 24, 0)) if ((o.t === 'barrier' || o.t === 'gomas') && !(o.off > 0) && Math.abs(o.x - r.x) < 1.2 && o.z - r.z > 5 && o.z - r.z < 20 && rnd() < .2) I.pj = 1;
    for (const d of G.drops) if (Math.abs(d.x - r.x) < 1 && d.z - r.z > 5 && d.z - r.z < 18 && rnd() < .1 * diff) I.pj = 1;
  } else if (r.vy > 6.5 && !r.trick && rnd() < .05) I.pa = 1;
  if (r.item) { A.itT -= DT; if (A.itT <= 0) { A.itT = rnd(1.5, 5) / diff; const f = ahead(r); if (r.item === 'banana' || r.item === 'gomas' || r.item === 'verdura' || (f && f.z - r.z < 110)) I.pc = 1; } }
  if (!(A.wly > 0) && rnd() < (r.ch === 'yesi' ? .008 : .0015)) A.wly = rnd(1.2, r.ch === 'yesi' ? 5 : 2.6); if (A.wly > 0) { A.wly -= DT; I.up = r.pitch < .55 ? 1 : 0; }
}

/* ---------- paso de simulación ---------- */
function stepRace() {
  const R = G;
  // Las chispas siguen durante la pausa de impacto, pero no en la pausa del menú.
  if (R.hs > 0) {
    R.hs -= DT;
    for (const r of R.humans) tickCrashFX(r);
    return;
  }
  if (R.slowT > 0) { R.slowT -= DT; if ((R.sk = !R.sk)) return; }
  for (const r of R.humans) tickCrashFX(r);
  R.t += DT; const tr = R.tr, L = tr.L;
  R.leadHuman = R.humans.length ? R.humans.reduce((a, b) => a.z > b.z ? a : b) : null;
  if (R.state === 'cd') { R.cd -= DT; const n = Math.ceil(R.cd - .6); if (n !== R.cdN && n >= 0 && n <= 3) { R.cdN = n; if (!R.demo) { SND.play(n ? 'beep' : 'go', .9); vo(['ya', 'uno', 'dos', 'tres'][n], null, 2); } if (n === 0) { R.state = 'run'; R.goT = 1.1; for (const r of R.rs) { if (r.human >= 0 && r.rev > .55 && r.rev < .95) { r.v = 40; r.turbo = 1.2; say(r, '¡LARGADA PERFECTA!', 'gold'); sfx('turbo', r); score(r, 1000); } else r.v = 8; } } } }
  else R.time += DT; R.goT = Math.max(0, (R.goT || 0) - DT);
  // tráfico
  const cars = R.cars || (R.cars = tr.rows.map(c => Object.assign({}, c)));
  for (const c of cars) { c.z = mod(c.z0 - CARV * R.t, L); c.px = c.x; c.x = tr.rows[c.i ?? (c.i = cars.indexOf(c))].x + (c.sw ? Math.sin(R.t * 1.4 + c.ph) * c.sw : 0); if (c.hitT > 0) c.hitT -= DT; if (c.sq > 0) c.sq -= .72 * DT; }
  if (!R.carS || R.t - R.carT > .25) { R.carS = [...cars].sort((a, b) => a.z - b.z); R.carT = R.t; }
  if (!R.carsNear) {
    R.carsNear = (z, d, bk = 8) => { const a = R.carS; let lo = 0, hi = a.length; while (lo < hi) { const m = lo + hi >> 1; a[m].z < z - bk - 5 ? lo = m + 1 : hi = m; } const o = []; for (; lo < a.length && a[lo].z < z + d; lo++) if (a[lo].z > z - bk) o.push(a[lo]); return o; };
    R.objsNear = (z, d, bk = 4) => { const a = tr.objs; let lo = 0, hi = a.length; while (lo < hi) { const m = lo + hi >> 1; a[m].z < z - bk ? lo = m + 1 : hi = m; } const o = []; for (; lo < a.length && a[lo].z < z + d; lo++) o.push(a[lo]); return o; };
  }
  for (const r of R.rs) stepRacer(r);
  // pisar cabezas y pegar con la rueda levantada
  for (const a of R.rs) for (const b of R.rs) { if (a === b || a.st === 'crash' || b.st === 'crash' || a.done || b.done) continue; const dz = b.z - a.z, dx = Math.abs(a.x - b.x);
    if (a.vy < 0 && a.y > b.y + .7 && a.y < b.y + 2.4 && Math.abs(dz) < 2 && dx < 1.2) { a.y = b.y + 2; a.vy = 9.5; a.slam = 0; a.jmp = 0; b.stun = .7; b.v *= .6; score(a, 1500, '¡PISOTÓN A ' + b.name + '!', 'pink'); combo(a, 3); adren(a, 18); sfx('stomp', a); sfx('punch', b); shake(a, .5); shake(b, .8); hitstop(a, .08); hitFx(b.z, b.x, 1.8, 3, 3.4, b.v); hurt(b, 48, a); }
    else if (a.pitch > .3 && dz > -.5 && dz < 2.4 && dx < 1.05 && Math.abs(a.y - b.y) < .8 && !a.bump) { a.bump = .5; b.bump = .5; b.stun = .5; b.vx += sgn(b.x - a.x || rnd() - .5) * 12; b.v = Math.min(b.v * .8, a.v * .85); score(a, 700, '¡RUEDAZO!', 'fire'); combo(a, 2); adren(a, 12); sfx('punch', a); shake(a, .4); shake(b, .6); hitstop(a, .06); hitFx(b.z, b.x, 1.3, 2, 3, b.v); hurt(b, 26, a); } }
  // choques entre corredores
  for (let i = 0; i < R.rs.length; i++) for (let j = i + 1; j < R.rs.length; j++) { const a = R.rs[i], b = R.rs[j]; if (a.st === 'crash' || b.st === 'crash' || a.done || b.done) continue; const dz = a.z - b.z, dx = a.x - b.x; if (Math.abs(dz) < 1.7 && Math.abs(dx) < .95 && Math.abs(a.y - b.y) < 1.2) { const s = dx < 0 ? -1 : 1; const ma = a.ext > 0 ? 9 : a.C.pow, mb = b.ext > 0 ? 9 : b.C.pow, k = 6.5; a.vx += s * k * mb / (ma + mb) * 1.6; b.vx -= s * k * ma / (ma + mb) * 1.6; a.x += s * .06; b.x -= s * .06; if (a.ext > 0 && b.ext <= 0) { hurt(b, 60, a); b.stun = .4; } if (b.ext > 0 && a.ext <= 0) { hurt(a, 60, b); a.stun = .4; } if (!a.bump && !b.bump) { spark(a, 5, -s); sfx('punch', a, .5, 1.6); shake(a, .16); shake(b, .16); } a.bump = b.bump = .25; } }
  stepLadies(); stepShots();
  for (const r of R.humans) stepWager(r);
  if (R.mode === 'tut') stepTut(); else stepMissions();
  for (let i = R.parts.length - 1; i >= 0; i--) { const p = R.parts[i]; p.t += DT; if (p.t >= p.life) { R.parts[i] = R.parts[R.parts.length - 1]; R.parts.pop(); continue; } p.x += p.vx * DT; p.y += p.vy * DT; p.z += p.vz * DT; p.vy -= p.g * DT; p.rot += p.vr * DT; if (p.g && p.y < .1) { p.y = .1; p.vy *= -.45; p.vx *= .6; p.vz *= .7; } }
  // posiciones
  if (R.mode !== 'inf') { const rk = [...R.rs].sort((a, b) => (a.done && b.done) ? a.done - b.done : a.done ? -1 : b.done ? 1 : b.z - a.z); rk.forEach((r, i) => { const p = i + 1; if (R.time > 3 && p < r.place && r.human >= 0 && !r.done) { const o = R.rank[p - 1]; const ps = rk[i + 1]; pop(r, 'PASASTE A ' + (ps || r).name, 'green'); adren(r, 6); if (ps && Math.abs(ps.z - r.z) < 15 && r.y < .1 && r.atk <= 0) { bubble(r); if (p > 1) SND.rider(r, r.ch === 'multa' && ps.pitch > .3 ? 'willy' : 'pass'); } if (p === 1) { say(r, '¡PRIMERO!', 'gold', 1); vo('primero', r); } } if (R.time > 3 && p < r.place && r.human < 0 && !r.done && rk[i + 1] && rk[i + 1].human >= 0 && Math.abs(rk[i + 1].z - r.z) < 15 && !(r.bubT > 0)) { bubble(r); sfx('nearmiss', rk[i + 1], .6); } r.place = p; }); R.rank = rk; }
}

function stepRacer(r) {
  const R = G, C = r.C, tr = R.tr, I = r.in; const inf = R.mode === 'inf';
  if (r.human < 0 || r.done || R.demo || R.auto) think(r);
  for (const k of ['turbo', 'inv', 'stun', 'atk', 'flash', 'bump', 'multa', 'hurtT', 'lastT', 'lt', 'itT', 'wave', 'fr', 'jb', 'landT', 'bubT', 'panT', 'padT']) if (r[k] > 0) r[k] = Math.max(0, r[k] - DT);
  if (r.cT > 0 && !(r.y > .05 || r.pitch > .3) && (r.cT -= DT) <= 0) { if (r.combo > 8 && r.human >= 0) pop(r, 'COMBO x' + r.combo + '!', 'gold'); breakCombo(r); }
  if (r.hurtT <= 0 || !r.hurtT) r.hp = Math.min(C.hp, r.hp + 5 * DT); r.alc = Math.max(0, r.alc - 2.2 * DT); r.bronca = Math.max(0, r.bronca - .035 * DT);
  if (R.state === 'cd') { r.v = 0; r.rev = clamp((r.rev || 0) + (I.up || I.b ? .8 : -1.4) * DT, 0, 1); if (I.pa) startAtk(r); I.pa = I.pb = I.pc = I.pj = I.pd = 0; if (r.rev > .3 && rnd() < .3) dust(r); return; }
  if (r.st === 'crash') {
    r.t += DT; r.cv *= Math.pow(.32, DT); r.z = Math.min(r.z + r.cv * .55 * DT, tr.L - 50); r.cy += r.cvy * DT; r.cvy -= 19 * DT; if (r.cy < 0) {
      r.cy = 0;
      if (r.cvy < -3) {
        const first = r.crashFX?.bounce === -1;
        dust(r, 2, first ? r : undefined);
        sfx('punch', r, .4, .7);
        if (first) { r.crashFX.bounce = 0; playCrashBounce(r, r.crashFX.side); }
      }
      r.cvy *= -.45; r.cv *= .6;
    }
    r.crot += r.cvy * DT * .9 + r.cv * DT * .12; r.v = r.cv * .55;
    if (I.pa && r.human >= 0) { r.dur -= .09; r.flash = .05; } I.pa = I.pb = I.pc = I.pj = I.pd = 0;
    if (r.t > r.dur) { r.crashFX = null; if (inf && r.lives <= 0) { r.out = 1; return; } r.st = 'ride'; r.inv = 2.2; r.v = 26; r.x = clamp(r.x, -5, 5); r.vx = 0; r.hp = C.hp; r.lean = 0; r.y = 0; r.vy = 0; }
    return;
  }
  // velocidad objetivo
  const off = Math.abs(r.x) > ROAD + .2, air = r.y > .02;
  let top = VMAX * C.top; if (inf) top *= 1 + Math.min(.16, r.z / 60000);
  if (r.human < 0 || R.demo) { const lead = R.leadHuman, k = [.945, .985, 1.02][OPT.diff] + (R.mode === 'camp' ? [-.045, -.028, -.012, 0, .004][R.tr.def.theme - 1] : 0); top *= k + r.ai.top; if (lead && !r.done) { const d = lead.z - r.z; top *= 1 + clamp(d / 330, [-.13, -.1, -.06][OPT.diff], [.08, .19, .24][OPT.diff]); } }
  if (r.turbo > 0) top *= 1.3; if (r.ext > 0) top *= r.ch === 'yesi' ? 1.58 : 1.48; if (r.pitch > .12) top *= 1 + (r.pitch > SWEET[0] && r.pitch < SWEET[1] ? .085 : .04); if (off && r.ext <= 0) top *= .72; if (r.multa > 0) top *= .5; if (I.dn && !air && r.pitch < .1) top *= r.drift ? .93 : .35; if (r.done) top *= r.z > tr.len + 330 ? 0 : .55;
  // succión
  r.draft = 0; for (const o of R.rs) if (o !== r && o.z - r.z > 2 && o.z - r.z < 15 && Math.abs(o.x - r.x) < .9) r.draft = 1; if (r.draft) { top *= 1.07; adren(r, 3 * DT); }
  const acc = (r.v < top ? (r.turbo > 0 || r.ext > 0 ? 2.6 : .85 * C.acc) : (I.dn ? 1.6 : .9)); if (!air) r.v += (top - r.v) * Math.min(1, acc * DT); r.v = Math.max(r.v, r.done ? (r.z > tr.len + 330 ? 0 : 14) : 6);
  r.stat.max = Math.max(r.stat.max, r.v * 3.6);
  // dirección
  const sg = tr.seg(r.z); let sx = r.stun > 0 ? 0 : I.x; if (r.alc > 35) sx += Math.sin(R.t * 2.6 + r.sway) * (r.alc - 30) / 95;
  const drift = I.dn && r.pitch < .1 && Math.abs(I.x) > .3 && r.v > 30 && !air; if (drift && !r.drift) { r.drift = sgn(I.x); sfx('screech', r, .5, rnd(.9, 1.2)); } if (!drift) r.drift = 0;
  const hn = (9.5 + r.v * .075) * C.hnd * (r.drift ? 1.45 : 1) * (r.pitch > .1 ? .74 : 1) * (air ? .8 : 1); r.vx += (sx * hn - r.vx) * Math.min(1, (r.stun > 0 ? 2.4 : 9) * DT);
  if (!air) r.x -= sg.c * r.v * r.v * (r.drift ? .14 : .26) * DT * (r.ext > 0 ? .4 : 1); r.x += r.vx * DT;
  if (r.drift) { adren(r, 5 * DT); if (rnd() < .5) dust(r); if (rnd() < .4) spark(r, 1, -r.drift, '#8fe8ff'); }
  if (Math.abs(r.x) > WALK - .5) { const s = sgn(r.x); r.x = s * (WALK - .5); if (r.vx * s > 5 && !r.bump) { r.bump = .3; r.v *= .92; spark(r, 8, s); sfx('punch', r, .5, 1.3); shake(r, .3); } r.vx = -s * 3.5; }
  if (off && !air && rnd() < .25) dust(r); r.lean += (clamp(r.vx / 11 + (r.drift ? r.drift * .5 : 0), -1, 1) - r.lean) * Math.min(1, 11 * DT);
  if (stepWheelie(r, I)) return;
  if (r.stunts?.ground && G.t - r.stunts.ground > 1.12) r.stunts = null;
  if (stepAir(r, I)) return;
  if (R.state === 'run') {
    if (I.pa) { if (r.y > .3) { if (!r.trick && !r.slam) startTrick(r, 0); } else startAtk(r); } if (I.pb && !r.done) startTurbo(r); if (I.pc && !r.done) { if (r.y > .3 && r.human >= 0 && !R.auto && !R.demo) { if (!r.trick && !r.slam) startTrick(r, 1); } else useItem(r); }
  }
  I.pa = I.pb = I.pc = I.pj = I.pd = 0; if (r.atk > 0) doAtk(r);
  if (r.ext > 0) {
    const before = r.ext;
    r.ext -= DT; r.adr = r.ext / 7 * 100; r.spT -= DT;
    if (r.spT <= 0) r.spT = special(r);
    if (r.ch === 'rappi') fiveStarTrail(r);
    else superTrail(r);
    if (before > .80 && r.ext <= .80) bubble(r, SUPER_STYLE[r.ch].line);
    if (r.ext <= 0) { r.ext = 0; r.adr = 10; r.inv = Math.max(r.inv, .8); if (r.human >= 0 && !R.humans.some(h => h.ext > 0)) SND.ext(0); }
  }
  r.z = Math.min(r.z + r.v * DT, tr.L - 90);
  if (r.done) return;
  // --- colisiones con tráfico
  for (const c of R.carsNear(r.z, 7, 7)) {
    const hw = c.big ? 1.25 : 1.0, hl = c.big ? 3 : 1.7, dz = c.z - r.z, dx = r.x - c.x, ad = Math.abs(dx), ht = CARD[c.s] * .9;
    if (c.dead > R.t) continue;
    if (r.y > .3 && r.vy < 0 && Math.abs(dz) < hl + .7 && ad < hw + .65 && (r.slam || (r.y < ht + .75 && r.y > ht - .8)) && (!c.big || r.slam) && !(r.lastB === c && R.t - r.lastBT < .5)) { r.lastB = c; r.lastBT = R.t; bounce(r, c); continue; }
    if (Math.abs(dz) < hl && r.y < ht - .55) {
      if (ad < hw + .3) {
        if (r.ext > 0) { if (!c.hitT) { c.hitT = 1.2; part({ z: c.z + 1, x: c.x, y: .6, vx: rnd(-9, 9), vy: rnd(9, 14), vz: r.v * .9, g: 19, life: 1.7, sp: (c.big ? 'trucks.' : 'cars.') + c.s, size: CARD[c.s], vr: rnd(-7, 7), rot: 0 }); boom(c.z, c.x, .3, 4.6); debris(c.z, c.x, r.v * .7, ['tacho', 'gomas', 'cono'], 5); score(r, 1500, '¡A LA CHATARRA!', 'pink'); combo(r, 2); sfx('explosion', r); shake(r, .6); c.dead = R.t + 6; } }
        else if (c.dead > R.t) { }
        else if (r.inv > 0) { }
        else if (ad < hw - .12 && c.hitBy !== r.id) { crash(r, 'auto', r.lastT > 0 ? r.lastA : null, c); c.hitT = .6; return; }
        else if (!r.scr) { r.scr = .4; r.vx = sgn(dx) * 9; r.v *= .93; spark(r, 14, -sgn(dx)); sfx('screech', r, .7, 1.4); shake(r, .4); score(r, 150, '¡RASPÓN!', 'fire'); adren(r, 5); }
      }
    } else if (r.y >= ht - .55 && Math.abs(dz) < hl && ad < hw + .3 && !r.near.has(c)) { r.near.set(c, R.t); r.stat.saltos++; sfx(c.big ? 'bushorn' : 'horn', r, .6, 1.2); if (c.big) { r.stat.bondi = (r.stat.bondi || 0) + 1; score(r, 3000, '¡SALTASTE UN BONDI!', 'pink'); say(r, '¡BONDI SALTADO!', 'pink', 1); vo('bondi', r, 1); combo(r, 4); adren(r, 28); sfx('crowd', r, .7); } else { score(r, 600, '¡POR ARRIBA!', 'green'); combo(r); adren(r, 11); } }
    if (dz < -hl * .4 && dz > -7 && !r.near.has(c)) { r.near.set(c, R.t); const gap = ad - hw - .3; if (gap > 0 && gap < 1.35 && r.y < ht && r.v > 25 && !(r.scr > 0)) { casi(r, c, gap); sfx(c.big ? 'bushorn' : 'horn', r, .55, rnd(.85, 1.15)); } }
  }
  if (r.scr > 0) r.scr -= DT; if (r.scr < 0) r.scr = 0;
  if (r.near.size > 24) for (const [k, t] of r.near) if (R.t - t > 6) r.near.delete(k);
  // --- viejas
  for (const l of R.ladies) { const dz = l.z - r.z; if (dz > 2 || dz < -2.4 || l.st === 'fly' || l.st === 'sit') continue; const ad = Math.abs(l.x - r.x); if (Math.abs(dz) < 1.3 && ad < .95 && r.y < (r.trick > 0 ? 2.3 : 1.5)) { if (l.mad && l.mad !== r && r.ext <= 0) { hurt(r, 14, l.mad); r.v *= .82; } hitLady(r, l); } else if (Math.abs(dz) < 1.3 && ad < 1.1 && r.y >= 1.5 && !r.near.has(l)) { r.near.set(l, R.t); score(r, 400, '¡SALTAVIEJAS!', 'ice'); combo(r); adren(r, 7); } else if (dz < -.4 && dz > -1.9 && ad < 1.7 && ad > .95 && !r.near.has(l) && r.v > 25) { r.near.set(l, R.t); casi(r, l, ad - .95); } }
  // --- objetos
  for (const o of R.objsNear(r.z, 2.4, 1.6)) {
    if (o.off > 0) { if (R.t > o.off) o.off = 0; else continue; } const oy = o.y || 0, ad = Math.abs(o.x - r.x); if (ad > 1.25 || Math.abs(r.y - oy) > 1.7) continue; const z = o.z;
    if (o.t === 'moneda') { o.off = R.t + 5; r.stat.coins++; r.score += 100 * r.mult; adren(r, 1.6); if (r.human >= 0) SND.coin(r.stat.coins); part({ z: r.z + .5, x: o.x, y: oy + 1, vz: r.v, vy: 6, life: .22, sp: 'fx.hit0', size: .7 }); }
    else if (o.t === 'caja') { o.off = R.t + 5; giveItem(r); hitFx(r.z + 1, o.x, .9, 0, 2, r.v); for (let i = 0; i < 6; i++) part({ z: r.z + 1, x: o.x, y: .8, vx: rnd(-6, 6), vy: rnd(3, 8), vz: r.v, g: 18, life: .6, dot: pick(['#c07a3a', '#8a4a20', '#ffd24a']), size: .16 }); }
    else if (o.t === 'birra') { o.off = R.t + 9; r.alc = Math.min(100, r.alc + 27); r.turbo = Math.max(r.turbo, 1.4); adren(r, 10); score(r, 300, '¡BIRRA! +ALCOHOL', 'gold'); sfx('beer', r); }
    else if (o.t === 'mate') { o.off = R.t + 9; r.alc = Math.max(0, r.alc - 45); r.hp = Math.min(C.hp, r.hp + 35); adren(r, 16); score(r, 300, '¡MATECITO!', 'green'); sfx('powerup', r, .6); }
    else if (o.t === 'empanada') { o.off = R.t + 9; r.hp = C.hp; score(r, 1000, '¡EMPANADA!', 'gold'); combo(r); sfx('powerup', r, .6, 1.2); }
    else if (o.t === 'casco') { o.off = R.t + 9; r.casco = 1; score(r, 200, 'CASCO PUESTO', 'ice'); sfx('powerup', r, .7, .9); }
    else if (o.t === 'nitro') { o.off = R.t + 9; adren(r, 40); score(r, 200, '¡NITRO!', 'fire'); sfx('powerup', r, .7, 1.1); }
    else if (o.t === 'ramp') { if (r.y < .1 && ad < 1.35 && r.vy <= 0) { resetStunts(r); const sj = r.jb > 0 || r.pitch > .3; r.vy = 6.8 + r.v * .072 + (sj ? 2.8 : 0); r.jb = 0; r.y = .05; r.airT = 0; r.pitch = 0; r.jmp = 0; r.chain = 0; r.tn = 0; sfx('turbo', r, .5, 1.5); shake(r, .3); say(r, sj ? '¡SÚPER RAMPA!' : '¡VOLÁ!', sj ? 'pink' : 'ice'); if (sj) score(r, 800); } }
    else if (o.t === 'pad') { if (r.y > .4 || r.padT > 0) continue; r.padT = .8; r.turbo = Math.max(r.turbo, 1.15); r.v += 7; adren(r, 5); score(r, 150, '¡TURBO!', 'fire'); sfx('turbo', r, .7, 1.25); shake(r, .25); }
    else if (r.y > .6) { if ((o.t === 'barrier' || o.t === 'gomas') && !r.near.has(o)) { r.near.set(o, R.t); score(r, 400, '¡SALTADO!', 'green'); combo(r); adren(r, 7); } continue; }
    else if (o.t === 'cono' || o.t === 'tacho' || o.t === 'verdura') { if (ad > .85) continue; o.off = R.t + 12; part({ z: r.z + 1, x: o.x, y: .6, vx: rnd(-7, 7), vy: rnd(6, 11), vz: r.v * 1.1, g: 20, life: 1.2, sp: 'items.' + o.t, size: .9, vr: rnd(-14, 14) }); r.v *= .97; score(r, 50); adren(r, 2); sfx(o.t === 'verdura' ? 'splat' : 'trolley', r, .5, 1.5); shake(r, .15); }
    else if (o.t === 'pothole') { if (r.pit || ad > .9) continue; o.hit = R.t; r.pit = 1; setTimeout(() => r.pit = 0, 500); if (r.ext <= 0) { r.v *= .8; r.vx += rnd(-7, 7); r.pitch = 0; } shake(r, .5); sfx('punch', r, .7, .6); pop(r, '¡BACHE!', 'red'); dust(r, 3); }
    else if (o.t === 'barrier' || o.t === 'gomas') { if (ad > 1.05) continue; if (r.ext > 0) { o.off = R.t + 9; boom(z, o.x, 0, 3); score(r, 400, '¡PARTIDO AL MEDIO!', 'pink'); continue; } if (r.inv > 0) continue; o.off = R.t + 4; crash(r, o.t, null, o); return; }
  }
  for (const d of R.drops) if (d.t > .35 && Math.abs(d.z - r.z) < 1.5 && Math.abs(d.x - r.x) < (d.small ? .7 : .85) && r.y < .7 && !(d.by === r && d.t < 1.5)) { if (r.inv > 0 || r.ext > 0) { d.dead = 1; continue; } d.dead = 1; if (d.k === 'banana') { r.stun = .85; r.v *= .55; r.spin = 1; r.vx += rnd(-8, 8); sfx('screech', r); say(r, '¡BANANAZO!', 'gold'); hurt(r, 15, d.by); if (d.by !== r) { score(d.by, 800, '¡BANANA A ' + r.name + '!', 'gold'); combo(d.by); adren(d.by, 12); } } else { hurt(r, d.small ? 30 : 60, d.by); r.v *= .6; r.stun = .4; boom(r.z, r.x, .2, 2.6); sfx('explosion', r, .6); shake(r, .5); } }
  if (r.spin > 0) r.spin = Math.max(0, r.spin - DT / .85);
  // --- metas y controles
  for (const g of tr.gates) if (r.z >= g.z && !(r.gt || (r.gt = new Set())).has(g)) {
    r.gt.add(g);
    if (g.kind === 'control') { if (r.alc > 30 && r.ext <= 0) { r.multa = 1.7; r.multaBy = null; r.v *= .5; r.score = Math.max(0, r.score - 1500); breakCombo(r); r.alc *= .4; say(r, '¡POSITIVO! ¡SOPLÁ, SOPLÁ!', 'red'); vo('soplaste', r, 1); sfx('whistle', r); shake(r, .4); } else { score(r, 1500, 'ALCOHOLEMIA OK', 'green'); if (r.human >= 0) { say(r, '¡LIMPITO!', 'green'); vo('limpio', r, 1); } adren(r, 10); } }
    if (g.kind === 'record') { say(r, '¡NUEVO RÉCORD!', 'pink', 1); vo('record', r, 1); sfx('crowd', r); adren(r, 30); score(r, 3000); }
    if (g.kind === 'stage') { r.lives = Math.min(5, r.lives + 1); say(r, '¡NUEVO BARRIO! +1 VIDA', 'gold', 1); vo('nuevo', r); sfx('crowd', r); score(r, 5000); }
    if (g.kind === 'finish') { r.done = R.time; r.finPlace = r.place; R.fin++; if (r.human >= 0) { r.ext = 0; SND.ext(0); r.stop = 1; score(r, [10000, 7000, 5000, 3500, 2500, 1500, 1000, 500][r.place - 1] || 300); say(r, r.place === 1 ? '¡¡GANASTE!!' : r.place + '° PUESTO', r.place === 1 ? 'gold' : r.place < 5 ? 'ice' : 'red', 1); if (r.place === 1 || r.place > 3) vo(r.place === 1 ? 'gana' : 'perdiste', r, 2); else SND.voice(r.ch + '2', 0, true); sfx('crowd', r); if (R.humans.length === 1) R.slowT = 1.2; } }
  }
  if (r.human >= 0 && !inf && R.mode !== 'tut') { const left = R.tr.len - r.z; if (left < 700 && !r.lf) { r.lf = 1; say(r, '¡ÚLTIMO TRAMO!', 'fire', 1); vo('ultima', r, 1); } }
  if (r.human >= 0 && tr.sets) for (const q of tr.sets) { const z = mod(q.z0 - CARV * R.t, tr.L), d = z - r.z; if (d > 70 && d < 215 && !(q['w' + r.id] > R.t)) { q['w' + r.id] = R.t + 25; say(r, q.k === 'wall' ? '¡PARED! ¡SALTÁ!' : '¡CARAVANA! ¡REBOTÁ!', q.k === 'wall' ? 'red' : 'green'); vo(q.k === 'wall' ? 'salta' : 'rebote', r, 1); } }
  for (const g of tr.gates) if (g.kind === 'control' && r.human >= 0 && !r['w' + g.z] && g.z - r.z < 260 && g.z > r.z) { r['w' + g.z] = 1; say(r, 'CONTROL DE ALCOHOLEMIA', r.alc > 30 ? 'red' : 'ice'); vo('control', r); }
}

function stepLadies() {
  const R = G; let z0 = 1e9, z1 = -1e9; for (const r of R.rs) { if (r.z < z0) z0 = r.z; if (r.z > z1) z1 = r.z; } z0 -= 70; z1 += 330;
  for (let i = R.ladies.length - 1; i >= 0; i--) {
    const l = R.ladies[i]; if (!l.tmp && (l.z < z0 || l.z > z1)) continue; l.t += DT;
    if (l.st === 'walk' || l.st === 'fear') {
      let near = 0; for (const r of R.rs) { const d = l.z - r.z; if (d > 0 && d < 38 && Math.abs(r.x - l.x) < 3 && r.st !== 'crash') near = 1; }
      if (near && l.st === 'walk' && !l.mad && !l.fd) { l.fd = 1; if (rnd() < .5) l.st = 'fear'; } if (!near) { l.st = 'walk'; l.fd = 0; }
      if (l.st === 'walk') { l.x += l.d * l.sp * DT; if (l.x > 9.2) l.d = -1; if (l.x < -9.2) l.d = 1; }
    } else if (l.st === 'fly') { if (l.pose > 0) { l.pose -= DT; l.vz = Math.max(l.vz, l.by.v * 1.03); l.vx *= .93; } l.x += l.vx * DT; l.y += l.vy * DT; l.z += l.vz * DT; l.vy -= 17 * DT; l.rot += l.vr * DT; if (l.y < 0) { l.y = 0; if (l.vy < -5) { l.vy *= -.42; l.vz *= .55; l.vx *= .5; part({ z: l.z, x: l.x, y: .1, vz: l.vz, life: .4, anim: ['fx.du0', 'fx.du1', 'fx.du2', 'fx.du3'], size: 1.8 }); } else { l.st = 'sit'; l.t = 0; l.rot = 0; l.x = clamp(l.x, -9, 9); } } }
    else if (l.st === 'sit' && l.t > 3.5) { l.st = 'walk'; l.fd = 0; }
    if (l.tmp && l.t > 22) R.ladies.splice(i, 1);
  }
  for (const w of R.throwers) { w.t += DT; w.cd -= DT; for (const r of R.rs) { if (w.cd > 0 || r.st === 'crash' || r.done) continue; const d = w.z - r.z; if (d > 34 && d < 62 && (r.human >= 0 || rnd() < .02) && rnd() < .05 + r.bronca * .03) { w.cd = 5; w.anim = .5; const T = d / (r.v + 22); shot({ k: 'chancleta', lady: 1, z: w.z, x: w.x, y: 1.9, v: -22, vx: (r.x + r.vx * T * .5 - w.x) / T, vy: 2, g: 0, life: 2.6, r }); if (r.human >= 0) { sfx('nearmiss', r, .6, .6); } } } if (w.anim > 0) w.anim -= DT; }
}
function pizzaImpact(s) {
  cheeseBurst(s);
  sfx('splat', s.by, .7, 1.19);
}
function stepShots() {
  const R = G;
  for (let i = R.shots.length - 1; i >= 0; i--) {
    const s = R.shots[i]; s.t += DT; s.rot += DT * 17; let dead = s.t > s.life;
    if (s.lady) { s.y = Math.max(.9, s.y - DT * .8); s.x += s.vx * DT; s.z += s.v * DT; for (const r of R.rs) if (!dead && r.st !== 'crash' && r.inv <= 0 && Math.abs(r.z - s.z) < 1.4) { const ad = Math.abs(r.x - s.x); if (ad < .7 && r.y < 2 && r.ext <= 0) { dead = 1; r.v *= .8; r.stun = .22; hurt(r, 18); hitFx(r.z, r.x, 1.6, 2, 2.4, r.v); sfx('slap', r); shake(r, .4); pop(r, '¡CHANCLETAZO!', 'red'); r.combo = Math.floor(r.combo / 2); } else if (ad < 1.5 && !s.nm) { s.nm = 1; score(r, 250, '¡ESQUIVE!', 'ice'); adren(r, 8); combo(r); } } }
    else {
      if (s.tg && s.tg.st !== 'crash') { const dz = Math.max(3, s.tg.z - s.z); s.x += clamp((s.tg.x - s.x) * (s.str || 1) * 5 * DT * clamp(40 / dz, .3, 3), -.5, .5); if (!s.str) s.v = Math.max(s.v, s.tg.v + 30); } else if (s.vx) { s.x += s.vx * DT; if (Math.abs(s.x) > WALK - .5) s.vx *= -1; }
      if (s.bowl) s.y = .45 + Math.abs(Math.sin(s.t * 9)) * .4; s.z += s.v * DT;
      for (const r of R.rs) if (!dead && r !== s.by && r.st !== 'crash' && r.inv <= 0 && Math.abs(r.z - s.z) < 2 && Math.abs(r.x - s.x) < 1 && r.y < 1.8) { dead = 1; if (r.ext > 0) break; if (isFiveStarPizza(s)) pizzaImpact(s); else hitFx(r.z, r.x, 1.5, 0, 3, r.v); r.v *= .62; r.stun = .5; r.spin = s.k === 'sandia' ? 1 : 0; r.lastA = s.by; r.lastT = 3; sfx(s.bowl ? 'splat' : 'slap', r); if (!isFiveStarPizza(s)) sfx(s.bowl ? 'splat' : 'slap', s.by, .8); shake(r, .6); if (s.bowl) debris(r.z, r.x, r.v, ['sandia', 'anana'], 3); score(s.by, 900, '¡LE DISTE A ' + r.name + '!', 'gold'); combo(s.by, 2); adren(s.by, 14); pop(r, s.k === 'pizza' ? '¡PIZZAZO!' : '¡' + (ITEMS[s.k] || 'ANANÁ') + 'ZO!', 'red'); hurt(r, 38, s.by); }
      for (const l of R.ladies) if (!dead && l.st !== 'fly' && l.st !== 'sit' && Math.abs(l.z - s.z) < 1.6 && Math.abs(l.x - s.x) < 1) { if (isFiveStarPizza(s)) pizzaImpact(s); s.by.far = 1; hitLady(s.by, l, 0); s.by.far = 0; if (!s.bowl) dead = 1; }
      if (s.bowl) for (const c of R.carsNear(s.z, 3, 3)) if (Math.abs(c.x - s.x) < 1.2) { dead = 1; debris(s.z, s.x, 10, ['sandia'], 2); hitFx(s.z, s.x, 1, 0, 2.4); break; }
    }
    if (dead) R.shots.splice(i, 1);
  }
  for (let i = R.drops.length - 1; i >= 0; i--) { const d = R.drops[i]; d.t += DT; if (d.dead || d.t > (d.life || 40)) R.drops.splice(i, 1); }
}
