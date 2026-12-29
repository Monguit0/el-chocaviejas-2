// Impacto Brutal. El golpe se clasifica antes de que la caída reduzca la velocidad.
// Los colores y la animación son locales a la cámara del piloto accidentado.
const IMPACT = {
  pana:  { hot:'#993aff', edge:'#d1ff42', dark:'#310d54', type:'green', word:'¡MI BAFLE!', spin:1, drift:-1 },
  rappi: { hot:'#ff4623', edge:'#ffe02c', dark:'#620c22', type:'gold', word:'¡LA PIZZA NO!', spin:-1, drift:1 },
  james: { hot:'#89d415', edge:'#ffca24', dark:'#0a3b34', type:'gold', word:'¡MIS BANANAS!', spin:1, drift:1 },
  norma: { hot:'#ef2676', edge:'#ffacf0', dark:'#520936', type:'pink', word:'¡MIS RULEROS!', spin:-1, drift:-1 },
  yesi:  { hot:'#fa178c', edge:'#2bfffb', dark:'#15244d', type:'ice', word:'¡AL CORTE!', spin:-2, drift:1 },
  multa: { hot:'#2055f6', edge:'#ff384d', dark:'#0e1146', type:'ice', word:'¡ME LA PUSE!', spin:1, drift:-1 }
};

function startImpact(r) {
  const speed = Math.round(r.v * 3.6);
  const power = Math.min(3, Math.floor(speed / 100));
  r.impact = {speed, power, kick:0, bounces:0};
  r.cvy = Math.min(10.35, 4.25 + r.v * .072);
  const v = view(r);
  if (v) {
    v.crashT = 1;
    v.co = null;
    if (touchOn && r.devs.includes('touch')) buzz([14, 23, 36, 48][power]);
    // El tiempo es compartido en versus. Las otras cámaras siguen jugando.
    if (G.humans.length === 1 && !G.demo) {
      hitstop(r, [0, .05, .10, .13][power]);
      if (power === 3 && OPT.shake) G.slowT = Math.max(G.slowT, .23);
    }
  }
  shake(r, [.24,.45,.68,.88][power]);
  brutalSound(r, power);
  crashDebris(r, power);
  if (power >= 2) boom(r.z + .35, r.x, .1, power === 2 ? 3.6 : 4.65);
  impactShards(r, false);
}

// Las esquirlas tienen su propio generador, independiente del tráfico y de los bots.
function impactShards(r, bounce) {
  const {power, bounces} = r.impact, a = IMPACT[r.ch];
  const random = RNG(825 + 97 * r.id + 21 * bounces + power);
  const small = QL.v || r.human < 0 || G.humans.length > 1;
  let n = bounce ? 7 + power : 8 + 6 * power;
  if (small) n = Math.ceil(n * .55);
  for (let i = 0; i < n; i++) {
    const ang = (i + random() * .7) * TAU / n;
    const speed = (4 + random() * 9) * (bounce ? .68 : .78 + .13 * power);
    part({z:r.z + .2, x:r.x, y:bounce ? .16 : 1.18,
      vx:Math.cos(ang) * speed, vz:r.cv * (.38 + random() * .2),
      vy:bounce ? 1 + random() * 4 : Math.sin(ang) * speed + 3,
      shard:i % 3 === 0 ? a.hot : i % 3 === 1 ? '#fffbe3' : a.edge,
      g:21, life:(bounce ? .18 : .32) + random() * .26, size:.055 + random() * .048});
  }
}

function drawShard(q, o, p) {
  const k = Math.min(5, p.s * o.size) * Math.min(1, (o.life - o.t) * 7);
  if (k < .55) return;
  const n = Math.min(1, .1 + o.t * 5) * k * .46;
  q.strokeStyle = o.shard; q.lineWidth = Math.max(1, k * .64);
  q.beginPath(); q.moveTo(p.x, p.y); q.lineTo(p.x - n * o.vx, p.y + n * o.vy); q.stroke();
  q.fillStyle = '#fffce5'; q.fillRect(p.x-k/2 | 0, p.y-k/2 | 0, k, k);
}

function impactLanding(r) {
  const m = r.impact;
  if (!m.bounces++) m.firstLand = r.t;
  m.land = r.t;
  m.kick = Math.min(1, -r.cvy / 9);
  dust(r, 2);
  impactShards(r, true);
  sfx('punch', r, .23 + m.kick * .26, .82 + m.bounces * .21);
  shake(r, .26 * m.kick);
}

