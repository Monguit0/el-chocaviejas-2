/* ============================================================
   RENDER: calle por líneas de barrido + sprites escalados
   ============================================================ */
const [CV, g] = mkc(W, H); const AUX = {};
function buildAux() {
  buildPizzaFX();
  buildCrashProps();
  CrashArt.build();
  buildTrailFX();
  let [c, q] = mkc(96, 24); for (let y = 0; y < 24; y++) for (let x = 0; x < 96; x++) { const d = Math.hypot((x - 48) / 48, (y - 12) / 12); if (d < .82 || (d < 1 && (x + y) & 1)) { q.fillStyle = 'rgba(8,0,24,.5)'; q.fillRect(x, y, 1, 1); } } AUX.sh = c;
  const glow = (n, col) => { const [c, q] = mkc(64, 64); for (let r = 8; r > 0; r--) { q.globalAlpha = .09 + (8 - r) * .03; q.fillStyle = col; q.beginPath(); q.arc(32, 32, r * 4, 0, TAU); q.fill(); } AUX[n] = c; };
  glow('gy', '#ffd070'); glow('gw', '#fff6d8'); glow('gp', '#ff50c8'); glow('gc', '#50e8ff'); glow('gr', '#ff3030');
  [c, q] = mkc(W, H); const gr = q.createRadialGradient(W / 2, H * .5, H * .35, W / 2, H * .5, W * .62); gr.addColorStop(0, 'rgba(10,0,30,0)'); gr.addColorStop(1, 'rgba(10,0,30,.62)'); q.fillStyle = gr; q.fillRect(0, 0, W, H); AUX.vig = c;
  // franjas diagonales para menús
  [c, q] = mkc(64, 64); q.fillStyle = '#fff'; q.beginPath(); q.moveTo(0, 32); q.lineTo(32, 0); q.lineTo(64, 0); q.lineTo(0, 64); q.fill(); q.beginPath(); q.moveTo(32, 64); q.lineTo(64, 32); q.lineTo(64, 64); q.fill(); AUX.dg = c;
  AUX.ban = {};
}
function banner(kind) {
  if (AUX.ban[kind]) return AUX.ban[kind]; const [c, q] = mkc(512, 72); const cf = { start: ['LARGADA', '#e01848', '#7a0838', 'gold'], finish: ['META', '#15131f', '#2c2940', 'gold'], control: ['CONTROL ALCOHOLEMIA', '#1a4ad0', '#0c2480', 'white'], stage: ['OTRO BARRIO', '#8a18c0', '#45086a', 'gold'], record: ['TU RÉCORD', '#d89a10', '#8a4a08', 'white'] }[kind];
  q.fillStyle = '#0c0818'; q.fillRect(0, 0, 512, 72); q.fillStyle = cf[1]; q.fillRect(3, 3, 506, 66); q.fillStyle = cf[2]; q.fillRect(3, 40, 506, 29);
  if (kind === 'finish') for (let x = 0; x < 32; x++) for (let y = 0; y < 4; y++) { if (x > 8 && x < 23) continue; q.fillStyle = (x + y) & 1 ? '#fff' : '#14101e'; q.fillRect(3 + x * 15.8, 3 + y * 16.5, 16, 17); }
  else for (let x = 0; x < 512; x += 24) { q.fillStyle = 'rgba(255,255,255,.12)'; q.fillRect(x, 3, 12, 66); }
  q.fillStyle = 'rgba(255,255,255,.5)'; q.fillRect(3, 3, 506, 2); text(q, cf[0], 256, kind === 'control' ? 25 : 18, kind === 'control' ? 'b28' : 'k44', cf[3], .5); return AUX.ban[kind] = c;
}

