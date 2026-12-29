// Un único vuelo conduce cada cadena. En una carambola, el impulso pasa
// al siguiente carrito. Cada vehículo o peatón puede sumar una sola vez.
const DOMINO_TITLES = ['¡EFECTO DOMINÓ!', '¡DOBLE REBOTE!', '¡BILLAR HUMANO!',
  '¡DESASTRE MUNICIPAL!', '¡INTERVINO DEFENSA CIVIL!'];

function beginDomino(r, l) {
  l.domino = null;
  if (!G.carsNear || r.far || r.done || r.out || r.st === 'crash' || G.demo || G.mode === 'tut') return;
  l.domino = {n:0, total:0, start:G.t, ready:G.t + .08, visited:new WeakSet([l])};
  aimDomino(r, l);
}

// El impulso se calcula una vez al salir de cada impacto. Se tiene en cuenta el
// tráfico a contramano y la gravedad. Los blancos se pueden correr o esquivar.
function aimDomino(r, l) {
  const d = l.domino, speed = clamp(Math.max(l.vz, r.v + 7), 25, 108);
  let best = Infinity, dx, up;
  const consider = (o, vehicle) => {
    if (d.visited.has(o) || o.dominoT > G.t) return;
    const dt = (o.z - l.z) / (speed + (vehicle ? CARV : 0));
    if (dt < .13 || dt > 1.1) return;
    const x = o.x + (vehicle || o.st === 'fear' ? 0 : o.d * o.sp * dt);
    const vx = (x - l.x) / dt;
    if (Math.abs(vx) > 10 || (!d.n && Math.abs(x - l.x - l.vx * dt) > 3.3)) return;
    const y = vehicle ? CARD[o.s] : 1;
    const vy = (y - l.y) / dt + 8.5 * (dt - DT);
    if (vy < -2 || vy > 12) return;
    const cost = dt + Math.abs(vx) * .03;
    if (cost < best) { best = cost; dx = vx; up = vy; }
  };
  for (const c of G.carsNear(l.z, 136, 0)) if (!(c.dead > G.t)) consider(c, true);
  for (const o of G.ladies) if (o.z > l.z && o.z < l.z + 120 &&
      (o.st === 'walk' || o.st === 'fear')) consider(o, false);
  if (best < Infinity) {
    l.vz = speed; l.vx = dx; l.vy = up;
  }
}

function stepDomino(l) {
  const d = l.domino;
  if (!d) return;
  const r = l.by;
  if (r.done || r.out || r.st === 'crash' || l.y < 0 || G.t - d.start > 4.8 ||
      l.z < r.z - 4 || l.z > r.z + 80) { l.domino = null; return; }
  // La estela une contactos. Sólo persiste unas décimas para que se lea la pista.
  if (d.n && !QL.v && G.humans.length === 1 && Math.round(G.t / DT) % 2 === 0) {
    const side = Math.sin(l.rot);
    part({x:l.x + .3 * side, z:l.z, y:l.y + .85, vz:l.vz * .75, vy:1.4,
      life:.19, size:.135, dot:side > 0 ? '#fff7c4' : d.n > 2 ? '#ff4d98' : '#ffbf1c'});
  }
  if (G.t < d.ready) return;
  for (const c of G.carsNear(l.z, 4, 4)) {
    if (c.dead > G.t || c.dominoT > G.t || d.visited.has(c) || Math.abs(c.x - l.x) > (c.big ? 1.68 : 1.42) ||
        Math.abs(c.z - l.z) > (c.big ? 3.1 : 1.9) || l.y > CARD[c.s] + .58) continue;
    c.sq = .39;
    l.y = CARD[c.s]; l.vy = 4.8; l.vx = clamp(-l.vx, -5, 5); l.vr *= -.96;
    l.vz = Math.max(l.vz, r.v + 3);
    dominoHit(r, l, c, d);
    return;
  }
  if (l.y > 2.25) return;
  for (const o of G.ladies) {
    if (Math.abs(o.z - l.z) > 1.35 || Math.abs(o.x - l.x) > 1.1 ||
        (o.st !== 'walk' && o.st !== 'fear') || o.dominoT > G.t || d.visited.has(o)) continue;
    // Transferir el movimiento sin disparar otra fotomulta ni duplicar el
    // puntaje, la adrenalina y los eventos de una embestida del jugador.
    Object.assign(o, {st:'fly', by:r, t:0, y:.55, vy:7.4, vz:l.vz, vx:l.vx, rot:0, vr:-l.vr, domino:d});
    l.domino = null; l.vx = o.x > l.x ? -5 : 5; l.vz *= .42; l.vy = 2;
    dominoHit(r, o, o, d);
    return;
  }
}

