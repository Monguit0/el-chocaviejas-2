// Combos de barrio. Cada vista dibuja su racha con el reloj del piloto.
// Los destellos y las monedas son visuales y no consumen el azar de la pista.
const comboFX = (() => {
  const inks = [
    ['#6dfaff', '#0863f3', 'ice'], ['#ffe846', '#ff780f', 'gold'],
    ['#ffb733', '#ff313e', 'fire'], ['#ff85db', '#d8158f', 'pink'],
    ['#ffe859', '#ff2c29', 'gold']
  ];
  const trails = [
    ['#18cbff', '#93faff', '#fffcff'], ['#ff831a', '#ffd748', '#fff6e5'],
    ['#ff5329', '#ffcd25', '#fff9b8'], ['#ff118a', '#ff8cdc', '#fff5fe'],
    ['#49ffa0', '#f5ff8a', '#fffbe0']
  ];

  function spark(q, x, y, r, color = '#ffeb6c') {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1 || !OPT.flash) return;
    q.fillStyle = color;
    q.fillRect(x-1,y-r,3,2*r+1); q.fillRect(x-r,y-1,2*r+1,3);
    q.fillRect(x-2,y-2,5,5);
    q.fillStyle = '#fff';
    q.fillRect(x,y-r+1,1,2*r-1); q.fillRect(x-r+1,y,2*r-1,1);
  }
  function coin(q, x, y, size, t) {
    const sp = SPR['items.moneda'];
    q.save(); q.translate(Math.round(x),Math.round(y));
    q.rotate(.15*Math.sin(t)); q.scale(.18+.82*Math.abs(Math.cos(t)),1);
    drawC(q, sp, 0, 0, size/sp.h);
    q.restore();
  }
  function fit(q, label, x, y, width, name, style, scale = 1) {
    text(q, label, x, y, name, style, .5, Math.min(scale, width/textW(label,name)));
  }
  function poly(q, color, ...points) {
    q.beginPath(); q.fillStyle = color; q.moveTo(points[0],points[1]);
    for (let i = 2; i < points.length; i += 2) q.lineTo(points[i],points[i+1]);
    q.closePath(); q.fill();
  }
  function price(n) {
    return String(n).replace(/(\d)(\d{3})$/, '$1.$2');
  }
  function strip(q, color, x, y, w, h, skew = .23) {
    q.fillStyle = color;
    para(q, Math.round(x), Math.round(y), Math.round(w), Math.round(h), skew);
  }
  function flame(q, x, y, length, h, cold, warm, t) {
    if (QL.v > 1) return;
    for (let i = 0; i < h; i += 2) {
      const a = i/h, m = Math.sin(Math.PI*a);
      const wobble = .48+.24*Math.sin(14*a+t*16)+.22*Math.cos(31*a+t*21)+.12*Math.sin(60*a-t*11);
      const w = Math.round(length*(.19+wobble*m)+.35*(i-h/2));
      if (w <= 0) continue;
      q.fillStyle = '#11071e'; q.fillRect(x-w-2,y+i,w+6,2);
      q.fillStyle = cold; q.fillRect(x-w,y+i,w+4,2);
      q.fillStyle = warm; q.fillRect(x-(w>>1),y+i,(w>>1)+4,2);
    }
  }

  // El contador y la oferta tienen relojes distintos. La línea debajo
  // del multiplicador marca la racha; la del premio marca el cobro.
  function counter(v, hit, tier) {
    const {r,g:q,t} = v, n = r.combo;
    const [accent,dark,ink] = inks[Math.min(4,r.mult-1)], hot = n >= COMBO_RULES.threshold;
    if (hot || tier > 0) flame(q,-117,5,(hot ? 40 : 15)+tier*50,33,dark,accent,t);
    for (let u = 0; u < 3; u++) {
      const len = 13+Math.round(Math.sin(u+t*13)*5)+Math.round(tier*44);
      strip(q,u === 1 ? accent : dark,-123-len-u*3,11+u*9,len+15,u === 1 ? 4 : 2,.6);
    }
    strip(q,'#08051b',-133,1,136,43,.29);
    strip(q,accent,-131,0,134,41,.29);
    strip(q,'#191234',-129,2,132,37,.29);
    strip(q,'#311840',-128,3,131,16,.29);
    strip(q,dark,-115,3,68,12,.29);
    for (let i = 0; i < 4; i++) strip(q,'#281943',-116+3*i,3,1,12,.29);
    fit(q,'COMBO',-80,5,51,'p8','white');
    fit(q,String(n).padStart(2,'0'),-87,16-4*hit,53,'b14','white',1.08*(1+.30*hit*hit));
    for (let z = 0; z < 3; z++) {
      const filled = z < n%3 || n%3 === 0;
      strip(q,filled ? accent : '#514464',-118+19*z,33,16,4,.4);
    }
    const num = 'X'+r.mult, size = Math.min(1,57/textW(num,'k44'));
    const scale = size*(1+.14*hit*hit+.19*tier*tier);
    if (tier && OPT.flash) {
      q.save(); q.globalAlpha = tier*.65;
      text(q,num,-28-16*tier,3-11*tier,'k44','white',.5,scale*1.08); q.restore();
    }
    text(q,num,-26-7*tier,19-scale*22,'k44',ink,.5,scale);
    strip(q,'#09061c',-127,44,129,6,.35);
    strip(q,r.cT < 1 ? '#ff475a' : accent,-125,45,clamp(r.cT/4,0,1)*126,3,.35);
    if (OPT.flash && (tier || hit)) {
      const z = Math.max(tier,hit), len = (1-z)*36+22;
      for (let i = 0; i < 12; i++) {
        const a = (i+.37)*2.4;
        q.fillStyle = i%3 ? accent : '#fff';
        q.fillRect(Math.round(-34+len*Math.cos(a)),Math.round(21+.72*len*Math.sin(a)),Math.ceil((2+i%4)*z),2);
      }
    }
    if (hot) spark(q,-51,3,3+Math.sin(11*t)*2,accent);
  }

  // El jugador puede cobrar mientras sigue manejando. El último
  // tramo muestra cuánto falta y sólo cambia a rosa al comprometer el truco.
  function hint(a, small) {
    if (a.phase === 'risk') return small ? 'CAÉ EN VERDE' : '¡CAÉ EN VERDE!';
    if (a.timer > COMBO_RULES.seconds/2) return small ? 'OTRO TRUCO' : 'TRUCO PARA DOBLAR';
    const time = (Math.ceil(a.timer*10)/10).toFixed(1).replace('.',',');
    return (small ? 'COBRO ' : 'COBRÁS EN ') + time + ' S';
  }

  function offer(q, a, t, edge, bg) {
    const risk = a.phase === 'risk';
    const title = risk ? 'EN JUEGO' : a.amount*2 === COMBO_RULES.maxPrize ? '¡DOBLASTE!' : '¿UNA MÁS?';
    strip(q,'#0b061e',-174,1,176,62,.22);
    strip(q,edge,-172,0,174,60,.22);
    strip(q,'#1a0e31',-170,2,172,56,.22);
    strip(q,bg,-166,3,168,16,.22);
    fit(q,title,-73,5,134,'b14',risk ? 'pink' : 'gold',.9);
    coin(q,-141,31,20,t*6);
    fit(q,price(a.amount),-104,24,61,'b14','white');
    for (let j = 0; j < 2; j++) {
      const x = -68+j*5;
      poly(q,edge,x,25,x+5,30,x,35,x+3,35,x+8,30,x+3,25);
    }
    fit(q,price(2*a.amount),-31,24,49,'b14',risk ? 'pink' : 'green');
    fit(q,hint(a,false),-81,42,154,'p8','white');
    const urgent = a.timer < 1;
    const fraction = risk ? 1 : clamp(a.timer/COMBO_RULES.seconds,0,1);
    strip(q,risk ? '#ff5a94' : urgent ? '#ff8150' : '#ffdb48',-167,53,fraction*166,3,.4);
    if (!risk) spark(q,-166+165*fraction,54,2+(urgent ? 2*Math.sin(t*18) : 0));
  }

  function payout(q, a, age, t, edge, bg, target) {
    const won = a.phase === 'pay';
    if (won) {
      flame(q,-160,10,52,41,'#2ecb77','#fbef61',t);
      for (let m = 0; m < 24; m += QL.v ? 2 : 1) {
        const z = (age-.15-m*.023)/.55;
        if (z <= 0 || z >= 1) continue;
        const x = -90+Math.sin(m*3.04)*19+Math.sin(z*Math.PI)*Math.cos(m*1.8)*74+z*63;
        const y = 24-(target+24)*z+34*Math.cos(m*2.33)*Math.sin(z*Math.PI);
        coin(q,x,y,11+4*Math.sin(m*4),z*10+m);
        if (m%5 === 0) spark(q,x+7,y-3,3);
      }
      if (age > .45 && age < 1.32) spark(q,-35,-target,6+Math.sin(age*23)*3);
    } else if (age < .8 && OPT.shake) {
      for (let i = 0; i < 23; i += QL.v ? 2 : 1) {
        const angle = TAU*i/23, distance = (45+15*(i%6))*age;
        const x = -94+Math.cos(angle)*distance*1.6, y = 12+Math.sin(angle)*distance*1.8+age*age*90;
        if (i%5 === 0) coin(q,x,y,11*(1-age),age*9+i);
        else poly(q,i%3 ? '#ff3861' : '#ffd644',x,y,x+3,y+5,x+6,y-3);
      }
    }
    q.rotate(won ? -.051 : .036);
    strip(q,'#0c0522',-183,1,184,61,.28);
    strip(q,edge,-181,-1,182,60,.28);
    strip(q,bg,-179,1,180,55,.28);
    strip(q,'#140c29',-169,2,170,18,.28);
    const title = !won ? 'BONUS PERDIDO' : a.amount === COMBO_RULES.maxPrize ? '¡PREMIO MAYOR!' : '¡COBRASTE!';
    fit(q,title,-78,5,141,'b14',won ? 'green' : 'red');
    const scale = OPT.shake ? 1+.14*Math.max(0,1-age*2) : 1;
    if (won) coin(q,-152,36,22,t*7);
    fit(q,(won ? '+' : '')+price(a.amount),won ? -74 : -86,24,128,'b28',won ? 'gold' : 'red',scale);
    if (won) {
      spark(q,-135,22,4+2*Math.cos(age*10));
      spark(q,-11,51,5+2*Math.cos(14*age));
    }
  }

  // En las vistas chicas se dibuja a resolución nativa. Reducir la tarjeta
  // grande también reduciría las letras de 8 píxeles de la instrucción.
  function compact(v, y, a) {
    const {r,g:q,w} = v, x = w-62;
    q.save(); q.translate(x,y);
    if (r.combo) {
      const [line,dark,ink] = inks[Math.min(4,r.mult-1)];
      box(q,-43,0,91,26,'#170d31',line,.32);
      strip(q,dark,-36,1,45,10,.32);
      text(q,'COMBO',-12,2,'p8','white',.5);
      fit(q,String(r.combo).padStart(2,'0'),-18,13,42,'b14','white',.75);
      fit(q,'X'+r.mult,28,1,40,'k26',ink,.85);
      strip(q,r.cT < 1 ? '#ff475a' : line,-42,24,clamp(r.cT/4,0,1)*90,2,.32);
      q.translate(0,31);
    }
    if (a) {
      const won = a.phase === 'pay', lost = a.phase === 'loss', risk = a.phase === 'risk';
      const color = won ? 'green' : lost ? 'red' : risk ? 'pink' : 'gold';
      box(q,-55,0,107,won || lost ? 26 : 37,'#190d32',won ? '#adff6e' : lost || risk ? '#ff458c' : '#ffda29',.13);
      const label = won ? '¡COBRASTE!' : lost ? 'PERDIDO' : risk ? 'EN JUEGO' : '¿UNA MÁS?';
      text(q,label,1,3,'p8',color,.5);
      if (won || lost) {
        text(q,(won ? '+' : '')+price(a.amount),0,13,'b14',won ? 'gold' : 'red',.5,.83);
      } else {
        text(q,price(a.amount)+' > '+price(2*a.amount),0,14,'p8',color,.5);
        text(q,hint(a,true),-1,24,'p8','white',.5);
        strip(q,risk ? '#ff477e' : '#ffda29',-54,34,risk ? 105 : 105*a.timer/COMBO_RULES.seconds,2);
      }
    }
    q.restore();
  }

  function hud(v, touch) {
    const {r,g:q,w,h,t} = v;
    const a = r.wager?.phase === 'waiting' ? null : r.wager;
    const small = h < 200, narrow = w < 400, banner = v.superT > 0;
    const tut = G.mode === 'tut', inf = G.mode === 'inf';
    let bottom = 0;
    if (r.combo || a) {
      if (narrow || small || banner || tut) {
        const belowCrash = small && narrow && a?.phase === 'loss' && r.st === 'crash';
        const top = banner ? (small ? 65 : narrow ? 87 : 119) : tut ? 94 : belowCrash ? 88 : 35;
        if (!tut || r.combo > 1) compact(v,top,a);
        bottom = top+(r.combo ? 31 : 0)+(a ? 37 : 0);
      } else {
        const base = touch ? 80 : inf ? 68 : 51;
        const scale = touch ? .84 : 1;
        if (r.combo) {
          const hit = OPT.shake ? clamp(1-(t-(v.impact ?? -1))*4,0,1) : 0;
          const tier = OPT.shake ? clamp(1-(t-(v.tier ?? -1))*2.2,0,1) : 0;
          q.save(); q.translate(Math.round(w-scale*(18+(r.combo === 1 ? 45*hit**3 : 0))),base);
          q.scale(scale,scale); counter(v,hit,tier); q.restore();
          bottom = base+50*scale;
        }
        if (a) {
          const age = t-a.changed, won = a.phase === 'pay', lost = a.phase === 'loss', risk = a.phase === 'risk';
          // Un cobro puede durar más que la propia racha. Se queda fijo
          // mientras las últimas monedas llegan al marcador.
          const y = lost && !r.combo ? base-6 : Math.round(base+59*scale);
          const edge = lost ? '#fb4348' : won ? '#aff851' : risk ? '#ff487a' : '#ffdc40';
          const bg = lost ? '#601730' : won ? '#065736' : risk ? '#6e124e' : '#65214b';
          const enter = 1-ease.out(clamp(age/.24,0,1));
          const leave = won || lost ? ease.in(clamp((age-1.69)/.24,0,1)) : 0;
          const shift = OPT.shake ? 207*(enter+leave) : 0;
          q.save(); q.translate(Math.round(w+scale*(shift-21)),y);
          q.scale(scale,scale);
          if (won || lost) payout(q,a,age,t,edge,bg,(y-14)/scale);
          else offer(q,a,t,edge,bg);
          q.restore();
          bottom = y+64*scale;
        }
      }
    }
    if (r.bronca > 1.2 && !small && !banner) {
      const y = Math.max(narrow ? 104 : 146, Math.ceil(bottom)+14);
      // En una pantalla táctil el botón de turbo ocupa la esquina inferior.
      const right = touch && y > 175 ? w-86 : w;
      for (let i = 0; i < Math.floor(r.bronca); i++) {
        const shoe = SPR['items.chancleta'];
        drawC(q,shoe,right-16-i*15,y,15/shoe.h);
      }
      text(q,'BRONCA',right-8,y+11,'p8','red',1);
    }
  }

  // Efectos detrás del piloto local. El factor de proyección adapta los
  // tamaños de la vista completa a los tres formatos de pantalla dividida.
  function rider(v, p, ground) {
    const {r,t,g:q} = v, w = r.wager;
    const hit = t-(v.impact ?? -1), tier = t-(v.tier ?? -1);
    const age = t-(w?.changed ?? -5), paid = w?.phase === 'pay' && age < 1.6;
    const doubled = w?.phase === 'decision' && w.amount > COMBO_RULES.prize;
    const hot = r.combo >= COMBO_RULES.threshold;
    if (!ground || (!hot && hit >= .3 && tier >= .35 && !paid && !doubled)) return;
    const colors = trails[paid ? 4 : Math.min(3,r.mult-1)];
    const few = QL.v || v.w < 400 || v.h < 200;
    const scale = v.k/53;
    q.save();
    q.translate(ground.x,ground.y); q.scale(scale,scale);
    if (r.y < .24 && (hot || hit < .28)) {
      const pulse = paid ? 1.36 : hit < .28 ? 1.16 : 1;
      const length = paid ? 102 : hot ? 73 : 48;
      if (OPT.flash) q.globalCompositeOperation = 'lighter';
      for (let s = -1; s <= 1; s += 2) for (let i = 0; i < (few ? 2 : 4); i++) {
        const z = (t*3.31+i*.235)%1, d = length*z, end = length*(z+.2);
        const dx = (i%2 ? 11 : 16)+s*r.lean*2;
        const x = s*(dx+.78*d), y = -9+.44*d, x2 = s*(dx+.78*end), y2 = -9+.44*end;
        q.globalAlpha = (paid ? .48 : .32)*(1-z);
        poly(q,colors[0],x,y-2,x+s*8,y,x2+s*8,y2+4,x2,y2+4);
        q.globalAlpha = Math.min(1,pulse*(1-z));
        poly(q,colors[i%2],x,y,x+s*4,y,x2,y2+1,x2,y2);
      }
      if (OPT.flash) for (let i = 0; i < (few ? 6 : 17); i++) {
        const z = (t*(1.3+(i%4)*.21)+i*.37)%1, sign = i%2 ? -1 : 1;
        const x = sign*(12+z*(34+(i*23%51))), y = -7-4*(i%3)-z*(i*19%86)+z*z*58;
        q.globalAlpha = (1-z)*.93;
        poly(q,colors[i%3],x,y,x+sign*2,y-3,x+sign*7,y+((i%4)-2)*2);
      }
    }
    if (OPT.flash && hit >= 0 && hit < .3) {
      const a = hit/.3;
      q.globalAlpha = .96*(1-a*a);
      for (let i = 0; i < 10; i++) {
        const angle = i*TAU/10+.2, dx = Math.cos(angle), dy = Math.sin(angle);
        const d = 32+a*(32+(i%3)*9), s = 5*(1-a);
        const x = dx*d, y = (p.y-ground.y)/scale-53+dy*d*.77;
        poly(q,colors[i%3],x+dy*s,y-dx*s,x+dx*15,y+dy*12,x,y);
      }
    }
    if (OPT.flash && tier >= 0 && tier < .35 && r.y < .4 && !paid) {
      const z = tier/.35;
      q.globalAlpha = (1-z)*.86;
      for (let i = 0; i < 3; i++) {
        q.lineWidth = 3-i; q.strokeStyle = colors[i];
        q.beginPath(); q.ellipse(0,-4,21+z*100-i*5,5+z*18-i,0,0,TAU); q.stroke();
      }
    }
    if ((paid || doubled) && age < 1.12) {
      const amount = w.amount === COMBO_RULES.maxPrize ? 22 : 12;
      for (let i = 0; i < amount; i += few ? 3 : 1) {
        const z = (age-.04-i*.019)/.56;
        if (z <= 0 || z >= 1) continue;
        const sign = i%2 ? 1 : -1, arc = Math.sin(z*Math.PI);
        const x = sign*((20+((17*i)%85))*arc+20+z*47);
        const y = -15-(83+(i*71)%100)*arc-z*5;
        q.globalAlpha = clamp(3*(1-z),0,1);
        coin(q,x,y,11+(i%5),i+z*12);
        if (i%3 === 1) spark(q,x+7,y-4,3);
      }
    }
    q.restore();
  }
  return {hud,rider};
})();
