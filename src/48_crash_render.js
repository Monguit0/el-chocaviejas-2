/* Choques de barrio. El primer plano se dibuja después del tráfico y
   antes del HUD. Todas las trayectorias usan pasos de la carrera a 60 Hz. */
const CrashArt = (() => {
  const patterns = new Map(), outlines = new Map();
  const unit = n => clamp(n, 0, 1);
  let tire, glow, streak;

  function polygon(q, color, ...points) {
    q.fillStyle = color;
    q.beginPath();
    q.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) q.lineTo(points[i], points[i + 1]);
    q.closePath();
    q.fill();
  }

  function wheelSprite() {
    const [el, q] = mkc(60, 60);
    q.translate(30, 30);
    function ring(radius, color) {
      q.beginPath(); q.fillStyle = color;
      q.arc(0, 0, radius, 0, TAU); q.fill();
    }
    ring(29, '#0d0720'); ring(27, '#36344e');
    for (let i = 0; i < 18; i++) {
      q.rotate(TAU / 18);
      q.fillStyle = '#111027'; q.fillRect(-1, 21, 3, 7);
      q.fillStyle = '#767292'; q.fillRect(-5, 25, 4, 2);
    }
    ring(23, '#171322'); ring(19, '#070717'); ring(17, '#d6d8f0'); ring(15, '#606480'); ring(13, '#120725');
    for (let i = 0; i < 5; i++) {
      q.rotate(TAU / 5);
      q.fillStyle = '#8a8dac'; q.fillRect(-2, -16, 4, 13);
      q.fillStyle = '#eae8ff'; q.fillRect(-2, -16, 2, 12);
    }
    ring(7, '#070718'); ring(5, '#f34a14'); ring(3, '#ffb327');
    q.fillStyle = '#fff'; q.fillRect(-3, -3, 3, 2);
    return el;
  }

  // La forma del abanico es fija por piloto, sin consumir azar de la carrera.
  function pattern(index) {
    const rand = RNG(6093 + index * 247), jets = [], chips = [];
    for (let i = 0; i < 77; i++) {
      const slope = -.33 + rand() ** 1.3 * 1.67;
      const speed = 460 + rand() * 1540;
      const angle = i < 24 ? slope : rand() * .96 - .36;
      jets.push({ vx: (i % 2 ? 1 : -1) * Math.cos(angle) * speed,
        vy: -Math.sin(angle) * speed, delay: i < 24 ? 0 : rand() * .142,
        life: .1 + rand() * .20, width: rand() * 2.5 + .85 });
    }
    for (let i = 0; i < 31; i++) {
      chips.push({ vx: (i % 2 ? -1 : 1) * (155 + rand() * 590),
        vy: -(72 + rand() * 612), spin: (rand() - .5) * 18,
        delay: rand() * .114, size: 2 + rand() ** 3 * 9, glass: i % 4 < 3 });
    }
    return { jets, chips };
  }

  function build() {
    tire = wheelSprite();
    ['rappi', 'norma', 'james', 'yesi', 'pana', 'multa'].forEach((ch, i) => patterns.set(ch, pattern(i)));
    // Gradiente y chispa precalculados para los teléfonos y la pantalla partida.
    const [halo, q] = mkc(128, 128), g = q.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [stop, color] of [[0, '#ffdf8c'], [.32, '#ff7406bb'], [.6, '#f3210752'], [1, '#c61e0000']])
      g.addColorStop(stop, color);
    q.fillStyle = g; q.fillRect(0, 0, 128, 128); glow = halo;
    const [spark, s] = mkc(144, 12);
    polygon(s, '#ff4e12', 143, 8, 134, 12, 4, 6, 133, 0, 141, 4);
    polygon(s, '#ffc42c', 142, 6, 130, 10, 19, 6, 130, 2);
    polygon(s, '#fffde5', 141, 6, 131, 9, 49, 6, 131, 3);
    streak = spark;
  }

  function hot(q, x, y, w, h, a) {
    if (!OPT.flash || a <= 0) return;
    q.save(); q.globalCompositeOperation = 'lighter'; q.globalAlpha *= unit(a);
    q.drawImage(glow, x - w, y - h, w * 2, h * 2); q.restore();
  }

  function trail(q, x, y, dx, dy, width, opacity = 1) {
    const length = Math.hypot(dx, dy);
    if (length < 1 || opacity <= 0) return;
    q.save(); q.translate(Math.round(x), Math.round(y)); q.rotate(Math.atan2(dy, dx));
    q.globalAlpha *= unit(opacity);
    q.drawImage(streak, -length * 1.38, -width * 1.2, length * 1.38 + 2, width * 2.4);
    q.restore();
  }

  function sparks(q, jets, x, y, frame, landing, speed, lite) {
    if (frame < 0 || frame > 23) return;
    const count = landing ? 45 : jets.length;
    for (let i = 0; i < count; i++) {
      if (lite && i % 4 > 1) continue;
      const j = jets[i], t = frame / 60 - j.delay;
      if (t < 0 || t >= j.life) continue;
      const m = 1 - t / j.life, travel = .036 + t * (1 - t * .88);
      const vx = j.vx * speed * (landing ? .78 : 1);
      const vy = landing ? -Math.max(95, Math.abs(j.vy * speed) * .68) : j.vy * speed;
      const ky = landing ? .70 : 1;
      const px = x + vx * travel, py = y + ky * (vy * travel + t * t * 790);
      trail(q, px, py, vx * m * .038, ky * (vy + 1410 * t) * m * .038,
        j.width * (.44 + .67 * m) * (landing ? .77 : 1), m * 4);
      if (!lite && i % 3 === 0 && m > .55) hot(q, px, py, j.width * 5.5, j.width * 4, .52 * m);
    }
  }

  function shards(q, chips, x, y, frame, speed, lite) {
    if (frame < 2 || frame > 69) return;
    for (let i = 0; i < chips.length; i += lite ? 2 : 1) {
      const chip = chips[i], t = (frame - 2) / 60 - chip.delay;
      if (t < 0) continue;
      const dx = chip.vx * speed, dy = chip.vy * speed, g = 1480;
      const land = (Math.sqrt(dy * dy + 2 * g * 65) - dy) / g, rt = t - land;
      if (rt > .29) continue;
      let px = x + dx * (.043 + t), py = y + t * (dy + t * g * .5);
      if (rt > 0) {
        py = y + 65 - (dy + g * land) * .39 * rt + rt * rt * 880;
        px -= rt * dx * .32;
      }
      const l = chip.size * (.75 + t) * (1 - unit((rt - .16) / .13));
      q.save(); q.translate(Math.round(px), Math.round(py)); q.rotate(t * chip.spin + dx);
      q.scale(l * (.52 + .27 * Math.sin(t * chip.spin)), l);
      polygon(q, '#180e29', -1,-.7, .72,-1, 1,-.21, .16,1.7);
      polygon(q, chip.glass ? '#77bfdc' : '#3c314a', -.87,-.56, .58,-.86, .86,-.18, .16,1.4);
      polygon(q, chip.glass ? '#d1ffff' : '#706081', -.87,-.56, .58,-.86, .74,-.41, .2,-.46, .16,1.4);
      polygon(q, '#fff', -.87,-.56, .58,-.86, .67,-.69, -.49,-.3);
      q.restore();
      if (OPT.flash && chip.glass && l > 4 && Math.cos(t * chip.spin * 1.7) > .83) {
        const d = l * .82;
        q.fillStyle = '#b9ffff'; q.fillRect(px - 1, py - d, 3, d * 2); q.fillRect(px - d, py - 1, d * 2, 3);
        q.fillStyle = '#fff'; q.fillRect(px, py - d, 1, d * 2); q.fillRect(px - d, py, d * 2, 1);
      }
    }
  }

  // Coordenadas en píxeles del encuadre original con origen en el asfalto.
  function wheel(q, frame, side) {
    const t = (frame - 8) / 60, dir = -side;
    if (t < 0 || t > .93) return;
    const x = dir * (41 + 420 * t), size = 33 + 75 * t;
    const after = t - (153 + Math.sqrt(153 ** 2 + 2 * 62 * 1120)) / 1120;
    const h = after < 0 ? 62 + 153 * t - 560 * t * t : Math.max(0, after * (280 - 560 * after));
    const y0 = 17 * t, y = y0 - h - size * .48;
    q.save();
    q.fillStyle = '#1607229a'; q.beginPath(); q.ellipse(x, y0, size * .55, size * .12, 0, 0, TAU); q.fill();
    if (after >= 0 && after < .17) {
      hot(q, x, y0, 53, 10, .91 - after * 5);
      for (let i = 0; i < 8; i++)
        trail(q, x - dir * (170 + 112 * i) * after, y0 - 3 - after * (34 + 124 * Math.sin(i) ** 2), -dir * 29, -6, 1.85, 1 - after / .17);
    }
    q.translate(x, y); q.rotate(.22 * dir * Math.sin(16 * t));
    q.scale(.70 + .18 * Math.cos(15 * t), 1); q.rotate(14 * t * dir);
    q.drawImage(tire, -size / 2, -size / 2, size, size); q.restore();
  }

  const throws = [
    // objeto, lado, velocidad lateral, impulso, demora, tamaño, giro
    [3, -1, 315, 429, 8, 43, 7], [2, 1, 302, 241, 5, 40, -8],
    [0, 1, 205, 400, 6, 60, 5.1], [1, -1, 159, 310, 4, 66, -4.2]
  ];
  function luggage(q, ch, frame, side, speed, lite) {
    const gravity = 680;
    for (const [id, way, dx, u, delay, scale, spin] of throws) {
      const t = (frame - delay) / 60;
      if (t < 0 || t >= 1.73 || (lite && id > 1)) continue;
      const first = (u + Math.sqrt(u * u + 2 * gravity * 42)) / gravity;
      const a = t - first, bounce = (gravity * first - u) * .48, second = bounce * 2 / gravity;
      let h = 42 + t * (u - t * gravity * .5);
      if (a > 0) h = a * (bounce - a * gravity * .5);
      if (a > second) h = Math.max(0, (a - second) * (bounce * .37 - (a - second) * gravity * .5));
      const x = side * way * (24 + (t - .23 * Math.max(0, a)) * dx * speed);
      const size = scale * (.46 + Math.min(t, .97) * .56);
      const y0 = Math.min(1.25, t) * (id < 2 ? 13 : 21) + Math.max(0, a) * 42;
      q.save(); q.globalAlpha *= 1 - unit((t - 1.46) / .27);
      q.fillStyle = 'rgba(12,3,24,' + (.6 - unit(h / 260) * .53) + ')';
      q.beginPath(); q.ellipse(x, y0, size * .54, size * .106, 0, 0, TAU); q.fill();
      if (a > 0 && a < .115) {
        hot(q, x, y0, 35, 12, .92 - a * 8);
        for (let i = -2; i <= 2; i++) trail(q, x + i * 217 * a, y0 - 270 * a * (1 - Math.abs(i) * .27), i * 5, -3, 1.6);
      }
      q.translate(Math.round(x), Math.round(y0 - h - size * .45)); q.rotate(t * spin * side + .27 * id);
      q.drawImage(crashPropIcon(ch, id), -size * .5, -size * .5, size, size); q.restore();
    }
  }

  function grit(q, x, b, jets, speed, lite) {
    if (b < 0 || b > 33) return;
    const t = b / 60, d = 1 - (1 - t) ** 4, width = 56 + 28 * d;
    const dust = SPR['fx.du' + Math.min(3, b >> 3)];
    q.save(); q.globalAlpha *= unit(1.45 - t * 3.2);
    for (const i of [-1, 1]) drawC(q, dust, x + i * (24 + d * 90), -8 - 37 * d, width / dust.w, .16 * i, i < 0);
    q.restore();
    for (let j = 0; j < 20; j++) {
      const px = x + (j % 2 ? 1 : -1) * (95 + j * 27) * t, py = t * (-75 - (j * 73) % 235 + t * 644);
      if (py >= 2) continue;
      const s = 1 + j % 4;
      q.fillStyle = '#200d2a'; q.fillRect(px, py, s * 2, s + 2);
      q.fillStyle = '#c4b7ad'; q.fillRect(px, py, s + 1, 2);
    }
    hot(q, x, -9, 117, 34, 1 - b / 14);
    sparks(q, jets, x, -16, b, true, speed, lite);
  }

  // Contorno del recorte de caída, sin duplicar la hoja completa del personaje.
  function outline(r) {
    const sp = chS(r.ch, 'crash', r.col);
    if (outlines.has(sp.key)) return outlines.get(sp.key);
    const [img, ctx] = mkc(sp.w, sp.h);
    ctx.drawImage(sp.img, sp.x, sp.y, sp.w, sp.h, 0, 0, sp.w, sp.h);
    const mask = color => ({ ...sp, img: silSheet(img, color), x: 0, y: 0 });
    const art = { sp, rim: mask('#fff2a9'), dark: mask('#150a25') };
    outlines.set(sp.key, art);
    return art;
  }

  function draw(v, q, r) {
    const { side, frame: f, bounce, fast } = r.crashFX;
    const p = v.proj(r.z, r.x, 0), c = v.proj(r.z, r.x + Math.sin(r.crot) * .3, r.cy);
    if (!p || !c) return;
    const { jets, chips } = patterns.get(r.ch);
    const { sp, rim, dark } = outline(r);
    const scale = p.s / 53, speed = fast ? 1.17 : 1;
    const lite = QL.v > 0 || v.w < W || v.h < H;
    const flight = unit((f - 7) / 114);
    const spread = OPT.shake ? (fast ? 97 : 79) : 38;
    const dx = side * spread * Math.sin(Math.PI * flight) * Math.min(1, v.w / (W * scale));
    const x = (c.x - p.x) / scale + dx;
    // Encuadrar el salto sin alterar la altura ni el tiempo de vuelo.
    let y = (c.y - p.y) / scale - 53 * .85;
    const top = (p.y - v.h * .355) / scale;
    y += Math.max(0, -y - top) ** 2 * .00315;
    y = Math.max(y, -p.y / scale + 64);
    const rot = r.cy < .02 && Math.abs(r.cvy) < 1 ? -1.35 : r.crot * 2.2;
    const sc = RH * 1.25 * 53 / 127, root = -side * 12;
    v.shadow(q, { ...p, x: p.x + dx * scale }, 1.6);
    q.save(); q.translate(p.x, p.y); q.scale(scale, scale);
    if (f < 33) {
      const k = unit((f - 1) / 29);
      if (f >= 5) {
        const ex = SPR['fx.ex' + Math.min(3, Math.floor(k * 4))];
        q.save(); q.globalAlpha *= unit(2.5 - k * 2.6);
        drawC(q, ex, root, -47 - 53 * k, (150 + 115 * k) / ex.w, .13 * side); q.restore();
      }
      hot(q, root, -54, 228, 167, 1.05 - 1.3 * k);
      hot(q, root, -1, 213, 29, .93 - k);
      sparks(q, jets, root, -51, f, false, speed, lite);
    }
    grit(q, dx, bounce, jets, speed, lite);
    shards(q, chips, root, -63, f, speed, lite);
    wheel(q, f, side);
    luggage(q, r.ch, f, side, speed, lite);
    if (f > 9 && f < 29) {
      const a = (f - 9) / 20;
      for (let i = 0; i < 6; i++) {
        const d = i % 2 ? 1 : -1, j = i >> 1, u = a * (1.35 + .15 * j);
        trail(q, x + d * (29 + j * 7), y + 37, side * 18 * u, -(32 + j * 18) * u, 1.55, Math.sin(Math.PI * a) * .8);
      }
    }
    q.save(); q.globalAlpha *= Math.min(.98, unit((117 - f) / 28));
    drawC(q, dark, x + side * 3, y + 4, sc, rot);
    for (const [u, h] of [[-2,0], [2,0], [0,-2], [0,2]]) drawC(q, rim, x + u, y + h, sc, rot);
    q.restore();
    drawC(q, r.flash > 0 && OPT.flash ? sil(sp, '#fff') : sp, x, y, sc, rot);
    if (OPT.flash && f >= 2 && f < 23) {
      const a = 1 - f / 23;
      for (let i = 0; i < 16; i++) {
        const angle = i * 2.4, ux = Math.cos(angle), uy = Math.sin(angle) * .79;
        const radius = 104 + i * 3 + f * (8 + i * .3);
        trail(q, ux * radius, -72 + uy * radius, ux * (76 + i * 2) * a, uy * 83 * a, (1 + i % 4) * a + .45, a);
      }
    }
    q.restore();
  }
  function flash(q, f, w, h) {
    if (!OPT.flash || f >= 12) return;
    q.fillStyle = f < 2 ? 'rgba(255,255,255,.75)' : 'rgba(255,228,167,' + .32 * (1 - (f - 2) / 10) ** 2 + ')';
    q.fillRect(0, 0, w, h);
  }

  return { build, draw, flash, outline };
})();
