/* 5 ESTRELLAS · Yonaiker. Las vistas comparten las mismas celdas de pixel art. */
function buildPizzaFX() {
  const [star, pen] = mkc(17, 16);
  const colors = { x: '#69223b', a: '#ed6511', g: '#ffb516', y: '#ffec38', w: '#fffde4' };
  [
    '.......xxx.......',
    '.......xwx.......',
    '......xwwgx......',
    '......xwygx......',
    '.....xwwyygx.....',
    '.xxxxxwyyygxxxxx.',
    'xwwwwwyyyyyyyyggx',
    '.xgyywwyyyyyggax.',
    '..xgyywyyggggax..',
    '...xgyyyygggax...',
    '....xyyyggggx....',
    '...xgyygggggax...',
    '..xgygggaggggax..',
    '..xgggaxxxaggax..',
    '..xaaxx...xxaax..',
    '..xxx......xxx...'
  ].forEach((row, y) => [...row].forEach((key, x) => {
    if (colors[key]) { pen.fillStyle = colors[key]; pen.fillRect(x, y, 1, 1); }
  }));
  AUX.star5 = star;
  // Discos por filas para conservar los bordes duros aun a bajas resoluciones.
  function disc(q, x, y, r, col) {
    q.fillStyle = col;
    for (let j = -r; j <= r; ++j) {
      const w = Math.sqrt(r * (r + .5) - j * j) | 0;
      q.fillRect(Math.round(x) - w, Math.round(y) + j, w * 2 + 1, 1);
    }
  }
  function pepperoni(q, x, y, r) {
    disc(q, x, y, r, '#8a1926');
    disc(q, x, y, r - 1, '#ed3022');
    disc(q, x - 1, y - 1, 0, '#ffb072');
    if (r > 2) disc(q, x + 1, y, 0, '#ff7954');
  }
  const [pie, q] = mkc(31, 31);
  for (const [r, col] of [[15, '#421330'], [14, '#b33719'], [13, '#ff9221'], [12, '#ffdb6b'], [11, '#e95114'], [10, '#ffcc22'], [9, '#fff16a']])
    disc(q, 15, r === 13 || r === 12 ? 14 : 15, r, col);
  for (let i = 0; i < 23; i++) {
    const d = i % 3 ? 10 : 13;
    disc(q, 15 + Math.cos(i * 2.4) * d, 15 + Math.sin(i * 2.4) * d, i % 3 ? 1 : 0, i % 3 ? '#ffdf52' : '#e45d1e');
  }
  for (const [x, y] of [[11, 9], [20, 10], [15, 15], [8, 18], [21, 18], [14, 22]]) pepperoni(q, x, y, 3);
  for (const [x, y] of [[8, 13], [19, 22], [15, 8]]) disc(q, x, y, 1, '#4b982d');
  AUX.pie5 = pie;
  AUX.fire5 = Array.from({ length: 4 }, (_, f) => {
    const [c, g] = mkc(37, 39);
    for (const [j, color] of ['#dd2420', '#ff7414', '#ffe233', '#ffffbc'].entries()) {
      for (let i = -2; i <= 2; i++) {
        const len = 36 - Math.abs(i) * 8 - j * 4 + Math.sin(i * 7 + f * 1.57) * 3;
        for (let y = 0; y < len; y++) {
          const t = y / len, x = 18 + i * 5 + Math.sin(y * .3 - f * 1.57 + i) * (1 + t * 2);
          disc(g, x, y, Math.floor((6 - j) * (1 - t)), color);
        }
      }
    }
    return c;
  });
  // Un único sprite por impacto. El queso se estira, se corta y cae en gotas.
  AUX.cheese5 = Array.from({ length: 12 }, (_, f) => {
    const [c, g] = mkc(91, 91), t = f / 12, k = 1 - (1 - t) ** 3;
    const pieces = Array.from({ length: 13 }, (_, i) => {
      const a = (i + .18 * Math.sin(i * 7)) * TAU / 13;
      const d = 9 + k * (14 + i * 5 % 13);
      return { x: Math.cos(a) * d, y: Math.sin(a) * d * .8 - 12 * t + 22 * t * t,
        r: Math.ceil((5 + i % 3) * (1 - t)), reach: clamp(1.6 - t * 2.1 + .1 * (i % 3), 0, 1) };
    });
    g.translate(45, 45);
    for (const [j, color] of ['#a4381d', '#ff9b14', '#ffdf41', '#fff9ad'].entries()) {
      for (const p of pieces) {
        const r = Math.max(0, p.r - j);
        disc(g, p.x, p.y - j * .5, r, color);
        if (p.reach <= 0 || j === 3) continue;
        for (let n = 0; n <= 30 * p.reach; n++) {
          const u = n / 30;
          const w = Math.floor(p.r * (.3 + 1.2 * (u - .3) ** 2) + 1 - j);
          if (w >= 0) disc(g, p.x * (1 - u), p.y * (1 - u) + t * 42 * u * (1 - u) - j * .5, w, color);
        }
      }
    }
    for (let i = 0; i < pieces.length; i += 3) {
      const p = pieces[i];
      pepperoni(g, p.x, p.y, Math.min(4, p.r + 1));
    }
    if (f < 3) g.drawImage(star, -12 + f * 3, -12 + f * 3, 24 - f * 6, 24 - f * 6);
    return c;
  });
}

