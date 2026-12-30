// Un único cartel lateral para todo el vuelo. La cifra es el total de
// los trucos realizados en ese salto, incluido el premio de precisión.
function stuntHUD(v) {
  const {g:q, w,h,r} = v, st=r.stunts;
  if (r.done || r.st === 'crash' || v.superT > 0 || G.state !== 'run') return;
  const inAir = !st.ground, age = G.t - (st.ground || st.start);
  const elapsed = G.t - st.start;
  const small = w < 400 || h < 200, compact = small || G.mode === 'tut' || !!v.fm;
  const scale = small ? .58 : compact ? .72 : 1;
  const key = r.trick > 0 ? r.trK : st.key;
  if (!key || (!inAir && age >= 1.12)) return;
  const a = SUPER_STYLE[r.ch], hot = st.perfect ? '#ffdc19' : a.bar[1];
  const inn=clamp(elapsed*10,0,1), out=inAir ? 0 : clamp((age-.91)/.21,0,1);
  const shift = OPT.shake ? ease.in(1-inn)+ease.in(out) : 0;
  const title = inAir ? TRK[key][0] : st.perfect ? '¡PERFECTO!' : st.ras ? '¡AL RAS!' : st.count >= 3 ? '¡TRIPLE!' : st.count === 2 ? '¡DOBLETE!' : TRK[key][0];
  const width = 196;
  const x = Math.round((v.fm && !small ? 58 : 7)-width*scale*shift);
  const y = small ? (h<200 ? 71 : 110) : v.fm ? 57 : G.mode==='tut' ? 115 : 112;
  q.save();
  q.globalAlpha=(1-out)*inn;
  q.translate(x,y);q.scale(scale,scale);
  q.rotate(-.05);
  const pop = OPT.shake && !inAir ? .13*Math.max(0,1-age*6) : 0;
  q.scale(1+pop,1+pop);
  const col = st.perfect ? '#762641' : '#28194b';
  q.fillStyle='#100825'; para(q,-12,2,width+6,43,.38);
  q.fillStyle=hot; para(q,-12,0,width+5,40,.38);
  q.fillStyle=col; para(q,-12,2,width+2,35,.38);
  q.fillStyle='#100825'; para(q,-12,2,width-14,35,.38);
  q.fillStyle=hot; para(q,width-4,0,4,40,.38);
  const k = Math.min(1,167/textW(title,'k26'));
  text(q,title,88,7+12*(1-k),'k26',st.perfect?'gold':st.ras?'fire':'white',.5,k);
  const badge = r.trick > 0 ? st.count+1 : st.count;
  const detail = badge>2 ? badge+' TRUCOS' : badge===2 ? 'DOBLETE' : 'TRUCO';
  const tag = inAir && r.trick > 0 ? detail : st.ras ? 'AL RAS' : st.perfect && badge < 2 ? 'TURBO' : detail;
  q.fillStyle='#100825';para(q,0,-13,105,18,.4);
  q.fillStyle=hot;para(q,1,-12,6,15,.4);
  text(q,tag,16,-9,'p8',st.ras?'gold':'white');
  if (st.points > 0) {
    const pts = '+'+st.points;
    const emphasis = OPT.shake ? 1+.19*clamp(1-(G.t-(st.ground||st.catchT))*6,0,1) : 1;
    const sw = Math.max(95, textW(pts,'b14')+20);
    q.fillStyle='#100825';para(q,9,40,sw,24,.41);
    text(q,pts,14+sw/2,44,'b14','gold',.5,emphasis);
  }
  q.restore();
  if (inAir && !r.slam && r.vy < 2 && (st.count || r.trick > 0)) drawLandingCue(v,st,scale,y);
}

// Se anticipa el momento de contacto. El borde verde y las dos flechas
// indican la ventana incluso cuando el audio está desactivado.
function drawLandingCue(v,st,scale,panelY) {
  const {g:q,r,w,h} = v, steps = landingSteps(r);
  if (steps > 35 || (r.trick > 0 && r.trick * TRK[r.trK][1] > steps*DT + .001)) return;
  const small = w<400 || h<200, zone = steps<=LAND_STEPS;
  const locked = st.tap != null, good = locked ? st.tap<=LAND_STEPS : zone;
  const color = good ? '#8bff32' : locked ? '#ff9047' : '#ffdf4a';
  const x = v.fm ? w/2 : 7+96*scale;
  const y = v.fm ? h-37 : panelY+74*scale;
  const label = locked ? (good?'¡JUSTO!':'TEMPRANO') : zone?'¡SALTO!':small?'SALTO':'TOCÁ SALTO';
  q.save();q.translate(Math.round(x),y);
  if (scale < 1) q.scale(.79,.79);
  box(q,-54,-4,108,24,'#110b2a',color,.27);
  text(q,label,2,0,'p8',good?'green':'white',.5);
  q.fillStyle='#524569';q.fillRect(-49,12,98,4);
  q.fillStyle='#7cfc40';q.fillRect(21,12,28,4);
  const pos = Math.round(49-Math.min(35,st.tap ?? steps)*2.8);
  q.fillStyle='#fff';q.fillRect(pos-1,10,3,8);
  if (!small) for (const d of [-1,1]) {
    q.save();q.scale(d,1);
    for (let i=0; i<2; i++) {
      const a=59+10*i+(good?0:3);
      q.fillStyle='#100825';para(q,a,0,8,9,.64);para(q,a+6,8,8,9,-.64);
      q.fillStyle=color;para(q,a+1,0,5,9,.64);para(q,a+7,8,5,9,-.64);
    }
    q.restore();
  }
  q.restore();
}