class View {
  constructor(r, x, y, w, h) {
    this.r = r; this.X = x; this.Y = y; this.w = w; this.h = h; [this.c, this.g] = mkc(w, h); this.cx = r.x * .8; this.trauma = 0; this.pops = []; this.co = null; this.bgx = 0; this.t = 0; this.f = 1; this.zoomT = 0; this.superT = 0; this.n = 0; this.sh = [0, 0]; this.shown = 0;
    this.speed = new SpeedFX();
    this.shiftX = 0;
    if (r.human >= 0) CrashArt.outline(r);
    const small = h < 200; this.k = w >= 600 ? (small ? 34 : 53) : (small ? 27 : 38); this.F0 = w >= 600 ? (small ? 215 : 360) : (small ? 170 : 290); this.hy = h * (small ? .40 : .45); this.gy = h * (small ? .93 : .915);
    this.SX = new Float32Array(120); this.SY = new Float32Array(120); this.SC = new Float32Array(120);
  }
  callout(s, sty = 'gold', big) { if (this.co && this.co.big && !big && this.co.t < .8) { this.pop(s, sty); return; } this.co = { s, sty, big, t: 0 }; }
  pop(s, sty = 'white') { this.pops.push({ s, sty, t: 0 }); if (this.pops.length > (this.h < 200 ? 3 : 5)) this.pops.shift(); }
  tick(dt) { // tiempo real
    this.speed.tick(this.r);
    const r = this.r; this.t += dt; this.trauma = Math.max(0, this.trauma - dt * 1.7); const s = this.trauma * this.trauma * OPT.shake, m = this.h < 200 ? .5 : 1; this.sh = [Math.sin(this.t * 71) * 13 * s * m, Math.sin(this.t * 93) * 9 * s * m];
    for (const k of ['zoomT', 'superT', 'crashT', 'noT']) if (this[k] > 0) this[k] = Math.max(0, this[k] - dt * (k === 'zoomT' ? 4 : 1)); if (this.co && (this.co.t += dt) > (this.co.big ? 1.7 : 1.2)) this.co = null; for (const p of this.pops) p.t += dt; this.pops = this.pops.filter(p => p.t < 1.15);
    if (this.fm) this.fm.t += dt;
    const f = r.ext > 0 ? .74 : r.turbo > 0 ? .82 : 1 - clamp((r.v - 50) / 60, 0, .1); this.f += (f - (this.zoomT > .5 ? .03 : 0) - this.f) * Math.min(1, dt * 6); this.shown += (r.score - this.shown) * Math.min(1, dt * 9);
    this.pt = (this.pt || 0) + (G.tr.slope(r.z) * 46 - (this.pt || 0)) * .08; this.yy = lerp(this.yy || 0, r.st === 'crash' ? 0 : r.y * .7, .35); const sg = G.tr.seg(r.z); this.bgx += sg.c * r.v * dt * 300; const tx = clamp(r.x, -8, 8) * (this.w < 400 ? .94 : .8); this.cx += (tx - this.cx) * Math.min(1, dt * 9);
  }
  proj(z, x, y) { const Z = z - this.cz; if (Z < .5) return null; const f = z / SEG - this.b, n = f | 0; if (f < 0 || n >= this.N - 1) return null; const t = f - n, s = this.F / Z; return { x: this.w / 2 + (lerp(this.SX[n], this.SX[n + 1], t) + x - this.cx) * s + this.shiftX, y: this.H0 - (lerp(this.SY[n], this.SY[n + 1], t) + y - this.cy) * s, s, clip: this.SC[n], Z }; }
  render(photo = false) {
    if (!G.objsNear) return; // todavía no corrió el primer paso
    const q = this.g, r = this.r, tr = G.tr, w = this.w, h = this.h, S = tr.S;
    SpeedFX.camera(this, photo);
    this.showSpeed = !photo && (OPT.shake || OPT.flash) && this.speed.heat > 0;
    const b = this.b = clamp(Math.floor(this.cz / SEG), 0, tr.n - 4), N = this.N = Math.min((w < 400 ? 62 : 74) - QL.v * 9, tr.n - b - 1); const sg = tr.seg(r.z), T = THEMES[sg.th]; const H0 = this.H0; this.T = T;
    // --- cielo y skyline
    q.globalAlpha = 1; q.fillStyle = T.sky; q.fillRect(0, 0, w, h); const bg = IMG[T.bg]; if (bg) { const bw = bg.width, by = Math.round(H0 - bg.height + 5); let ox = mod(Math.round(-this.bgx - this.cx * 2 + this.shiftX * .4), bw * 2) - bw * 2; for (let i = 0; ox < w; i++, ox += bw) { if (ox + bw < 0) continue; if (i & 1) { q.save(); q.translate(ox + bw, by); q.scale(-1, 1); q.drawImage(bg, 0, 0); q.restore(); } else q.drawImage(bg, ox, by); } }
    if (T.storm) { const L = G.t % 7.3; if (L < .12 || (L > .2 && L < .28)) { q.fillStyle = `rgba(210,220,255,${.35 * OPT.flash + .06})`; q.fillRect(0, 0, w, H0 + 6); if (L < .02) sfx('explosion', null, .35, .5); } }
    // --- calle, de cerca a lejos con recorte por lomas
    let x = 0, hd = 0, clip = h; const fz = this.cz / SEG - b; hd = -S[b].c * SEG * fz; q.fillStyle = T.gnd[0]; const W2 = w / 2 + this.shiftX, F = this.F;
    for (let n = 0; n <= N; n++) { this.SX[n] = x; this.SY[n] = S[b + n].y; hd += S[b + n].c * SEG; x += hd * SEG; }
    let q0 = r.z; const off0 = lerp(this.SX[Math.floor(r.z / SEG) - b] || 0, this.SX[Math.floor(r.z / SEG) - b + 1] || 0, (r.z / SEG) % 1); for (let n = 0; n <= N; n++) this.SX[n] -= off0;
    for (let n = 0; n < N; n++) {
      const s0 = S[b + n]; let z1 = s0.z - this.cz, z2 = z1 + SEG; this.SC[n] = clip; let t0 = 0; if (z1 < .9) { t0 = (.9 - z1) / SEG; z1 = .9; if (t0 >= 1) continue; }
      const y1 = H0 - (lerp(this.SY[n], this.SY[n + 1], t0) - this.cy) * F / z1, y2 = H0 - (this.SY[n + 1] - this.cy) * F / z2; if (y2 >= clip || y2 >= y1) continue;
      const X1 = lerp(this.SX[n], this.SX[n + 1], t0) - this.cx, X2 = this.SX[n + 1] - this.cx, tex = roadTex(s0.th), i1 = 1 / z1, i2 = 1 / z2, top = Math.max(0, Math.ceil(y2)), bot = Math.min(clip, Math.ceil(y1)) - 1, zb = s0.z + t0 * SEG, Tn = THEMES[s0.th];
      for (let y = bot; y >= top; y--) {
        const t = clamp((y1 - y) / (y1 - y2), 0, 1), z = 1 / lerp(i1, i2, t), u = (z - z1) / (z2 - z1), s = F / z, wz = zb + u * (SEG - t0 * SEG), sx = W2 + lerp(X1, X2, u) * s, hw = 16 * s; if (sx - hw > 0 || sx + hw < w) { q.fillStyle = Tn.gnd[(wz / 6 | 0) & 1]; q.fillRect(0, y, w, 1); }
        if (s0.mark) { const m = s0.mark === 1 ? tex.zebra : tex.check; q.drawImage(m, 0, (wz * 4 | 0) % m.height, TXW, 1, sx - hw, y, hw * 2, 1); } else { const mi = s > 13 ? 0 : s > 3.6 ? 1 : 2, m = tex.m[mi]; q.drawImage(m, 0, Math.floor(mod(wz * PPM, TXH) / (mi === 0 ? 1 : mi === 1 ? 4 : 16)), m.width, 1, sx - hw, y, hw * 2, 1); }
      }
      clip = Math.max(0, Math.min(clip, top));
    }
    if (clip > H0 - 40) { const gr = q.createLinearGradient(0, clip - 9, 0, clip + h * .07); gr.addColorStop(0, T.fog + '00'); gr.addColorStop(.35, T.fog + '90'); gr.addColorStop(1, T.fog + '00'); q.fillStyle = gr; q.fillRect(0, clip - 9, w, h * .07 + 9); }
    if (this.showSpeed) SpeedArt.asphalt(this, q);
    this.sprites(q, S, b, N);
    if (r.crashFX && !r.out) CrashArt.draw(this, q, r);
    this.over(q, w, h, T);
    if (this.showSpeed) SpeedArt.overlay(this, q);
  }
  bill(q, sp, p, hm, o = {}) { // cartel: hm = alto en metros
    let sc = hm * p.s / (o.ref || sp.h), wpx = sp.w * sc, hpx = sp.h * sc; if (wpx < 1) return; const x = p.x - (o.flip ? sp.w - sp.ax : sp.ax) * sc; if (x > this.w || x + wpx < 0) return; let y = p.y - hpx, sh = sp.h, dh = hpx; if (p.y > p.clip + .5 && !o.nc) { const cut = p.y - p.clip; if (cut >= hpx) return; dh -= cut; sh = Math.max(1, sp.h * dh / hpx); }
    const fd = (this.N * SEG - p.Z) / 34; q.globalAlpha = Math.min(1, Math.max(0, fd)) * (o.a ?? 1);
    if (QL.v < 2 && this.T.wet && !o.nr && p.Z < 90 && dh === hpx) { const a = q.globalAlpha; q.save(); q.globalAlpha = a * .2; q.translate(0, p.y * 2); q.scale(1, -1); if (o.flip) { q.translate(x * 2 + wpx, 0); q.scale(-1, 1); } q.drawImage(sp.img, sp.x, sp.y, sp.w, sh, x, y, wpx, dh); q.restore(); }
    if (o.rot) { q.save(); q.translate(p.x, p.y - (o.piv ?? hpx / 2)); q.rotate(o.rot); if (o.flip) q.scale(-1, 1); q.drawImage(sp.img, sp.x, sp.y, sp.w, sp.h, -sp.ax * sc, -hpx + (o.piv ?? hpx / 2), wpx, hpx); q.restore(); }
    else if (o.flip) { q.save(); q.translate(x + wpx, y); q.scale(-1, 1); q.drawImage(sp.img, sp.x, sp.y, sp.w, sh, 0, 0, wpx, dh); q.restore(); }
    else q.drawImage(sp.img, sp.x, sp.y, sp.w, sh, Math.round(x), Math.round(y), Math.round(wpx), Math.round(dh)); q.globalAlpha = 1;
  }
  shadow(q, p, wm, a = 1) { if (p.y > p.clip + 1) return; const w = wm * p.s; q.globalAlpha = a; q.drawImage(AUX.sh, p.x - w / 2, p.y - w * .11, w, w * .22); q.globalAlpha = 1; }
  glow(q, n, x, y, r, a = 1) { q.globalCompositeOperation = 'lighter'; q.globalAlpha = a; q.drawImage(AUX[n], x - r, y - r, r * 2, r * 2); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; }
  sprites(q, S, b, N) {
    const L = [], z1 = this.cz + N * SEG - 1, z0 = this.cz + .6, T = this.T, K = 1.28, tm = G.t, push = (z, f) => { if (z > z0 && z < z1) L.push([z, f]); };
    for (let n = 0; n < N; n++) { const d = S[b + n].deco; if (d) for (const o of d) push(o.z, () => { const sp = SPR[o.s]; if (!sp) return; const p = this.proj(o.z, o.x, 0); if (!p) return; const hop = o.anim === 'hop' ? Math.abs(Math.sin(tm * 9 + o.z)) * .22 : 0; if (hop) p.y -= hop * p.s; this.bill(q, sp, p, o.h * (o.anim === 'beat' ? 1 + Math.max(0, Math.sin(tm * 17)) * .06 : 1), { flip: o.x > 0 && o.anim !== 'hop' }); if (o.glow && p.Z < 130) this.glow(q, 'gy', p.x, p.y - o.h * p.s * .86, p.s * 2.4, .7); }); }
    for (const gt of G.tr.gates) push(gt.z, () => { const p = this.proj(gt.z, 0, 0); if (!p) return; const bn = banner(gt.kind), w = WALK * 2 * p.s, hh = w * 72 / 512, top = p.y - 8.6 * p.s; if (p.y - 6 * p.s > p.clip) return; q.fillStyle = '#0c0818'; const pw = Math.max(1, .5 * p.s); for (const s of [-1, 1]) { const px = p.x + s * w / 2; q.fillStyle = '#0c0818'; q.fillRect(px - pw / 2, top, pw, Math.min(p.y, p.clip) - top); q.fillStyle = '#c8c4d8'; q.fillRect(px - pw / 4, top, pw / 4, Math.min(p.y, p.clip) - top); } q.drawImage(bn, p.x - w / 2, top, w, hh); });
    for (const gt of G.tr.gates) if (gt.kind === 'control') for (const s of [-1, 1]) { push(gt.z - 4, () => { const p = this.proj(gt.z - 4, s * 7.6, 0); p && this.bill(q, SPR['props.cop'], p, 2.6, { flip: s > 0 }); }); push(gt.z - 9, () => { const p = this.proj(gt.z - 9, s * 8.6, 0); p && this.bill(q, SPR['props.barrier'], p, 1.6); }); } else if (gt.kind === 'finish') push(gt.z - 1, () => { const p = this.proj(gt.z - 1, 7.4, 0); p && this.bill(q, SPR['props.marshal'], p, 3, { rot: Math.sin(tm * 8) * .07, piv: 0 }); });
    for (const o of G.objsNear(this.cz, N * SEG)) if (o.t === 'pad') push(o.z + 6, () => { for (let i = 2; i >= 0; i--) { const a = this.proj(o.z + i * 2, o.x, 0), b = this.proj(o.z + i * 2 + 1.5, o.x, 0); if (!a || !b || a.y > a.clip + 2) continue; const on = ((tm * 12 | 0) + 3 - i) % 3 === 0; q.fillStyle = on ? '#fff6a0' : '#ff8a1a'; const A = 1.25 * a.s, B = 1.25 * b.s; q.beginPath(); q.moveTo(a.x - A, a.y); q.lineTo(b.x, b.y - (a.y - b.y) * .5); q.lineTo(a.x + A, a.y); q.lineTo(a.x + A * .55, a.y); q.lineTo(b.x, b.y + (a.y - b.y) * .15); q.lineTo(a.x - A * .55, a.y); q.fill(); if (on && a.Z < 60) this.glow(q, 'gy', a.x, a.y, A * 1.3, .35); } });
    const F2 = { ramp: ['props.ramp', 2.5], barrier: ['props.barrier', 1.75], gomas: ['items.gomas', 2.1], cono: ['items.cono', 1], tacho: ['items.tacho', 1.25], verdura: ['items.verdura', 1], pothole: ['props.pothole', .85], moneda: ['items.moneda', .8], caja: ['items.caja', 1.25] };
    for (const o of G.objsNear(this.cz, N * SEG)) if (!(o.off > 0) && o.t !== 'pad') push(o.z, () => { const p = this.proj(o.z, o.x, o.y || 0); if (!p) return; const f = F2[o.t] || ['items.' + o.t, 1.35], sp = SPR[f[0]], pk = !F2[o.t] || o.t === 'moneda' || o.t === 'caja'; if (pk) { if (p.Z < 70 && o.t !== 'moneda') { const s = this.proj(o.z, o.x, 0); s && this.shadow(q, s, 1.1, .8); this.glow(q, o.t === 'caja' ? 'gy' : 'gc', p.x, p.y - .8 * p.s, 1.3 * p.s, .4 + Math.sin(tm * 8) * .15); } p.y -= (.25 + Math.sin(tm * 5 + o.z) * .12) * p.s; if (o.t === 'moneda') { const k = Math.abs(Math.cos(tm * 5 + o.z * .2)), w = .8 * p.s * Math.max(.15, k); if (p.y < p.clip + 4) q.drawImage(sp.img, sp.x, sp.y, sp.w, sp.h, p.x - w / 2, p.y - .8 * p.s, w, .8 * p.s); return; } } this.bill(q, sp, p, f[1]); if (o.t === 'gomas' && p.Z < 90) this.glow(q, 'gy', p.x, p.y - 1.2 * p.s, (1.7 + Math.sin(tm * 23) * .2) * p.s, .6); });
    for (const d of G.drops) push(d.z, () => { const p = this.proj(d.z, d.x, 0); if (!p) return; this.bill(q, SPR['items.' + d.k], p, (d.k === 'banana' ? .75 : d.small ? 1.1 : 2) * ease.back(Math.min(1, d.t * 5))); if (d.k === 'gomas') this.glow(q, 'gy', p.x, p.y - .8 * p.s, 1.4 * p.s, .5); });
    for (const c of G.carsNear(this.cz, N * SEG)) if (!(c.dead > tm)) push(c.z, () => { const p = this.proj(c.z, c.x, 0); if (!p) return; const sp = SPR[(c.big ? 'trucks.' : 'cars.') + c.s], hm = CARD[c.s] * K, sc = hm / sp.h; if (p.Z < 90) this.shadow(q, p, sp.w * sc * 1.08); const by = Math.sin(tm * 21 + c.z0) * .015; p.y -= by * p.s; if (c.sq > 0) { const k = Math.sin(Math.max(0, c.sq) * 22) * c.sq; q.save(); q.translate(p.x, p.y); q.scale(1 + k * .7, 1 - Math.abs(k) - c.sq * .5); q.translate(-p.x, -p.y); this.bill(q, sp, p, hm, { nr: 1, nc: 1 }); q.restore(); } else this.bill(q, sp, p, hm, { rot: c.hitT > 0 ? Math.sin(c.hitT * 40) * .05 : 0, piv: 0 }); if (p.Z < 170 && p.y - .8 * p.s < p.clip) { const hw = sp.w * sc * .36, yy = p.y - (c.big ? .95 : .78) * p.s, r = (T.night ? 1.5 : T.storm ? 1.1 : .7) * p.s * (.9 + Math.random() * .1); this.glow(q, 'gw', p.x - hw * p.s, yy, r, T.night ? .9 : .5); this.glow(q, 'gw', p.x + hw * p.s, yy, r, T.night ? .9 : .5); } if (c.s === 'police' && p.Z < 140) { const k = (tm * 8 | 0) & 1; this.glow(q, k ? 'gr' : 'gc', p.x + (k ? -1 : 1) * .4 * p.s, p.y - hm * p.s, 1.6 * p.s, .8); } });
    for (const l of G.ladies) push(l.z, () => this.lady(q, l, K)); for (const t of G.throwers) push(t.z, () => { const p = this.proj(t.z, t.x, 0); if (!p) return; const f = t.anim > 0 ? 'throw' : 'fear', sp = SPR[t.k + (t.anim > 0 ? '.throw' : '.w0')]; this.shadow(q, p, 1.2); this.bill(q, sp, p, (sp.h / SPR[t.k + '.w0'].h) * 2.1 * 1.15, { flip: t.x < 0 }); if (p.Z < 90 && !(t.anim > 0)) this.glow(q, 'gr', p.x, p.y - 2.9 * p.s, .5 * p.s, .5 + Math.sin(tm * 10) * .4); });
    for (const s of G.shots) push(s.z, () => { const p = this.proj(s.z, s.x, s.y); if (!p) return; const g0 = this.proj(s.z, s.x, 0); g0 && this.shadow(q, g0, .8, .7); if (isFiveStarPizza(s)) return drawFivePizza(this, q, s, p); if (s.fruitFX) fruitStreak(q, s, p); this.bill(q, SPR['items.' + s.k], p, s.lady ? .95 : s.k === 'pizza' ? .7 : 1, { rot: s.k === 'pizza' ? Math.sin(s.rot) * .5 : s.rot, nr: 1 }); this.glow(q, s.lady ? 'gr' : 'gy', p.x, p.y - .4 * p.s, .9 * p.s, .5); });
    for (const o of G.parts) push(o.z, () => { if (o.crashOwner === this.r && this.r.crashFX) return; const p = this.proj(o.z, o.x, o.y); if (!p || p.y - p.s > p.clip) return; if (o.trailFX) return drawTrailPart(this, q, o, p); if (o.pizzaFX) return drawPizzaPart(this, q, o, p); if (o.dot) { const s = Math.max(1, o.size * p.s); q.fillStyle = o.dot; q.fillRect(p.x - s / 2 | 0, p.y - s / 2 | 0, Math.ceil(s), Math.ceil(s)); return; } const sp = SPR[o.anim ? o.anim[Math.min(o.anim.length - 1, o.t / o.life * o.anim.length | 0)] : o.sp]; if (!sp) return; const e = o.grow ? .5 + ease.out(o.t / o.life) * .7 : 1, ref = o.anim ? SPR[o.anim[1]].h : sp.h; q.globalAlpha = o.life - o.t < .15 && !o.anim ? .6 : 1; drawC(q, sp, p.x, p.y - (o.anim ? sp.h / ref * o.size * p.s * .42 : 0), o.size * e * p.s / ref, o.rot); q.globalAlpha = 1; });
    for (const r of G.rs) push(r.z + (r === this.r ? .01 : 0), () => this.racer(q, r));
    L.sort((a, b) => b[0] - a[0]); for (const l of L) l[1]();
  }
  lady(q, l, K) {
    const p = this.proj(l.z, l.x, l.y); if (!p) return; const ref = SPR[l.k + '.w0'].h, hm = l.h * K, g0 = l.y > 0 ? this.proj(l.z, l.x, 0) : p; this.shadow(q, g0, 1.3, l.y > 2 ? .5 : 1);
    if (l.st === 'fly') { const sp = SPR[l.k + '.fly']; drawC(q, sp, p.x, p.y - hm * .5 * p.s, hm * p.s / ref, l.rot); return; }
    const f = l.st === 'walk' ? 'w' + ((l.t * (3 + l.sp * 2)) % 4 | 0) : l.st === 'sit' ? 'sit' : 'fear', sp = SPR[l.k + '.' + f]; if (l.st === 'fear') p.x += Math.sin(G.t * 50) * .04 * p.s; this.bill(q, sp, p, hm, { ref, flip: l.st === 'walk' && l.d > 0 });
    if (l.parade) paradeMark(q, l, p, hm);
    else if (l.mad && p.Z < 80) this.glow(q, 'gr', p.x, p.y - hm * p.s, .8 * p.s, .6);
  }
  racer(q, r) {
    if (r.out) return; const me = r === this.r, K = 1.25, tm = G.t, ref = 127; let f = 'ride', flip = false, rot = 0; const pit = r.pitch || 0; const p = this.proj(r.z, r.x, r.y); if (!p) return; const g0 = r.y > 0 ? this.proj(r.z, r.x, 0) : p, hm = RH * K, sc = hm * p.s / ref; const S = n => chS(r.ch, n, r.col);
    if (me && r.crashFX) return;
    if (r.st === 'crash') { const c = this.proj(r.z, r.x + Math.sin(r.crot) * .3, r.cy); this.shadow(q, g0, 1.6); drawC(q, r.flash > 0 ? sil(S('crash'), '#fff') : S('crash'), c.x, c.y - .85 * p.s, sc, r.cy < .02 && Math.abs(r.cvy) < 1 ? -1.35 : r.crot * 2.2); return; }
    if (me && this.showSpeed) SpeedArt.wake(this, q, p);
    if (me && r.human >= 0 && r.combo && !r.done && !r.ext && G.mode !== 'tut') comboFX.rider(this, p, g0);
    this.shadow(q, g0, r.ch === 'norma' ? 1.7 : 1.25, r.y > 2 ? .5 : 1);
    if (r.inv > .3 && r.ext <= 0 && 0) return;
    const L = Math.abs(r.lean); if (r.done && r.finPlace <= 3 || G.podium) f = 'win'; else if (r.atk > .04) { f = r.atkK ? 'kick' : 'hit'; flip = r.atkS > 0; } else if (r.y > .05) f = r.slam ? 'slam' : r.trick > 0 && r.trick < .96 ? TRK[r.trK][3] : 'jump'; else if (r.stun > .1 && !(r.spin > 0)) { f = 'panic'; flip = r.vx < 0; } else if (pit > .1) f = pit < .36 || pit > .88 ? 'wheelie' : r.wT > 3 && (r.wT % 2.4) > 1.1 ? 'wone' : 'wst'; else if (r.panT > 0 && L < .5) f = 'taunt'; else if (L > .62) f = 'lean2'; else if (L > .2) f = 'lean1'; if (f === 'lean1' || f === 'lean2') flip = r.lean > 0; if (f === 'wheelie' || f === 'wst' || f === 'wone') rot = r.lean * .16 + (pit > .36 ? Math.sin(tm * 5) * .03 : 0); else if (r.y > .05 && !(r.trick > 0)) rot = r.lean * .22; else if (f === 'ride' || f === 'lean1') rot = r.lean * .07; if (r.spin > 0) { flip = Math.sin(r.spin * 26) > 0; f = 'lean1'; rot = Math.sin(r.spin * 20) * .3; } if (r.trick > 0) { const u = 1 - r.trick, mv = TRK[r.trK][4]; if (mv === 'back') rot = r.trD * ease.io(u) * TAU; else if (mv === 'front') rot = -r.trD * ease.io(u) * TAU; else if (mv === 'spin') { flip = Math.cos(u * TAU * 2) < 0; rot = r.trD * Math.sin(u * TAU) * .25; } else if (mv === 'whip') { flip = (u * 4 | 0) & 1 ? r.trD > 0 : r.trD < 0; rot = r.trD * Math.sin(u * Math.PI) * .35; } else if (mv === 'surf') rot = Math.sin(u * TAU * 1.5) * .22; else rot = Math.sin(u * Math.PI) * r.trD * .14; }
    if (r.pitch > .84) rot += Math.sin(tm * 40) * .04; const sp = S(f), vib = r.y > 0 ? 0 : (Math.sin(tm * 47 + r.id) * .5 + .5) * clamp(r.v / 60, 0, 1) * .02 * p.s; const px = p.x, py = p.y - vib, piv = r.trick > 0 ? hm * .45 * p.s : 0, O = { ref, flip, rot, piv, nc: me, a: r.inv > .3 && r.ext <= 0 && (tm * 16 | 0) & 1 ? .3 : 1 };
    // estela de éxtasis
    if (r.ext > 0) { r.hx = r.hx || []; if (me || !r.hx.length) { r.hx.unshift(r.x); r.hx.length = Math.min(r.hx.length, 16); } const cs = SUPER_STYLE[r.ch].colors; for (let i = 3; i > 0; i--) { const sl = sil(sp, cs[(i + (OPT.flash ? tm * 12 | 0 : 0)) & 3]), k = 1 + i * .07; this.bill(q, sl, { ...p, x: px + ((r.hx[i * 4] ?? r.x) - r.x) * p.s, y: py + i * 1.5 }, hm * k, { ...O, a: .74 - i * .13, nr: 1 }); } } else r.hx = null;
    if (r.turbo > 0 || r.ext > 0) { const fl = AUX.exhaust[r.ch][(tm * 24 | 0) % 3], k = (r.ext > 0 ? .95 : .7) * p.s / 45, cut = fl.w * .24; for (const s of r.ch === 'norma' ? [-1, 1] : [1]) { q.save(); q.translate(px + s * .26 * p.s, py - .42 * p.s); q.rotate(Math.PI / 2 - s * .22 + r.lean * .3); q.globalCompositeOperation = 'lighter'; q.drawImage(fl.img, fl.x + cut, fl.y, fl.w - cut, fl.h, 0, -fl.h * k / 2, (fl.w - cut) * k, fl.h * k); q.restore(); } this.glow(q, SUPER_STYLE[r.ch].glow, px, py - .3 * p.s, 1.5 * p.s, .55); }
    if (this.T.night && r.v > 5) { this.glow(q, 'gr', px + r.lean * .2 * p.s, py - .75 * p.s, .55 * p.s, .7); }
    if (r.ext > 0) powerBike(this, q, r, p);
    const P = { ...p, x: px, y: py };
    if (me && r.trick > 0 && r.stunts) {
      paintStunt(this,q,r,P,sp,hm,O);
    } else {
      const squash = me && r.stunts?.ground ? stuntSuspension(this,q,P,r.stunts) : 0;
      if (squash) {
        q.save(); q.translate(px,py); q.scale(1 + squash*.55, 1 - squash); q.translate(-px,-py);
      }
      this.bill(q, sp, P, hm, O); if (r.flash > 0) this.bill(q, sil(sp, '#fff'), P, hm, { ...O, a: .8, nr: 1 }); else if (r.multa > 0 && (!OPT.flash || (tm * 10 | 0) & 1)) this.bill(q, sil(sp, '#4a90ff'), P, hm, { ...O, a: .4, nr: 1 });
      if (squash) q.restore();
    }
    if (r.casco) { const c = SPR['items.casco']; drawC(q, c, px + Math.cos(tm * 4) * .9 * p.s, py - (1.5 + Math.sin(tm * 4) * .2) * p.s, .42 * p.s / c.h); }
    if (!me && r.multa > 0 && r.multaBy === this.r.id && this.r.ext > 0) citationTarget(q, p, r);
    if (r.wave > 0 && r.ext > 0 && r.ch === 'pana') bassWave(q, r, p);
    else if (r.wave > 0) { q.strokeStyle = (tm * 20 | 0) & 1 ? '#ff50d0' : '#fff06a'; q.lineWidth = 3; const R2 = (1 - r.wave) * 14 * p.s; q.globalAlpha = r.wave; q.beginPath(); q.ellipse(px, p.y, R2, R2 * .26, 0, 0, TAU); q.stroke(); q.beginPath(); q.ellipse(px, p.y, R2 * .7, R2 * .18, 0, 0, TAU); q.stroke(); q.globalAlpha = 1; }
    if (r.draft && me && (tm * 14 | 0) & 1) { q.fillStyle = 'rgba(200,240,255,.7)'; for (let i = 0; i < 4; i++) q.fillRect(px + rnd(-.9, .9) * p.s, py - rnd(.2, 2) * p.s, 1, rnd(6, 16)); }
    if (!me && p.Z < 75 && p.Z > 2.2) { const yy = py - (r.pitch > .1 || f === 'win' ? 1.38 : 1.12) * hm * p.s * .86 - 14; const lab = r.human >= 0 ? 'P' + (r.human + 1) : r.name; text(q, r.place + '°' + (p.Z < 45 ? ' ' + lab : ''), px, yy, 'p8', r.human >= 0 ? ['gold', 'ice', 'green', 'pink'][r.human] : 'white', .5); if (r.hurtT > 0) { q.fillStyle = '#0b0820'; q.fillRect(px - 17, yy + 11, 34, 5); q.fillStyle = r.hp / r.C.hp > .4 ? '#a6f04a' : '#ff3b30'; q.fillRect(px - 16, yy + 12, 32 * r.hp / r.C.hp, 3); } }
    if (me && pit > .1 && r.y < .05) { const bx = px + 1.15 * p.s, h2 = 1.7 * p.s, by = py - .3 * p.s, sm = this.h < 200, bw = sm ? 5 : 8; q.fillStyle = '#f4f0ff'; q.fillRect(bx - 2, by - h2 - 2, bw + 4, h2 + 4); q.fillStyle = '#0b0820'; q.fillRect(bx - 1, by - h2 - 1, bw + 2, h2 + 2); q.fillStyle = '#7a1428'; q.fillRect(bx, by - h2, bw, h2 * (1 - SWEET[1])); q.fillStyle = '#1f7a34'; q.fillRect(bx, by - h2 * SWEET[1], bw, h2 * (SWEET[1] - SWEET[0])); q.fillStyle = '#6a5a18'; q.fillRect(bx, by - h2 * SWEET[0], bw, h2 * SWEET[0]); const sw = pit > SWEET[0] && pit < SWEET[1], yy = by - h2 * Math.min(1, pit); q.fillStyle = sw ? '#8dff5a' : pit >= SWEET[1] ? ((tm * 16 | 0) & 1 ? '#fff' : '#ff3040') : '#ffe14a'; q.fillRect(bx - 5, yy - 2, bw + 10, 4); q.fillStyle = '#fff'; q.fillRect(bx - 5, yy - 2, bw + 10, 1); if (r.wT > .6) text(q, r.wT.toFixed(1) + 'S', bx + bw + 7, yy - 4, 'p8', sw ? 'green' : 'white'); if (pit > .86 && (tm * 14 | 0) & 1) text(q, '¡SOLTÁ!', bx + bw + 7, by - h2 - 10, 'p8', 'red'); }
    if (me && r.y > 1 && r.nx && r.vy < 4 && !(r.nx.dead > tm)) { const c = r.nx, t = this.proj(c.z, c.x, CARD[c.s] * 1.35); if (t && c.z > r.z) { const k = (tm * 8 % 1) * 5; q.fillStyle = '#8dff5a'; for (let i = 0; i < 6; i++) q.fillRect(t.x - 6 + i, t.y - 14 + i + k, 12 - i * 2, 1); } }
    if (r.bubT > 0 && p.Z < 60 && !(me && r.bub === SUPER_STYLE[r.ch].line)) { const fw = textW(r.bub, 'p8') + 10, by = py - 1.3 * hm * p.s - 18, bx = clamp(px - fw / 2, 4, this.w - fw - 4); q.fillStyle = '#0b0820'; q.fillRect(bx - 1, by - 1, fw + 2, 17); q.fillStyle = '#fff'; q.fillRect(bx, by, fw, 15); q.fillRect(px - 3, by + 15, 6, 4); text(q, r.bub, bx + 5, by + 4, 'p8', 'black'); }
    if (!me && this.r.venge === r && p.Z < 140) { const yy = py - 1.5 * hm * p.s - 8 + Math.sin(tm * 9) * 3; q.fillStyle = '#ff2040'; for (let i = 0; i < 7; i++) q.fillRect(px - 7 + i, yy + i, 14 - i * 2, 1); if (p.Z < 70) text(q, 'VENGANZA', px, yy - 11, 'p8', 'red', .5); }
  }
  over(q, w, h, T) {
    const r = this.r, tm = G.t; if (T.amb) { q.fillStyle = T.amb; q.fillRect(0, 0, w, h); }
    if (T.night) { q.globalCompositeOperation = 'lighter'; const p = this.proj(r.z + 1.5, r.x, 0); if (p) { const gr = q.createLinearGradient(0, p.y, 0, this.H0 + 8); gr.addColorStop(0, 'rgba(255,236,170,.16)'); gr.addColorStop(1, 'rgba(255,236,170,0)'); q.fillStyle = gr; q.beginPath(); q.moveTo(p.x - .5 * p.s, p.y); q.lineTo(p.x + .5 * p.s, p.y); q.lineTo(p.x + 2.3 * p.s, this.H0 + 10); q.lineTo(p.x - 2.3 * p.s, this.H0 + 10); q.fill(); } q.globalCompositeOperation = 'source-over'; }
    if (T.wet || T.storm) { q.strokeStyle = 'rgba(190,220,255,.42)'; q.lineWidth = 1; q.beginPath(); const n = w * h / (3600 + QL.v * 3600); for (let i = 0; i < n; i++) { const x = rnd(w), y = rnd(h), dx = (x - w / 2) * .07 * (.4 + r.v / 60); q.moveTo(x, y); q.lineTo(x + dx, y + 9 + r.v * .1); } q.stroke(); }
    // líneas de velocidad
    const sp = clamp((r.v - 58) / 34, 0, 1); if (sp > .05 && r.st !== 'crash') { q.strokeStyle = r.ext > 0 ? r.ch === 'rappi' ? 'rgba(255,220,65,.75)' : SUPER_STYLE[r.ch].colors[OPT.flash ? tm * 6 & 1 : 0] + 'bf' : 'rgba(255,255,255,.55)'; q.lineWidth = w > 400 ? 2 : 1; q.beginPath(); const cx = w / 2, cy = this.H0 + 14; for (let i = 0; i < 26 * sp; i++) { const a = rnd(TAU), R1 = Math.hypot(w, h) * rnd(.3, .5), R2 = R1 * rnd(1.12, 1.45); q.moveTo(cx + Math.cos(a) * R1, cy + Math.sin(a) * R1 * .72); q.lineTo(cx + Math.cos(a) * R2, cy + Math.sin(a) * R2 * .72); } q.stroke(); }
    if (r.alc > 45) { const k = clamp((r.alc - 45) / 55, 0, 1); q.globalAlpha = .3 * k; q.drawImage(this.c, Math.sin(tm * 2.1) * 9 * k, Math.cos(tm * 1.7) * 5 * k); q.globalAlpha = 1; }
    if (r.ext > 0 && OPT.flash) { q.globalCompositeOperation = 'overlay'; q.fillStyle = r.ch === 'rappi' ? 'rgba(255,163,30,.15)' : SUPER_STYLE[r.ch].colors[0] + '1e'; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'source-over'; }
    if (r.crashFX) CrashArt.flash(q, r.crashFX.frame, w, h);
    else if (r.st === 'crash' && r.t < .1) { q.fillStyle = `rgba(255,255,255,${OPT.flash ? .75 : .2})`; q.fillRect(0, 0, w, h); }
    if (r.ext > 0 || r.st === 'crash') q.drawImage(AUX.vig, 0, 0, w, h);
  }
}
