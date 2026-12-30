// A Todo Gas. El reloj de la carrera controla el turbo. Dibujar un segundo
// cuadro (pantalla rápida o fotomulta) no vuelve a acelerar la cámara.
class SpeedFX {
  constructor() {
    this.heat = this.boost = this.punch = this.kick = this.lastTurbo = 0;
  }

  tick(r) {
    if (r.st === 'crash' || r.out || r.done || G.state !== 'run') {
      this.heat = this.boost = this.punch = this.kick = this.lastTurbo = 0;
      return;
    }
    this.heat = clamp((r.v - 28) / 58, 0, 1);
    this.kick = r.turbo > this.lastTurbo + .3 ? 1 : this.kick * .89;
    this.lastTurbo = r.turbo;
    this.boost += ((r.turbo > 0 ? 1 : 0) - this.boost) * .19;
    this.punch = this.boost * .75 + this.kick * .37;
  }

  // Mantiene las ruedas sobre la misma línea de asfalto al abrir el ángulo.
  // Los valores base de la vista quedan disponibles para choques y HUD.
  static camera(v, photo) {
    const motion = OPT.shake && !photo;
    const heat = motion ? v.speed.heat : 0, punch = motion ? v.speed.punch : 0;
    const k = v.k * (1 - .082 * heat - .039 * punch);
    const hy = v.hy + Math.round((17 * heat + 6 * punch) * v.h / H);
    const vib = (.91 * heat * heat + .63 * punch) * Math.min(v.w / W, v.h / H);
    v.F = v.F0 * v.f * (1 - .165 * heat - .089 * punch);
    v.cz = v.r.z - v.F / k;
    v.shiftX = v.sh[0] + vib * (Math.sin(37 * G.t) + .52 * Math.sin(69 * G.t));
    v.H0 = hy + v.sh[1] + (v.pt || 0) * (v.h / H)
      + vib * (.63 * Math.sin(85 * G.t) + .17 * Math.sin(45 * G.t));
    v.cy = G.tr.yAt(v.r.z) + (v.yy || 0) + (v.gy - hy) / k;
  }
}

