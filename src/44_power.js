// Se tiñen sólo los tres cuadros del escape al cargar. La llama conserva
// el núcleo blanco y el sombreado del dibujo original, incluso en el turbo corto.
function buildExhaust() {
  AUX.exhaust = {};
  for (const ch of CK) AUX.exhaust[ch] = [1, 2, 3].map(i => {
    const f = SPR['fx.fl' + i];
    if (ch === 'rappi') return f;
    const [img, q] = mkc(f.w, f.h);
    q.drawImage(f.img, f.x, f.y, f.w, f.h, 0, 0, f.w, f.h);
    const pixels = q.getImageData(0, 0, f.w, f.h), d = pixels.data;
    const colors = SUPER_STYLE[ch].colors.slice(0, 2).map(c => parseInt(c.slice(1), 16));
    for (let j = 0; j < d.length; j += 4) {
      if (!d[j + 3]) continue;
      const a = d[j], b = d[j + 1], c = d[j + 2], max = Math.max(a, b, c);
      if (max < 125 || Math.min(a, b, c) > 216) continue;
      const col = colors[c > a ? 1 : 0], light = b * b / 95000;
      for (let k = 0; k < 3; k++) {
        const base = (col >> (16 - k * 8)) & 255;
        d[j + k] = (base + (255 - base) * light) * max / 255;
      }
    }
    q.putImageData(pixels, 0, 0);
    return {img, w:f.w, h:f.h, x:0, y:0};
  });
}

// El pulso arranca en el mismo paso que el golpe del bafle.
function bassWave(q, r, p) {
  const radius = (1 - r.wave) * 14 * p.s;
  q.save();
  q.translate(p.x, p.y);
  q.globalAlpha = r.wave;
  q.lineWidth = Math.max(1, p.s * .068);
  for (let i = 0; i < 2; i++) {
    const rad = radius * (1 - i * .24);
    q.strokeStyle = i ? '#d4ff3d' : '#b061ff';
    q.beginPath(); q.ellipse(0, 0, rad, rad * .26, 0, 0, TAU); q.stroke();
  }
  if (!QL.v && p.s > 12) {
    for (let i = 0; i < 40; i++) {
      const a = i * TAU / 40;
      const h = (Math.sin(a * 7 + r.wave * 10) * .27 + .38) * p.s * r.wave;
      q.fillStyle = i % 2 ? '#ebff9a' : '#bd64ff';
      q.fillRect(Math.cos(a) * radius | 0, Math.sin(a) * radius * .26 | 0, q.lineWidth, -h);
    }
  }
  q.restore();
}

