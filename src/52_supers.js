/* Cortes de Éxtasis. El reloj de los cinco golpes también mueve el dibujo
   en pantalla dividida. No se consume RNG ni se crean partículas de carrera. */
const superBanners = (() => {
  const round = Math.round, beat = RATING_TIMES[1] - RATING_TIMES[0];
  function box(q, color, x, y, w, h) {
    q.fillStyle = color; q.fillRect(round(x), round(y), round(w), round(h));
  }
  function disk(q, color, x, y, r) {
    q.fillStyle = color; r = round(r);
    for (let i = -r; i <= r; i++) {
      const d = Math.floor(Math.sqrt((r + .35) ** 2 - i * i));
      q.fillRect(round(x) - d, round(y) + i, 2 * d + 1, 1);
    }
  }
  function glow(q, img, x, y, r, intensity) {
    if (!OPT.flash || intensity <= 0) return;
    q.globalAlpha = intensity;
    q.drawImage(img, round(x - r), round(y - r), r * 2, r * 2);
    q.globalAlpha = 1;
  }
  function glint(q, x, y, size) {
    if (!OPT.flash || size < 1) return;
    const a = round(size);
    box(q, '#fffde7', x - a, y, 2 * a + 1, 1);
    box(q, '#fffde7', x, y - a, 1, 2 * a + 1);
    box(q, '#fffde7', x - 1, y - 1, 3, 3);
  }

  // Pana. Dos woofers y cinco canales que se suman al golpe de bajo.
  function bass(q, x, y, d, step, t, i, age, kick) {
    if (i === 0 || i === 4) {
      const cx = x + (i ? 1 : -1) * step * .98, r = d * .45;
      const pulse = OPT.flash ? (1 + Math.cos((t - RATING_TIMES[0]) * TAU / beat)) / 2 : .5;
      glow(q, AUX.gp, cx, y, d, .3 + .6 * pulse);
      box(q, '#170722', cx - r - 1, y - r - 2, r * 2 + 3, r * 2 + 5);
      box(q, '#8844cb', cx - r, y - r - 1, r * 2 + 1, r * 2 + 3);
      box(q, '#351747', cx - r + 1, y - r, r * 2 - 1, r * 2 + 1);
      for (let j = 0; j < 4; j++) {
        const a = cx + (j & 1 ? 1 : -1) * (r - 2), b = y + (j < 2 ? 1 : -1) * (r - 2);
        box(q, '#ffbcea', a - 1, b, 2, 1);
      }
      disk(q, '#0d051d', cx, y, r); disk(q, '#b787ff', cx, y, r - 1);
      disk(q, '#47156e', cx, y, r - 3); disk(q, '#100729', cx, y, r * .58);
      disk(q, '#a2ff1e', cx, y, r * (.2 + pulse * .21));
      disk(q, '#fdffb3', cx - r * .07, y - r * .09, r * .13);
      for (let j = 0; j < 2; j++) {
        const xx = cx + (i ? 1 : -1) * (r + 3 + j * 3);
        box(q, '#c8ff44', xx, y - r * .45, 2, r * .9);
        if (pulse > j * .45) box(q, '#c8ff44', xx, y - r * .6, 2, r * 1.2);
      }
    }
    const cell = Math.max(3, Math.floor(d / 7)), bar = Math.floor(step / 3.4);
    for (let j = -1; j <= 1; j++) {
      const cx = x + j * bar - bar / 2, bottom = y + 3 * cell;
      const wave = .5 + .5 * Math.cos(23 * t + 2 * i + j * 1.2);
      const n = age < 0 ? 0 : round(lerp(2 + 4 * wave, 6, kick));
      box(q, '#100627', cx - 1, bottom - cell * 6 - 1, bar + 1, cell * 6 + 2);
      for (let k = 0; k < 6; k++) {
        const col = k >= n ? '#492871' : k < 2 ? '#67df44' : k < 4 ? '#c3ff27' : k < 5 ? '#ffed62' : '#ff5fe2';
        box(q, col, cx, bottom - (k + 1) * cell, bar - 1, cell - 1);
      }
      if (n) box(q, '#fffddd', cx, bottom - n * cell, bar - 1, 1);
    }
  }

  // James. Lluvia de fruta, rebote y salpicadura al aterrizar.
  const fruit = ['anana', 'sandia', 'banana', 'sandia', 'anana'];
  function juice(q, x, y, d, step, t, i, age, kick) {
    const sp = SPR['items.' + fruit[i]], s = d / Math.max(sp.w, sp.h);
    const fall = clamp(age / beat, 0, 1), hit = clamp((age - beat) / .38, 0, 1);
    const jump = 1 - fall * fall + .2 * Math.sin(hit * TAU * 1.5) * (1 - hit);
    const cy = y - d * jump * .74, rot = (i - 2) * .16 + .10 * Math.sin(t * 8 + i) - jump * 1.3;
    if (age < 0) {
      disk(q, '#477b24', x, y, d * .12);
      disk(q, '#b5c936', x - 1, y - 1, d * .07);
      return;
    }
    const splash = Math.sin(hit * Math.PI);
    glow(q, AUX.gy, x, y, d, .24 + .5 * splash);
    if (splash > .05) for (let j = -3; j <= 3; j++) {
      const xx = x + j * d * (.13 + .18 * hit), yy = y + d * (.34 - splash * (.62 + .19 * (j & 1)));
      disk(q, j & 1 ? '#ffe41e' : '#fff9a3', xx, yy, d * splash * .079);
    }
    drawC(q, sp, x, cy, s * (.94 + kick * .17), rot, i > 2);
    glint(q, x + d * .22, cy - d * .2, d * .22 * Math.max(0, 1 - Math.abs(age - .2) * 10));
  }

  // Doña Norma. Entran corriendo desde la izquierda y levantan polvareda.
  const ladies = ['tota', 'beba', 'coca', 'beba', 'tota'];
  function stampede(q, x, y, d, step, t, i, age, kick) {
    if (age < 0) return;
    const run = Math.sin(18 * t + 2 * i), stride = Math.floor(t * 14 + i) % 4;
    const sp = SPR[ladies[i] + '.w' + stride], cx = x - step * kick * (1 + i * .4) + run * d * .07;
    const ground = y + d * .49;
    glow(q, AUX.gp, cx, y, d, .35 + .54 * kick);
    for (let j = 0; j < 4; j++) {
      const a = mod(t * 3 + i * .17 + j / 4, 1);
      disk(q, j & 1 ? '#ff92bf' : '#ffe2da', cx - d * (.17 + a * .65), ground - d * a * .17, d * .16 * (1 - a));
    }
    drawS(q, sp, cx, ground - d * .09 * Math.abs(run), d / sp.h, true, .09 + .12 * run);
    glint(q, cx + .26 * d, y - .28 * d, d * kick * .25);
  }

  // Yesi. La rueda avanza a cada golpe y deja cinco lenguas de fuego.
  function burnout(q, x, y, d, step, t, i, age, kick) {
    const base = round(y + d * .4), head = clamp(age / beat, 0, 1);
    if (age >= 0) {
      const xx = x - .5 * step;
      const reach = round(step * head), high = d * (.85 + .11 * Math.sin(19 * t + i * 7));
      glow(q, AUX.gp, x, y, d, .45 + .45 * kick);
      for (let j = 0; j < reach; j += 2) {
        const phase = j / step, jitter = .12 * Math.cos(j + 21 * t + i);
        const h = high * (.34 + .56 * (1 - Math.abs(phase * 2 - 1)) + jitter);
        for (let k = 0; k < 4; k++) {
          const a = k / 4, col = k === 0 ? '#ff148c' : k === 1 ? '#ff6750' : k === 2 ? '#ffe952' : '#fffce7';
          box(q, col, xx + j - h * (1 - a) * .67, base - h * (1 - a), h * .16 + 2, h * .25 + 2);
        }
      }
      if (reach > 0) box(q, '#72ffee', xx - 3, base + 2, reach + 4, 1);
      for (let j = 0; j < 3; j++) {
        const p = mod(t * 3 + .4 * j + .26 * i, 1);
        box(q, j & 1 ? '#fffbd3' : '#ff459b', xx - p * step * .6, y + d * (.2 - p * .72), 1 + 3 * (1 - p), 1);
      }
    }
    if (i !== 4) return;
    const cx = x + step * (clamp(age / beat, -4, 1) - .29), r = d * .47;
    glow(q, AUX.gc, cx, y, d, .67);
    disk(q, '#0affec', cx, y, r + 1); disk(q, '#0d0925', cx, y, r);
    disk(q, '#f439a9', cx, y, r * .73); disk(q, '#192445', cx, y, r * .57);
    for (let j = 0; j < 6; j++) {
      const a = t * 17 + j * TAU / 6;
      box(q, '#665283', cx + r * .86 * Math.sin(a), y + r * .86 * Math.cos(a), 2, 2);
      for (let k = .23; k < .62; k += .08) disk(q, '#6afbe7', cx + r * k * Math.cos(a), y + r * k * Math.sin(a), r * .065);
    }
    disk(q, '#060422', cx, y, r * .29); disk(q, '#fffdeb', cx, y, r * .15);
    glint(q, cx - r * .6, y - r * .63, d * .15);
  }

  // Multa. Barra de patrulla con módulos de luz y escudo central.
  function siren(q, x, y, d, step, t, i, age, kick) {
    const red = i < 2, on = age >= 0, h = round(d * .67), l = x - step / 2, top = y - (h >> 1);
    const play = OPT.flash ? .5 + .5 * Math.sin(t * 12 + (red ? 0 : Math.PI)) : .4;
    if (i !== 2 && on) glow(q, red ? AUX.gr : AUX.gc, x, y, d * 1.22, .22 + .65 * play);
    box(q, '#0b061c', l, top - 3, step, h + 7);
    box(q, '#9eb1da', l + 1, top - 1, step - 2, h + 3);
    box(q, '#172344', l + 1, top, step - 2, h);
    if (i !== 2) {
      const c = !on ? '#333459' : red ? '#dc1142' : '#045df8';
      const hi = !on ? '#55597f' : red ? '#ff8c72' : '#54ecff';
      box(q, c, l + 2, top + 1, step - 4, h - 2);
      box(q, hi, l + 3, top + 2, step - 6, Math.ceil(h * .56));
      if (on) {
        const half = round(step * (.055 + play * .14));
        box(q, '#fff8da', x - half, top + 3, 2 * half, h - 7);
        glint(q, x, y - h * .3, d * (kick * .63 + play * .2));
      }
      for (let j = 3; j < h - 2; j += 4) box(q, '#1b103b35', l + 2, top + j, step - 4, 1);
    } else {
      const r = d * (.42 + .06 * kick);
      for (let j = -round(r); j <= r; j++) {
        const half = round(r * (.87 - .66 * (Math.max(0, j) / r) ** 2));
        box(q, on ? '#ffdf68' : '#8886ae', x - half, y + j, 2 * half, 1);
        if (Math.abs(j) < r * .8) box(q, '#141a47', x - half + 2, y + j, 2 * half - 4, 1);
      }
      if (on) {
        const size = round(r * 1.44);
        const star = ratingIcon(true);
        q.drawImage(star, x - (size >> 1), y - (size >> 1), size, size);
      }
    }
  }

  const themes = {
    pana:  { draw: bass,     title: 'green', bg: '#1b0738', mid: '#3b176a', face: '#8d31ef', edge: '#c8ff44' },
    james: { draw: juice,    title: 'gold',  bg: '#053427', mid: '#09553b', face: '#89bd08', edge: '#ffdd33' },
    norma: { draw: stampede, title: 'pink',  bg: '#380c36', mid: '#681543', face: '#ec307d', edge: '#ffb5d4' },
    yesi:  { draw: burnout,  title: 'fire',  bg: '#081e39', mid: '#034855', face: '#ef197f', edge: '#34ffeb' },
    multa: { draw: siren,    title: 'ice',   bg: '#0c1336', mid: '#172967', face: '#2052de', edge: '#ff3459' }
  };

  // Fondos en caché por personaje y tamaño de vista.
  const plates = {};
  function backdrop(ch, a, w, h, edge) {
    const key = ch + w + ':' + h;
    if (plates[key]) return plates[key];
    const [c, q] = mkc(w, h + 7);
    box(q, '#0b051b', 0, 0, w, h + 7);
    box(q, a.edge, 0, h, w, 3); box(q, a.face, 0, h + 3, w, 2);
    if (ch === 'multa') {
      for (let i = 0; i < w; i += 10) {
        box(q, '#e0eeff', i, h, 5, 3); box(q, '#234efb', i + 5, h + 3, 5, 2);
      }
    }
    q.beginPath(); q.rect(0, 0, w, h); q.clip();
    box(q, a.bg, 0, 0, w, h);
    q.fillStyle = a.mid;
    para(q, edge, 0, w * .49, h, .68);
    if (ch === 'multa') {
      for (let i = 0; i < w; i += 17) {
        const y = round(h * .5 + i * 11 % (h >> 2));
        box(q, '#0a0a28', i, y, 16, h - y);
        for (let j = y + 3; j < h; j += 6) box(q, '#3952a5', i + (j % 3) * 4 + 2, j, 2, 3);
      }
    } else if (ch === 'norma') {
      for (let i = 0; i < 21; i++) {
        const x = i * 73 % w, y = (i * 47 + 7) % h, s = round(h * (.04 + (i % 4) * .014));
        for (let j = 0; j < 5; j++) disk(q, '#a72e645e', x + s * Math.sin(j * TAU / 5), y + s * Math.cos(j * TAU / 5), s * .7);
        disk(q, '#ffd46488', x, y, s * .5);
      }
    } else if (ch === 'james') {
      for (let i = 0; i < 27; i++) {
        const x = i * 89 % w, y = (i * 53 + 7) % h, s = round(h * (.028 + (i % 4) * .024));
        disk(q, '#88cd434d', x, y, s); disk(q, '#ffec6566', x - s * .3, y - s * .3, s * .31);
      }
    } else {
      q.fillStyle = ch === 'pana' ? '#8132ad60' : '#19dccc55';
      for (let i = 0; i < w; i += 35) para(q, i, 0, i % 2 ? 7 : 2, h, ch === 'pana' ? .5 : 1.4);
    }
    q.fillStyle = a.face; para(q, -h, 0, edge + h, h, .44);
    q.fillStyle = a.edge; para(q, -h, 0, edge * .47 + h, h, .44);
    q.fillStyle = '#0c051f'; para(q, edge, 0, 9, h, .44);
    q.fillStyle = a.edge; para(q, edge + 2, 0, 4, h, .44);
    return plates[key] = c;
  }

  return function (v) {
    const {g:q, r, w, h} = v, a = themes[r.ch], t = RATING_DURATION - v.superT;
    const small = h < 200, wide = w > 400, row = small && wide;
    const height = small ? 54 : wide ? 107 : 75, edge = round(w * (row ? .14 : wide ? .28 : .23));
    const enter = ease.out(clamp(t / RATING_TIMES[0], 0, 1));
    const leave = ease.in(clamp(1 - v.superT / .27, 0, 1));
    const dx = round((1 - enter) * w * .24);
    q.save();
    q.beginPath(); q.rect(0, 0, w, height + 7); q.clip();
    q.translate(0, round((enter - 1 - leave) * (height + 10)));
    q.drawImage(backdrop(r.ch, a, w, height, edge), 0, 0);
    q.beginPath(); q.rect(0, 0, w, height); q.clip();
    for (let i = 0; i < 24; i++) {
      const x = Math.floor(mod(i * 137 - t * (670 + i * 17), w + 150)) - 120;
      const color = r.ch === 'multa' && i % 2 ? '#49bcff' : a.edge;
      box(q, color + (i % 3 ? '33' : '55'), x, (7 + i * 31) % height, 20 + i * 11 % 100, i % 4 ? 1 : 2);
    }
    const kick5 = OPT.flash ? Math.sin(Math.PI * clamp((t - RATING_TIMES[4]) / .2, 0, 1)) : 0;
    const f = faceS(r.ch, r.col), size = round(height * (1.78 - .14 * t + kick5 * .075));
    const fx = round(edge * .54 - size * (wide || small ? .55 : .47) - dx);
    q.drawImage(f.img, f.x, f.y, f.w, f.h, fx, -round(size * .05), size, size);

    const left = round(edge + height * .44 + 9), right = w - (row ? 227 : 8);
    const center = round((left + right) / 2) + dx, mid = row ? w - 112 + dx : center;
    const step = row ? 29 : small ? 29 : wide ? 54 : 31;
    const d = row ? 35 : small ? 23 : wide ? 45 : 32, y = row ? 27 : small ? 40 : wide ? 78 : 54;
    if (r.ch === 'multa' && OPT.flash) {
      for (const dir of [-1, 1]) {
        q.fillStyle = dir > 0 ? '#39aeff32' : '#ff31553c';
        para(q, mid + dir * 1.5 * step - 8, 0, 17, height, dir * (.9 + Math.sin(t * 8) * .4));
      }
    }
    for (let i = 0; i < RATING_TIMES.length; i++) {
      const age = t - RATING_TIMES[i] + 1e-9, kick = age < 0 ? 0 : 1 - ease.out(clamp(age / .21, 0, 1));
      a.draw(q, mid + (i - 2) * step, y, d, step, t, i, age, kick);
    }
    const fn = wide ? 'k44' : 'k26', cap = ASSETS.fonts[fn].cap;
    const scale = Math.min(row ? .95 : small ? .9 : 1, (right - left) / textW(r.C.sp, fn));
    const ty = round(((row ? height : small ? 27 : wide ? 52 : 35) - cap * scale) / 2);
    text(q, r.C.sp, center, ty + (r.ch === 'pana' ? 2 : 0), fn, a.title, .5, scale + kick5 * .015);
    q.restore();
  };
})();
function drawSuperBanner(v) { superBanners(v); }
