// Las poses comparten el mismo punto de apoyo que el sprite de salto. Los
// movimientos de rotación se calculan por tiempo, no por fotogramas dibujados.
function stuntMotion(key, u, dir) {
  const arc = Math.sin(Math.PI*u), swing = Math.sin(u*TAU);
  let turn = 0, yaw = 1, x = 0, rise = 0;
  switch (key) {
    case 'front': case 'flip': case 'cannon': {
      const sign = dir*(key === 'front' ? -1 : 1);
      const f = u*u*(3-2*u);
      turn = sign * TAU * (f - .048*swing);
      x = -sign*swing*.17;
      rise = arc*(key === 'cannon' ? .36 : .22);
      break;
    }
    case 'spin': {
      const phase = u*TAU*2;
      yaw = Math.cos(phase);
      turn = dir*(swing*.34 + Math.sin(phase)*.08);
      x = dir*.26*Math.sin(phase);
      break;
    }
    case 'whip':
      turn = dir*(.92*swing - .2*Math.sin(2*u*TAU));
      x = dir*.43*swing;
      yaw = dir*swing < 0 ? -1 : 1;
      rise = .2 * arc;
      break;
    case 'surf': turn = swing*.31; x = -.28*swing; break;
    case 'hand': turn = Math.sin(u*TAU*2)*arc*.14; rise = .2*arc; break;
    case 'split': turn = .055*swing; rise = .3*arc; break;
    case 'nap': turn = -.18*arc; rise = .12*arc; break;
    case 'super': turn = -.39*arc*dir; x = dir*.3*arc; break;
    case 'mate': turn = -.06*arc; break;
    default: turn = .14*arc*dir;
  }
  return {turn, yaw, x, rise};
}

// Trazo cónico en dos tintas, desde la cola hasta el borde de ataque.
function airStroke(q, start, end, radius, height, width, color, thin) {
  const n = thin ? 8 : 17;
  q.beginPath();
  for (let i=0; i<=n; i++) {
    const a = lerp(start,end,i/n);
    q.lineTo(Math.round(Math.cos(a)*radius), Math.round(Math.sin(a)*height));
  }
  for (let i=n; i>=0; i--) {
    const a = lerp(start,end,i/n), k = 1 - width*i/n;
    q.lineTo(Math.round(Math.cos(a)*radius*k), Math.round(Math.sin(a)*height*k));
  }
  q.closePath(); q.fillStyle = color; q.fill();
}

function airGlint(q,x,y,r,color) {
  const d = Math.ceil(r*.22);
  q.fillStyle=color;
  q.fillRect(x-r,y-d,r*2,d*2); q.fillRect(x-d,y-r,d*2,r*2);
  q.fillStyle='#ffffef'; q.fillRect(x-d,y-d,d*2,d*2);
}

function paintStunt(v,q,r,p,sp,hm,opts) {
  const k=p.s, u=clamp(1-r.trick,0,1), arc=Math.sin(u*Math.PI);
  const key=r.trK, dir=r.trD, a=SUPER_STYLE[r.ch], pose=stuntMotion(key,u,dir);
  const simple = QL.v || v.h < 200 || v.w < 400;
  const turn = key==='flip' || key==='front' || key==='cannon';
  const sweep = turn || key==='whip' || key==='spin';
  const active=clamp(Math.min(u*9, (1-u)*8),0,1);
  const size = 1 + active*(simple ? .065 : .16) + .06*arc;
  const x=p.x + k*pose.x, y=p.y - opts.piv - k*pose.rise;
  const sprite = (sprite, m, dx, dy, zoom, opacity) => {
    q.save(); q.translate(dx,dy); q.rotate(m.turn);
    const sx = key === 'spin' ? .31 + .69*Math.abs(m.yaw) : 1;
    q.scale(zoom * sx * (m.yaw < 0 ? -1 : 1), zoom);
    q.globalAlpha=opacity;
    const scale = hm*k/opts.ref;
    q.drawImage(sprite.img,sprite.x,sprite.y,sprite.w,sprite.h,
      -sprite.ax*scale,opts.piv - sprite.h*scale,sprite.w*scale,sprite.h*scale);
    q.restore();
  };
  q.save();
  if (sweep && !simple && OPT.flash && r.ext <= 0) {
    for (let i=3; i>0; i--) {
      const m=stuntMotion(key, Math.max(0,u-i*.061), dir);
      sprite(sil(sp, a.colors[i%2]),m,p.x+k*m.x,p.y-opts.piv+k*(i*.13-m.rise),
        size-i*.047,active*(.60-.12*i));
    }
  }
  q.save(); q.translate(x,y);
  const ring = k*(1.12 + .35*arc), sign = key==='front' ? -dir : dir;
  const phase = turn ? pose.turn : u*TAU*sign;
  if (sweep) {
    const radius = key==='spin' ? ring*1.38 : ring;
    const height = key==='spin' ? ring*.37 : key==='whip' ? ring*.7 : ring;
    q.rotate(key==='spin' ? pose.turn : key==='whip' ? -.3*dir : 0);
    q.globalAlpha = active;
    for (let i=0; i<2; i++) {
      const end=phase+i*Math.PI, start=end-sign*(1.6+arc*.94);
      airStroke(q,start,end,radius+3,height+3,.17,'#170c36',simple);
      airStroke(q,start,end,radius+1,height+1,.126,a.colors[i],simple);
      airStroke(q,start+sign*.48,end,radius,height,.045,'#fffdeb',simple);
      if (!simple) airStroke(q,start-sign*.24,end-sign*.44,radius*1.09,height*1.09,.031,a.colors[1-i],false);
      airGlint(q,Math.round(Math.cos(end)*radius),Math.round(Math.sin(end)*height),Math.ceil(k*.13),a.colors[1-i]);
    }
  } else if (key==='split' || key==='hand' || key==='super' || key==='nohands') {
    // Marcas de extensión de las manos, los pies o la capa.
    for (const side of [-1,1]) {
      q.save(); q.scale(side,1);
      if (key==='hand') q.rotate(-.98);
      else if (key==='super') q.rotate(.66);
      else q.rotate(-.46);
      for (let i=0; i<3; i++) {
        q.rotate(.22);
        const len=k*(i===1?.82:.49)*active, head=k*(.89+.33*arc);
        q.fillStyle=i===1?'#fffbe4':a.colors[0];
        q.beginPath();q.moveTo(head,-.05*k);q.lineTo(head+len,0);q.lineTo(head,.05*k);q.fill();
      }
      q.restore();
    }
  }
  q.restore();
  if (!simple && active > 0 && r.ext <= 0) {
    const border = sil(sp,'#fff');
    for (const d of [-2,2]) {
      sprite(border,pose,x+d,y,size,active*.95);
      sprite(border,pose,x,y+d,size,active*.95);
    }
  }
  sprite(sp,pose,x,y,size,opts.a);
  if (r.flash > 0 && OPT.flash) sprite(sil(sp,'#fff'),pose,x,y,size,.68);
  drawTrickAccent(v,q,r,x,y,k*size,u,pose.turn);
  q.restore();
}