const SpeedArt = (() => {
  const rand = RNG(884), sat = x => clamp(x, 0, 1);
  const grain = Array.from({ length: 120 }, () => ({
    x: (rand() - .5) * 12, z: rand() * 37, size: 1.15 + rand() * 2.35, light: rand()
  }));
  const rays = Array.from({ length: 76 }, (_, i) => ({
    side: i % 2 ? 1 : -1, slope: rand() - .43, seed: rand(),
    width: rand() * 1.6 + .4, length: rand() * .38 + .12, rate: rand() * .4 + .3
  }));
  function band(q, color, x1, y1, w1, x2, y2, w2) {
    q.fillStyle = color; q.beginPath();
    q.moveTo(x1 - w1, y1); q.lineTo(x1 + w1, y1);
    q.lineTo(x2 + w2, y2); q.lineTo(x2 - w2, y2); q.fill();
  }

  // Las marcas se proyectan en los mismos segmentos que el camino. Al doblar
  // siguen la curva y al bajar una loma se ocultan detrás de la cresta.
  function asphalt(v, q) {
    const { heat, punch } = v.speed;
    const step = 1 + QL.v + (v.w < W || v.h < H ? 1 : 0);
    const night = v.T.night, paint = night ? '#4de5ff' : '#ffdf23';
    q.save();
    for (let i = 0; i < grain.length; i += step) {
      const g = grain[i], d = mod(g.z - v.cz, 37);
      if (d < 1 || d >= 28) continue;
      const z = v.cz + d, p = v.proj(z, g.x, 0);
      if (!p || p.y > p.clip + 2) continue;
      const u = v.proj(z + g.size * (.3 + heat + punch * .69), g.x, 0);
      if (!u || u.y > v.h || u.y > p.y) continue;
      q.globalAlpha = (.23 + .36 * g.light) * (1 - d / 28) * heat;
      band(q, g.light > .56 ? (night ? '#95e8ff' : '#fff6d5') : '#0e0626',
        p.x, p.y, .022 * p.s * g.size, u.x, u.y, .35);
    }
    for (let z = 12 * Math.ceil((v.cz + .5) / 12); z < v.cz + 63; z += 12) {
      for (const x of [-5.89, 5.89]) {
        const p = v.proj(z, x, 0), u = v.proj(z + 2.7, x, 0);
        if (!p || !u || p.y > p.clip + 1 || u.y > v.h + 5 || u.y > p.y) continue;
        const a = p.s * .07, b = u.s * .054, alpha = heat * sat((63 - p.Z) / 31);
        q.globalAlpha = .92 * alpha;
        band(q, paint, p.x, p.y, a, u.x, u.y, b);
        if (QL.v < 2 && OPT.flash) {
          q.globalAlpha = .37 * alpha;
          band(q, paint, p.x, p.y, 3 * a, u.x, u.y, 2 * b);
          q.globalAlpha = .75 * alpha;
          band(q, '#fff', p.x, p.y, .53 * a, u.x, u.y, 0);
        }
      }
    }
    q.restore();
  }

  function wake(v, q, p) {
    const r = v.r, s = p.s / 49;
    const alpha = (.1 * sat(2 * v.speed.heat) + .34 * v.speed.punch) * (OPT.flash ? 1 : .4);
    q.save();
    for (const side of [-1, 1]) {
      for (let n = 0; n < (QL.v === 2 ? 2 : 4); n++) {
        const t = mod(r.z * .066 + n * .25, 1);
        const sx = p.x + (side * (19 + 10 * n) + r.lean * 17) * s, sy = p.y - (31 + n * 7) * s;
        const x = sx + (side * 32 - r.vx * 3.2) * t * s, y = sy + t * 84 * s;
        q.globalAlpha = alpha * Math.sin(Math.PI * t);
        q.fillStyle = n % 2 ? '#fbffff' : v.T.night ? '#ffb039' : '#6efcff';
        q.beginPath(); q.moveTo(x, y); q.lineTo(x + side * 4 * s, y + 34 * s);
        q.lineTo(sx, sy); q.fill();
      }
    }
    q.restore();
  }

  // Una sola superficie auxiliar por tamaño, reutilizada en todas las vistas.
  // Sólo se difumina la periferia. El HUD todavía no está en el lienzo.
  const buffers = new Map();
  function buffer(w, h) {
    const key = w * 1000 + h;
    if (!buffers.has(key)) {
      const [canvas, ctx] = mkc(w, h);
      const mask = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      mask.addColorStop(0, '#0000'); mask.addColorStop(.45, '#0000');
      mask.addColorStop(.70, '#0006'); mask.addColorStop(1, '#000');
      buffers.set(key, { canvas, ctx, mask });
    }
    return buffers.get(key);
  }
  function blur(v, q, cx, cy) {
    const { heat, punch } = v.speed, { w, h } = v;
    if (QL.v === 2 || !OPT.shake || heat < .04) return;
    const multi = w < W || h < H;
    const count = QL.v ? (multi ? 2 : 3) : multi || touchOn ? 4 : 7;
    const { canvas, ctx, mask } = buffer(w, h);
    const radius = .069 * heat + .073 * punch;
    ctx.save(); ctx.translate(cx, cy);
    for (let i = 0; i < count; i++) {
      const k = 1 + radius * (1 - i / count);
      ctx.globalAlpha = 1 / (i + 1);
      ctx.drawImage(v.c, -cx * k, -cy * k, w * k, h * k);
    }
    ctx.globalCompositeOperation = 'destination-in'; ctx.globalAlpha = 1;
    ctx.scale(w * .47, h * .58); ctx.fillStyle = mask; ctx.fillRect(-3, -3, 6, 6);
    ctx.restore();
    q.save(); q.globalAlpha = (.14 + .36 * heat + .32 * punch) * sat(heat * 3);
    q.drawImage(canvas, 0, 0); q.restore();
  }

  function ray(q, x, y, dx, dy, width, color, opacity) {
    q.globalAlpha = sat(opacity); q.fillStyle = color;
    q.beginPath(); q.moveTo(x, y - width); q.lineTo(x - dx, y - dy); q.lineTo(x, y + width); q.fill();
  }

  function overlay(v, q) {
    const { w, h, r } = v, { heat, punch } = v.speed;
    const cx = w / 2 - clamp(r.vx * 2.6, -56, 56) * w / W, cy = v.H0 - 5 * h / H;
    blur(v, q, cx, cy - 2 * h / H);
    if (!OPT.flash) return;
    q.save();
    const count = (20 + heat * 26 + punch * 30) * Math.sqrt(w * h / (W * H)) / (1 + .55 * QL.v);
    for (let i = 0; i < rays.length && i <= count; i++) {
      const l = rays[i], t = mod(l.seed + r.z * l.rate * .106, 1);
      const d = 182 + 262 * t * t, dx = l.side * d * w / W, dy = d * l.slope * 1.66 * h / H;
      const x = cx + dx, y = cy + dy;
      if (y < 0 || y > h + 34 || x < -w * .27 || x > w * 1.27) continue;
      const a = sat(t * 4) * sat((1 - t) * 6) * sat(heat * 3);
      const length = (.35 * heat + .53 * punch + .11) * l.length;
      const color = i % 4 ? '#f3feff' : v.T.night ? '#ff953e' : '#13ecff';
      ray(q, x, y, dx * length, dy * length, l.width * (.54 + heat * .4 + punch * .48) * h / H,
        color, (.10 + .28 * heat + .36 * punch) * a);
    }
    q.globalCompositeOperation = 'lighter';
    for (const c of G.carsNear(v.cz, 16, 0)) {
      if (c.dead > G.t || c.z - v.cz < 1.2) continue;
      const p = v.proj(c.z, c.x, c.big ? .95 : .78);
      if (!p || p.y > p.clip + 1 || Math.abs(p.x - w / 2) < w * .106) continue;
      const sp = SPR[(c.big ? 'trucks.' : 'cars.') + c.s];
      const hw = sp.w * CARD[c.s] * 1.28 / sp.h * .36 * p.s;
      const strength = sat((16 - p.Z) / 10) * heat, size = strength * h / H;
      for (const dir of [-1, 1]) {
        const x = p.x + hw * dir, y = p.y;
        if (Math.abs(x - cx) < w * .094) continue;
        const dx = (x - cx) * .53 * strength, dy = (y - cy) * .53 * strength;
        ray(q, x, y, dx, dy, 8.3 * size, '#ff9922', .24 * strength);
        ray(q, x, y, dx, dy, 3.6 * size, '#ffb636', .76 * strength);
        ray(q, x, y, dx * .75, dy * .75, 1.2 * size, '#fffbe1', strength);
      }
    }
    q.restore();
  }
  return { asphalt, wake, overlay };
})();