// Rayos, contornos y ráfagas en espacio de pantalla. No se usa el azar del juego.
function impactStar(q, n, radius, phase, color, inner) {
  q.fillStyle = color; q.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = i * Math.PI / n + phase;
    const d = radius * (i & 1 ? inner : .83 + .17 * Math.cos(6.77 * i));
    q.lineTo(Math.round(Math.cos(a)*d), Math.round(Math.sin(a)*d));
  }
  q.closePath(); q.fill();
}

function impactRing(q, x, y, width, height, color, line) {
  q.strokeStyle = color; q.lineWidth = line;
  q.beginPath(); q.ellipse(x,y,width,height,0,0,TAU); q.stroke();
}

function drawShock(v, r, p, cx, cy) {
  const q = v.g, a = IMPACT[r.ch], m = r.impact, t = r.t;
  const power = m.power, me = v.r === r, k = Math.min(p.s, v.k * 1.2);
  if (k < 4) return;
  q.save();
  const land = m.land === undefined ? 2 : t - m.land;
  const age = Math.min(land, t);
  if (age < .43 && (power > 0 || land < .2)) {
    const f = age / .43, w = (land < t ? 1.82 : 2.3 + power) * k * ease.out(f);
    q.globalAlpha = (1 - f) * (me ? .98 : .56);
    impactRing(q, p.x,p.y,w,w*.17,a.edge,Math.max(1,k*.1*(1-f)));
    impactRing(q, p.x,p.y,w*.79,w*.13,'#fffde2',Math.max(1,k*.045*(1-f)));
  }
  if (t < .26) {
    const phase = me ? (1-v.crashT) : t, u = t/.26;
    const rad = k * (1.02 + power * .48) * (.85 + ease.out(clamp(phase * 7,0,1)) * .65);
    q.translate(cx,cy);
    q.globalAlpha = 1-u*u;
    impactStar(q, 15, rad, .05, '#10071d', .43);
    impactStar(q, 15, rad*.94, .05, a.hot, .40);
    impactStar(q, 13, rad*.82, .13, a.edge, .44);
    impactStar(q, 11, rad*.6, .15, '#fffce1', .51);
  }
  q.restore();
}

// Una sola viñeta de impacto. Se omite con los destellos desactivados.
function drawSpeedCut(v, r, cx, cy) {
  const a = IMPACT[r.ch], q = v.g, {power} = r.impact;
  const t = 1 - v.crashT, full = power === 3;
  const d = full ? .36 : .24;
  if (!OPT.flash || t >= d || power < 2) return;
  const f = t/d, opacity = 1 - ease.in(f);
  q.save();
  q.globalAlpha = (full ? .83 : .31) * opacity;
  q.fillStyle = full && t < .071 ? '#10061e' : a.dark;
  q.fillRect(0,0,v.w,v.h);
  q.translate(cx,cy);
  const n = QL.v || v.h < 200 ? 24 : 54;
  for (let i = 0; i < n; i++) {
    const theta = (i + .21 * Math.sin(i * 73)) * TAU / n;
    const near = v.h * (.23 + .105*Math.cos(i * 4) + .43 * f);
    const far = Math.max(v.w, v.h) * 1.3, dx = Math.cos(theta), dy = Math.sin(theta);
    const width = (i % 5 ? .019 : .073) * far;
    q.globalAlpha = opacity * (i % 3 === 0 ? .94 : .6);
    q.fillStyle = i % 5 === 0 ? '#fffad4' : i % 3 ? a.hot : a.edge;
    q.beginPath(); q.moveTo(near*dx, near*dy);
    q.lineTo(far*dx - dy*width, far*dy + dx*width); q.lineTo(far*dx,far*dy); q.fill();
  }
  q.restore();
}