// El anillo inicial y las chispas nacen de la rueda.
function stuntSuspension(v,q,p,st) {
  const age = G.t-st.ground;
  if (st.perfect) launchStreaks(v,q,p,age,SUPER_STYLE[v.r.ch]);
  if (age < 0 || age >= .53) return 0;
  const perfect=st.perfect, k=p.s, f=age/.53, a=SUPER_STYLE[v.r.ch];
  q.save(); q.translate(p.x,p.y-2); q.globalAlpha = 1-f;
  const radius=k*(.4+(perfect?4.6:2.4)*ease.out(f));
  for (const side of [-1,1]) {
    q.save(); q.scale(side,1);
    airStroke(q,-Math.PI*.52,Math.PI*.5,radius,.145*radius,.16,perfect?'#ffd32f':a.bar[1],QL.v);
    airStroke(q,-1.1,1.5,radius*.92,.13*radius,.07,'#fffcec',QL.v);
    const n=QL.v||v.h<200?4:perfect?11:6;
    for(let i=0; i<n; i++) {
      const vx=.69+((i*19)%7)*.26, vy=.13+((i*17)%11)*.13;
      const x=k*(.4+vx*f*2.6), y=k*(1.45*f*f-vy*f*2.15);
      const d=k*(1-f)*.54;
      q.fillStyle=i%2?a.bar[1]:perfect?'#fff528':'#fff';
      q.beginPath();q.moveTo(x,y);q.lineTo(x-d,y+(vy-f*1.9)*d);
      q.lineTo(x-d*.24,y+k*.082);q.fill();
      if (perfect && i%3===0) airGlint(q,Math.round(x),Math.round(y),Math.ceil(d*.24),'#ffb31b');
    }
    q.restore();
  }
  q.restore();
  return OPT.shake ? Math.sin(Math.min(1,(age+DT)/.23)*TAU)*Math.max(0,1-age/.23)*(perfect?.23:.13) : 0;
}

// El ancho de cada estela aumenta hacia la cámara y se extingue con el pique.
function launchStreaks(v,q,p,age,a) {
  if (age < 0 || age >= .84 || !OPT.flash) return;
  const n = QL.v || v.h<200 ? 1 : 3;
  const f = Math.min(1,age*10, (.84-age)*2.65);
  const y = p.y - p.s*.14;
  q.save();
  q.translate(p.x,y);
  q.globalAlpha = .84*f;
  for (const side of [-1,1]) {
    q.save();q.scale(side,1);
    for (let i=0;i<n;i++) {
      const u=mod(age*3.7+i*.36,1);
      const d=(.16+i*.08)*p.s;
      const reach = p.s*(1.15+i*.71+u*.7);
      const rise = p.s*(.73 + i*.13);
      q.fillStyle=i===0 ? a.bar[1] : i===1?'#ffbc11':'#fff9c0';
      q.beginPath();q.moveTo(d,0);
      q.quadraticCurveTo(.63*reach,rise*.8,reach,rise);
      q.lineTo(reach-.25*p.s*f,rise+.11*p.s*f);
      q.quadraticCurveTo(.48*reach,rise*.85,d,0);q.fill();
    }
    q.restore();
  }
  q.restore();
}