function fiveStarTrail(r) {
  const tick = Math.round(G.t / DT) + r.id, rate = QL.v > 0 || G.humans.length > 1 ? 3 : 2;
  if (tick % rate) return;
  const n = tick / rate, side = n % 2 ? 1 : -1, phase = Math.sin(n * 2.4);
  part({ pizzaFX: 'star', z: r.z - .14, x: r.x + side * .52, y: r.y + 1 + phase * .34,
    vx: side * (4 + phase), vz: r.v - 5, vy: Math.cos(n * 1.7), life: .36, size: .42 + .08 * phase, vr: side * 3 });
}

function cheeseBurst(s) {
  part({ pizzaFX: 'cheese', z: s.z - .7, x: s.x, y: s.y + .3, vz: s.by.v * .62, vy: 1, size: 5.2, life: .48 });
}

function drawPizzaPart(view, q, o, p) {
  const t = o.t / o.life, star = o.pizzaFX === 'star';
  // En pantalla dividida el impacto puede ocurrir junto a la cámara de otra moto.
  const d = Math.round(Math.min(view.h * (star ? .1 : .65), o.size * p.s * (star ? 1 - t * t : 1)));
  if (d < 2 || p.x + d < 0 || p.x - d > view.w || p.y - d > view.h) return;
  if (star) {
    if (QL.v === 0 && d > 12) view.glow(q, 'gy', p.x, p.y, d, .48);
    q.save(); q.translate(Math.round(p.x), Math.round(p.y)); q.rotate(o.rot - o.vr * .12);
    q.drawImage(AUX.star5, -d / 2, -d / 2, d, d); q.restore();
  } else {
    const frames = AUX.cheese5;
    if (t < .2 && OPT.flash) view.glow(q, 'gy', p.x, p.y, d * .65, 1 - t * 5);
    q.globalAlpha = Math.min(1, (1 - t) * 5);
    q.drawImage(frames[Math.floor(t * frames.length)], Math.round(p.x - d / 2), Math.round(p.y - d / 2), d, d);
    q.globalAlpha = 1;
  }
}

function drawFivePizza(view, q, s, p) {
  // El lanzamiento sale por encima del casco y baja hasta la altura del golpe.
  const lift = Math.max(0, 1 - s.t / .32) * 1.56;
  const d = Math.round(Math.min(p.s * 1.25, view.h * .28)), x = Math.round(p.x), y = Math.round(p.y - d * .55 - p.s * lift);
  if (d < 2 || x + d < 0 || x - d > view.w || y > p.clip) return;
  if (d > 6) view.glow(q, 'gy', x, y, d * 1.3, .75);
  q.save(); q.translate(x, y);
  q.rotate(clamp((x - view.w / 2) / view.w, -.5, .5) + .12 * Math.sin(s.rot));
  q.drawImage(AUX.fire5[(s.t * 24 | 0) % 4], -d * .6, 0, d * 1.2, d * 1.45);
  if (d > 16 && QL.v === 0) {
    for (let i = 0; i < 4; i++) {
      const t = (s.t * 4 + i * .25) % 1, w = Math.ceil(d * .11 * (1 - t));
      q.fillStyle = i % 2 ? '#fffeb2' : '#ffb000';
      q.fillRect((i & 2 ? -1 : 1) * d * (.36 + t * .25), d * (.28 + t), w, w * 2);
    }
  }
  q.rotate(s.rot * .62);
  q.drawImage(AUX.pie5, -d / 2, -d / 2, d, d);
  q.restore();
}
