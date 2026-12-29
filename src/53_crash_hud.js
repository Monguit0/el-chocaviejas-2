// Viñeta lateral y recuperación. Sólo se muestran en la cámara accidentada.
function crashHUD(v) {
  const {r, g:q, w, h} = v, m = r.impact, a = IMPACT[r.ch], t = 1 - v.crashT;
  const small = h < 200 || w < 400, large = m.power > 1;
  if (large && OPT.flash && !QL.v && r.t > .08 && r.t < 1.16) impactEdges(v);
  if (m.power && r.t < .92) {
    const f = clamp((t-.065)/.14,0,1), end = ease.in(clamp((r.t-.68)/.24,0,1));
    const out = OPT.shake ? 1-ease.out(f)+end : 0;
    const zoom = (small ? .54 : 1) * (large ? 1 : .8);
    const sy = small ? (h < 200 ? 34 : 58) : 54;
    q.save();
    q.globalAlpha = f*(1-end);
    q.translate(Math.round(-238*zoom*out),sy);
    q.scale(zoom,zoom);
    // Papel recortado, trama de semitono y retrato lastimado del juego.
    function panel(color,dx,dy) {
      q.fillStyle = color; q.beginPath(); q.moveTo(-2,dy);
      for (const [x,y] of [[213,1],[203,13],[233,10],[210,42],[223,41],[190,76],[80,83],[67,98],[54,85],[-3,88]]) {
        q.lineTo(x+dx,y+dy);
      }
      q.closePath(); q.fill();
    }
    panel('#0c061d',6,4); panel(a.edge,3,1); panel(a.dark,0,0);
    q.save(); q.clip();
    q.fillStyle = a.hot;
    for (let y=0;y<90;y+=6) for (let x=(y%12 ? 3 : 0);x<220;x+=6) {
      q.fillRect(x,y,x<90?3:1,x<90?3:1);
    }
    q.fillStyle='#0c071f'; q.beginPath();q.moveTo(101,0);q.lineTo(72,50);
    q.lineTo(94,46);q.lineTo(60,94);q.lineTo(-2,94);q.lineTo(-2,0);q.fill();
    const face=SPR['losers.'+r.ch], sz=111+6*(1-f);
    drawC(q,face,37,53,sz/face.h,-.10);
    q.restore();
    q.save();q.translate(143,21);q.rotate(-.045);
    text(q,a.word,0,0,'k26',a.type,.5,Math.min(.94,135/textW(a.word,'k26')));
    box(q,-47,31,92,15,'#08071b',a.edge,.32);
    text(q,m.speed+' KM/H',1,34,'p8','white',.5);
    q.restore();
    if (large) {
      q.translate(202,62); q.rotate(.26+Math.sin(t*8)*.14);
      q.drawImage(crashPropIcon(r.ch),-21,-21,42,42);
    }
    q.restore();
  }
  if (r.t < .34 || (G.mode === 'inf' && r.lives <= 0)) return;
  const k = small ? 1 : 1.35, fw = small ? 122 : 178;
  const x = w - fw - (small ? 12 : 22), y = h < 200 ? 34 : touchOn ? 69 : 55;
  q.save();
  q.globalAlpha = Math.min(1, (r.t-.34)*9);
  box(q,x,y,fw,20*k,'#0c0824',a.edge,.37);
  text(q,small ? '¡GOLPE!' : '¡TOCÁ GOLPE!', x+fw/2, y+3*k,'p8', r.flash > 0 ? 'gold' : 'white',.5,k);
  const fraction = clamp((1.9-r.dur+r.t)/1.9,0,1);
  const n = 13, d = (fw-6)/n;
  for (let i=0; i<n; ++i) {
    q.fillStyle = (i+.5)/n > fraction ? '#443963' : (r.flash > 0 ? '#fffad3' : a.edge);
    para(q,Math.round(x+2+i*d),Math.round(y+14*k),Math.ceil(d)-2,Math.round(4*k),.4);
  }
  q.restore();
}