function powerBike(v, q, r, p) {
  if (p.s < 6 || p.s > v.k * 1.6 || p.y > p.clip + 1) return;
  const size = p.s, t = G.t;
  if (r.ch === 'pana') {
    // Las cajas se inflan al golpe y se repliegan durante el resto del compás.
    const beat = r.wave ** 4;
    for (const side of [-1, 1]) {
      const x = p.x + side * (.72 + .19 * beat) * size, y = p.y - size * .91;
      const k = size * (.28 + .11 * beat);
      q.save(); q.translate(Math.round(x), Math.round(y)); q.rotate(side * .12);
      q.fillStyle = '#230637'; q.fillRect(-k, -1.23*k, 2*k, 2.46*k);
      q.fillStyle = '#a74bfb'; q.fillRect(-.9*k, -1.13*k, 1.8*k, 2.26*k);
      q.fillStyle = '#310854'; q.fillRect(-.8*k, -1.03*k, 1.6*k, 2.06*k);
      for (let i = 0; i < 4; i++) {
        q.fillStyle = i <= 1 + Math.sin(t * 13) + beat * 2 ? '#caff37' : '#68359c';
        q.fillRect((i * .35 - .66)*k, -.9*k, .24*k, Math.max(1, .19*k));
      }
      q.lineWidth = Math.max(1, k * .14);
      q.strokeStyle = '#f6caff'; q.fillStyle = '#1a0928';
      q.beginPath(); q.arc(0, k * .2, k * .65, 0, TAU); q.fill(); q.stroke();
      q.fillStyle = '#caff37'; q.beginPath();
      q.arc(0, k * .2, k * (.31 + Math.sin(t * 13) * .08 + beat * .11), 0, TAU); q.fill();
      q.restore();
    }
  } else if (r.ch === 'yesi') {
    // Dos trazos de fuego enroscados alrededor de la cubierta.
    for (let i = 0; i < 2; i++) {
      const a = t * 9 + i * Math.PI;
      q.strokeStyle = SUPER_STYLE.yesi.colors[i]; q.lineWidth = Math.max(1, size * .085);
      q.beginPath(); q.ellipse(p.x, p.y - .38 * size, size * .51, size * .63, r.lean * .3, a, a + 2.6); q.stroke();
    }
  } else if (r.ch === 'multa') {
    for (const side of [-1, 1]) {
      const x = Math.round(p.x + side * size * .56), y = Math.round(p.y - 1.01 * size);
      const light = OPT.flash ? .57 + .38 * Math.sin(t * 13) * side : .68;
      q.fillStyle = '#0f1036'; q.fillRect(x - size * .19, y, size * .38, size * .23);
      q.fillStyle = side < 0 ? '#ff1744' : '#187cff';
      q.fillRect(x - size * .16, y - .04 * size, size * .32, size * .21);
      q.fillStyle = '#dffaff'; q.fillRect(x - size * .11, y, size * .22, size * .06);
      v.glow(q, side < 0 ? 'gr' : 'gc', x, y, size * .73, light);
    }
  }
}

// Sólo el sargento ve la mira y sólo en rivales que siguen multados.
function citationTarget(q, p, r) {
  if (p.Z > 100 || p.y > p.clip + 1) return;
  const x = Math.round(p.x), y = Math.round(p.y - 1.15 * p.s);
  const d = Math.round(Math.max(6, p.s * (1.25 + 2 * Math.max(0, r.multa - 1.55))));
  const len = Math.max(3, d * .45 | 0);
  q.save();
  q.globalAlpha = Math.min(1, r.multa * 4);
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    q.fillStyle = a < 0 ? '#ff1847' : '#00baff';
    q.fillRect(x + d*a, y + d*b, -len*a, -3*b);
    q.fillRect(x + d*a, y + d*b, -3*a, -len*b);
    q.fillStyle = '#fff'; q.fillRect(x + d*a, y + d*b, -len*a, -b);
  }
  q.fillStyle = '#baffff'; q.fillRect(x - d, y + Math.sin(r.multa * 9) * d * .77 | 0, 2*d, 1);
  q.restore();
}

function fruitStreak(q, s, p) {
  if (p.s < 6 || p.s > 100 || p.y > p.clip + 1) return;
  const k = p.s, sign = s.vx < 0 ? -1 : 1;
  q.save();
  q.translate(p.x, p.y - .45*k);
  q.rotate(sign * .23);
  q.globalAlpha = .84;
  for (let i = -1; i <= 1; i++) {
    q.fillStyle = i === 0 ? '#fffaa5' : s.k === 'sandia' ? '#ff4b37' : '#b5fe21';
    q.fillRect(i * k * .25, 0, .12*k, k * (1.17 + .28 * Math.sin(s.t * 29 + i*2)));
  }
  q.restore();
}

function paradeMark(q, l, p, hm) {
  if (l.st !== 'walk' || p.s < 4 || p.y > p.clip + 1) return;
  const k = Math.max(1, Math.round(p.s * .085));
  const x = Math.round(p.x), y = Math.round(p.y - hm * p.s - k * (8 + Math.sin(l.t * 13)));
  q.fillStyle = '#511133'; q.fillRect(x - 2*k, y, 4*k, 7*k);
  q.fillStyle = '#ff61a9'; q.fillRect(x - k, y + k, 2*k, 3*k);
  q.fillStyle = '#ffe8fa'; q.fillRect(x - k, y + 5*k, 2*k, k);
}