function dominoHit(r, l, o, d) {
  const n = ++d.n, last = n === DOMINO_TITLES.length;
  o.dominoT = G.t + 1.5;
  d.visited.add(o); d.ready = G.t + .09;
  d.total += score(r, 200 * n);
  r.stat.domino = Math.max(r.stat.domino || 0, n);
  const v = view(r);
  if (v) {
    if (!v.domino || v.t - v.domino.t > .6 || v.domino.n <= n) {
      v.domino = {n, total:d.total, t:v.t};
    }
    shake(r, last ? .32 : .14);
  }
  hitFx(l.z, l.x, l.y + .6, n % 2 ? 1 : 3, last ? 4 : 2.65, l.vz * .95);
  const count = QL.v || G.humans.length > 1 ? 6 : last ? 16 : 10;
  for (let i = 0; i < count; i++) {
    const a = i * TAU / count, k = i % 2 ? 5 : 8;
    part({x:l.x, y:l.y + .7, z:l.z, vx:k * Math.cos(a), vy:2 + k * Math.sin(a),
      vz:l.vz * .9, dot:i % 2 ? '#fff06e' : '#fffde0', size:.12, g:13, life:.27});
  }
  dominoSound(r, n);
  if (last) l.domino = null;
  else aimDomino(r, l);
}

// Un marcador por cámara, por debajo de la barra de progreso.
function drawDomino(v) {
  const d = v.domino;
  if (!d || v.r.done || v.r.st === 'crash' || v.superT > 0) return;
  const t = v.t - d.t;
  if (t > 1.24) return;
  const {g:q, w, h} = v, mobile = touchOn && w > 400 && h > 200;
  const small = h < 200 || w < 400 || mobile, label = DOMINO_TITLES[d.n - 1];
  const font = small ? 'p8' : 'b14', cap = small ? 150 : 250;
  const scale = Math.min(1, cap / textW(label, font));
  const bw = Math.ceil(textW(label, font) * scale) + (small ? 62 : 94);
  const bh = small ? 14 : 22, y = mobile ? 42 : small ? 27 : 33;
  q.save(); q.translate(mobile ? 286 - bw : Math.round((w - bw) / 2), y);
  q.globalAlpha = clamp((1.24 - t) * 5, 0, 1);
  const final = d.n === DOMINO_TITLES.length;
  box(q, 0, 0, bw, bh, final ? '#800d3a' : '#20133e', final ? '#ff5a99' : '#ffd731', .26);
  text(q, label, 7, small ? 3 : 4, font, final ? 'gold' : 'white', 0, scale);
  text(q, '+' + d.total, bw - 3, small ? 3 : 7, 'p8', 'gold', 1);
  for (let i = 0; i < 5; i++) {
    const x = Math.floor(i * bw / 5);
    q.fillStyle = OPT.flash && i === d.n - 1 && t < .13 ? '#fff' : i < d.n ? (final ? '#ff438e' : '#ffcb12') : '#503659';
    q.fillRect(x, bh - 1, Math.floor(bw / 5) - 1, 2);
  }
  q.restore();
}