function drawFallen(v, r, p, sp) {
  const me = r === v.r, q = v.g, m = r.impact, a = IMPACT[r.ch], t = r.t;
  const low = v.h < 200;
  const k = p.s, flight = t * 19 / (4.25 + Math.min(6.10, m.speed / 50));
  const tilt = a.drift * (Math.sin(t * 4.75) * .44 + Math.sin(t * 2.3) * .3);
  const x = p.x + k * tilt;
  // Comprimir la proyección vertical para mantener al piloto dentro de su cámara.
  const y = p.y - (.81 + r.cy * (me && low ? .84 : 1.04)) * k;
  if (me) drawSpeedCut(v, r, x, y);
  const shadow = {...p, x};
  v.shadow(q, shadow, 1.62, Math.max(.25, 1 - r.cy * .2));
  drawShock(v, r, p, x, y);
  const squash = Math.max(.26 * clamp(1-t/.14,0,1) * m.power/3,
    m.kick * clamp(1-(t-(m.land || 0))/.135,0,1) * .32);
  const u = clamp(flight / 2.12,0,1), turn = u * (1.41 - .41*u);
  const angle = a.spin * TAU * turn - a.drift * .26 * Math.sin(u * Math.PI) +
    a.drift * (m.bounces ? 1.09 * Math.sin(Math.min(1,(t-m.firstLand)*4.6)*1.8) : 0);
  const sc = k * 2.48/127 * (1 + (me ? .17 : .05)*Math.sin(u * Math.PI));
  const glint = OPT.flash && (r.flash > 0 || (m.power === 3 && me && 1-v.crashT < .066));
  q.save();
  q.translate(x,y); q.rotate(angle); q.scale(1+squash,1-squash);
  // Un borde claro separa al piloto de la explosión.
  if (me && !QL.v && t < .92) {
    const edge = sil(sp, '#fff'), w = Math.max(1, Math.round(2*k/53));
    for (const sign of [-1, 1]) {
      drawC(q,edge,sign*w,0,sc);
      drawC(q,edge,0,sign*w,sc);
    }
  }
  drawC(q, glint ? sil(sp, '#fff') : sp, 0,0,sc);
  q.restore();
  if (m.bounces && me && t - m.land < .43) {
    const u = (t - m.land) / .43;
    q.save(); q.translate(x,y);
    for (let i=0; i<3; i++) {
      const theta = TAU * i/3 + u*3;
      q.save(); q.translate(Math.cos(theta)*k*.90, (-1.38 + .16*Math.sin(theta) + u*.37)*k);
      q.globalAlpha = 1-u*u;
      impactStar(q,5,k*.18,theta,'#36132e',.52);
      impactStar(q,5,k*.14,theta,'#ffea47',.48);
      q.restore();
    }
    q.restore();
  }
}

// Efectos sobre los bordes de la cámara. El centro queda libre para la caída.
function impactEdges(v) {
  const {r,g:q,w,h} = v, t = r.t - .08, a = IMPACT[r.ch];
  const strength = Math.min(1, t*9, (1.08-t)*3);
  for (const sign of [-1,1]) {
    q.save();
    q.translate(sign > 0 ? 0 : w, h * (sign > 0 ? .64 : .48));
    q.scale(sign*h/360,h/360);
    if (r.ch === 'james') {
      // Gotas de sandía y naranja que salpican y chorrean.
      for (let i=0; i<4; i++) {
        const u = t - i*.035;
        if (u <= 0) continue;
        const s = [1,.44,.29,.63][i] * Math.min(1,u*16), orange = (i+sign+1)%3 === 1;
        const col = orange ? '#ff8e0e' : '#ff2055';
        q.save(); q.globalAlpha=.93*strength;
        q.translate([17,63,94,4][i],[4,-34,-16,61][i]+14*u*u);
        q.scale(s,s);
        for (const j of [1,0]) {
          q.fillStyle=j?'#430e38':col;
          for (const d of [-1,1]) {
            const len = 6+Math.round((d<0?66:45)*u*u), x=11*d;
            q.fillRect(x-2*j,0,6+4*j,len);
            q.beginPath(); q.arc(x+3,len,4+2*j,0,TAU); q.fill();
          }
          impactStar(q,9,47+j*6,i,q.fillStyle,.51);
        }
        q.fillStyle=orange?'#ffed78':'#ff90a3';
        q.fillRect(-13,-13,9,5); q.fillRect(-17,-9,4,7); q.fillRect(12,3,2,12);
        if (!orange) {
          q.fillStyle='#440e3c'; q.fillRect(-8,8,4,6); q.fillRect(9,-10,4,7);
        }
        q.restore();
      }
    } else if (r.ch === 'pana' && t < .61) {
      for (let i=0;i<3;i++) {
        const u = (t*2.8+i/3)%1;
        q.globalAlpha = .74*(1-u)*strength;
        impactRing(q,-36,0,43+u*118,63+u*158,i===1?a.hot:a.edge,7-5*u);
      }
    } else if (r.ch === 'multa' && t < .73) {
      const red = (t < .34) === (sign > 0);
      const f = .5+.5*Math.cos((t-.17)*18.48);
      v.glow(q,red?'gr':'gc',0,0,219,.78*f*strength);
    }
    q.restore();
  }
}
