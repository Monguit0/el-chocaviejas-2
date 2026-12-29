// Objetos que salen despedidos en cada choque. Una cuadrícula entera evita
// bordes borrosos al girar los píxeles y al ampliar un objeto en primer plano.
function buildCrashProps() {
  function sprite(paint) {
    const [img, q] = mkc(32, 32), pixels = Array(1024);
    const px = (c,x,y) => { if (x >= 0 && x < 32 && y >= 0 && y < 32) pixels[x + y * 32] = c; };
    function box(c,x,y,w,h) {
      for (let j = y; j < y+h; ++j) for (let i = x; i < x+w; ++i) px(c,i,j);
    }
    function line(c,x,y,u,v,w=1) {
      const n = Math.max(Math.abs(u-x), Math.abs(v-y), 1);
      for (let i = 0; i <= n; ++i) box(c,Math.round(x+(u-x)*i/n),Math.round(y+(v-y)*i/n),w,w);
    }
    function path(c,w,...p) {
      for (let i = 2; i < p.length; i += 2) line(c,p[i-2],p[i-1],p[i],p[i+1],w);
    }
    function oval(c,x,y,a,b=a) {
      for (let j = -b; j <= b; ++j) {
        const d = Math.floor((a+.35) * Math.sqrt(1 - (j/(b+.35)) ** 2));
        box(c,x-d,y+j,2*d+1,1);
      }
    }
    paint(box,line,path,oval,px);
    for (const edge of [true,false]) {
      for (let i = 0; i < pixels.length; i++) if (pixels[i]) {
        q.fillStyle = edge ? '#1b0a28' : pixels[i];
        const x = i % 32, y = i >> 5;
        if (edge) q.fillRect(x-1,y-1,3,3);
        else q.fillRect(x,y,1,1);
      }
    }
    return img;
  }

  const ink = '#200f36', white = '#fffef0', gold = '#ffac16', lemon = '#ffef48', red = '#ff1743',
    cyan = '#2cfff0', pink = '#ff2387', lime = '#b1ff10', grape = '#8432dd', blush = '#ff92cf';
  const woofer = sprite((b,l,p,o) => {
    b(ink,6,2,19,27); b('#491485',7,3,19,25); b(grape,6,3,18,24);
    b('#e8acff',6,3,18,1); b('#b761ff',6,3,1,22); b('#591392',6,26,18,1);
    b(ink,8,5,14,4);
    for (let x = 0; x < 4; ++x) b([lime,lime,lemon,pink][x],9+x*3,6,2,2);
    o(ink,15,18,8); o('#ae5cff',15,18,7); o('#3c1859',15,18,6);
    o(lime,15,18,5); o('#558f04',15,19,4); o(ink,15,18,3);
    o('#aaa6db',15,18,2); b(white,14,16,2,2); p(white,1,9,14,11,12,13,12);
    for (const x of [7,22]) for (const y of [4,25]) b(white,x,y,1,1);
    for (let y=7;y<26;y+=3) b(ink,24,y,2,1);
  });
  const vinyl = sprite((b,l,p,o) => {
    o('#140b24',16,16,13); o('#553f7f',16,15,12); o('#1c1339',16,15,11);
    o('#412753',16,15,9); o('#1a112b',16,15,8);
    p('#c584ff',2,5,12,8,8,12,5); p('#6e45b1',2,7,15,10,10,15,7);
    p('#6e45b1',2,17,24,22,20,25,16); p('#9d78ef',1,19,25,24,21,26,17);
    o(ink,16,15,7); o(grape,16,15,6); o('#d742ff',16,14,5);
    p(lemon,2,17,10,13,15,17,15,14,19); b(white,15,14,2,2);
    p(white,1,6,10,8,8,10,7);
  });
  const notes = sprite((b,l,p,o) => {
    p(grape,4,10,22,10,9,24,5,24,17); o(grape,7,24,5,4); o(grape,21,20,5,4);
    p('#66ad08',4,9,21,9,8,23,4,23,16); o('#66ad08',7,23,5,4); o('#66ad08',21,19,5,4);
    p(lime,3,9,21,9,7,23,3,23,16); p(lemon,2,9,7,23,3);
    o(lime,7,22,5,3); o(lime,21,18,5,3);
    p(white,1,4,22,5,21,7,20); p(white,1,18,18,19,17,21,16);
  });
  const cans = sprite((b,l,p,o) => {
    p(ink,5,3,18,3,11,8,5,19,5,24,10,24,18);
    p(grape,3,4,17,4,11,9,5,20,5,25,10,25,17);
    p('#e5acff',1,4,13,4,11,9,5,19,5);
    for (const x of [7,24]) {
      o(ink,x,21,5,7); o('#571586',x,20,4,6); b(grape,x-3,15,6,9);
      b(lime,x-2,16,4,7); b(white,x-1,16,2,4); b(ink,x<16?11:19,16,2,10);
    }
  });
  const slice = sprite((b,l,p,o) => {
    for (let i=0;i<21;i++) {
      const w = 12 - Math.floor(i*.56);
      b('#a33c1f',16-w,7+i,2*w+1,1); b('#ffa311',16-w,6+i,2*w,1);
      b('#ffe95e',16-w,6+i,Math.max(1,2*w-2),1);
    }
    for (const [x,y] of [[11,12],[20,13],[16,20]]) {
      o('#b33022',x,y,3); o(red,x,y-1,2); b('#ffac67',x-1,y-2,2,1);
    }
    p(lime,1,15,15,16,16,18,16); b('#098247',10,16,2,2);
    o('#87331b',16,6,13,4); o('#f57d15',16,5,13,3);
    p('#ffce54',2,5,5,10,3,20,3,26,5); l(white,10,3,16,3);
    b('#fff4b2',11,18,2,7); b('#ffeb74',20,16,1,5); b('#fff4b2',15,24,2,5);
  });
  function boxOfPizza(open) {
    return sprite((b,l,p,o) => {
      if (open) {
        for (let i=0;i<12;i++) {
          const d = Math.floor(i/4);
          b('#c88147',4+d,3+i,24-2*d,1); b('#fff0cb',5+d,3+i,22-2*d,1);
        }
        o('#faab6a',16,8,6,4); o('#ffe7b7',16,8,5,3);
        for (let i=0;i<5;i++) b(red,6+i*4,4,2,1);
      }
      const top = open ? 14 : 7;
      for (let i=top;i<=22;i++) {
        const d = Math.floor((22-i)*3/(22-top));
        b('#bc7542',3+d,i,26-2*d,1); b('#fff5da',4+d,i,24-2*d,1);
      }
      b('#ab4328',3,23,26,4); b('#fff0bb',3,23,26,3);
      for (let i=0;i<6;i++) b('#ef2d24',4+i*4,23,2,3);
      if (open) {
        o('#bf3d14',16,17,10,4); o(gold,16,16,10,4); o('#ffe37a',16,16,8,3);
        for (const [x,y] of [[10,16],[14,14],[19,15],[16,18],[22,17]]) o(red,x,y,1);
      } else {
        o('#199352',16,14,10,6); o('#fffbe6',16,14,8,5); o('#ee2b24',16,14,6,4);
        p('#ffda7d',2,13,12,18,12,15,16,13,12);
        for (let i=0;i<3;i++) { b(red,5,13+i*3,2,2); b('#129453',25,13+i*3,2,2); }
      }
    });
  }
  const salami = sprite((b,l,p,o) => {
    o('#9e2818',16,16,12); o('#ff9944',16,15,11); o('#ffcdb3',16,15,10);
    o('#cb1721',16,15,9); o('#ff4845',16,14,8);
    for (const [x,y] of [[12,10],[9,16],[16,12],[21,16],[17,19],[19,8],[14,20]]) {
      o('#af1437',x,y,2); b('#ffbc8c',x-1,y-1,2,2);
    }
    p(white,1,6,12,8,9,11,6);
  });
  const melon = sprite((b,l,p,o) => {
    for (let y=3; y<=22; y++) {
      const d=Math.round((y-3)*.65);
      b('#ea003c',16-d,y,d*2+1,1); if (d) b('#ff4550',16-d,y,d*2-1,1);
    }
    p('#ff9994',1,5,20,16,3,21,11);
    for (const [x,y] of [[16,8],[12,14],[19,13],[9,18],[15,19],[21,18]]) {
      b('#681c40',x,y,1,2); b(ink,x+1,y+1,1,2);
    }
    for (let x=3;x<=29;x++) {
      const y=20+Math.round(3*Math.sqrt(1-((x-16)/13)**2));
      b('#fff5b5',x,y,1,2); b(lime,x,y+2,1,2); b('#06824e',x,y+4,1,2);
      if (x%4===0) b('#2faa20',x,y+3,1,2);
    }
  });
  const pineapple = sprite((b,l,p,o) => {
    for (const [x,y] of [[5,8],[9,3],[15,1],[22,3],[25,8]]) {
      l('#078044',x,y,15,15,2); l(lime,x+1,y,16,13);
    }
    o('#994127',16,20,9,10); o('#ff8618',16,19,9,9); o(gold,15,18,8,8);
    for (let y=11;y<27;y+=4) {
      for (let x=9+(y%8===3?2:0);x<24;x+=5) {
        if ((x-16)**2+(y-19)**2>66) continue;
        p('#d3480f',1,x-2,y,x,y+2,x+2,y); b(lemon,x-1,y,2,1);
      }
    }
    p(white,1,9,17,10,14,13,12);
  });
  const orange = sprite((b,l,p,o) => {
    o('#cc3b00',16,16,13); o(gold,16,15,13); o('#fff7b5',16,15,11);
    o('#ff7600',16,15,9); o('#ffa40e',16,14,8);
    for (let i=0;i<8;i++) {
      const a=i*TAU/8+.08;
      l('#fff8af',16,15,16+Math.round(Math.cos(a)*10),15+Math.round(Math.sin(a)*10));
    }
    o(white,16,15,2); p(white,1,5,13,6,9,10,6);
  });
  const banana = sprite((b,l,p,o) => {
    p('#9d4314',5,13,6,16,15,9,22,3,20);
    p('#9d4314',4,16,15,22,22,26,20);
    p(gold,5,13,5,16,13,9,20,3,18); p(lemon,4,16,13,22,20,26,18);
    p(lemon,3,13,5,16,13,9,20,3,18); p('#fff8ae',2,16,12,22,19,26,18);
    p('#a34f08',4,16,15,16,24,13,26); p(gold,4,16,14,16,23,13,25);
    p(lemon,2,16,14,16,22,14,25); b('#775321',12,4,5,3); b(lime,13,7,4,2);
  });
  const handbag = sprite((b,l,p,o) => {
    p('#8c1139',3,8,13,8,7,12,3,17,3,21,7,21,13);
    p('#f54a59',1,8,12,8,7,12,3,17,3,21,7,21,13);
    b('#8f0d3d',4,12,24,16); b('#bf0639',3,15,26,11); b(red,5,13,20,12);
    b('#ff655c',5,17,2,7); b('#9d0d31',6,17,19,3);
    p('#e73641',4,5,12,10,15,17,15,22,12); b(gold,5,11,21,2);
    b(lemon,6,11,16,1); o('#9c2311',16,18,4); o(gold,16,17,3);
    b(lemon,15,15,3,3); b(white,15,15,2,1); b('#7d162a',16,17,1,2);
    b(gold,6,26,4,2); b(gold,22,26,4,2);
    for (let i=0;i<8;i++) b(blush,8+i*2,23,1,1);
  });
  const yarn = sprite((b,l,p,o) => {
    p('#c775ed',2,4,4,23,23); p(white,1,25,3,5,23); o('#fff8cb',25,3,2); o(lemon,4,4,2);
    o('#9c1450',15,16,11); o('#ff469b',15,15,10);
    for (let i=0;i<3;i++) {
      p('#bf0957',2,5+i*2,13-i*2,10+i*2,11-i*2,20+i,20-i*2);
      p(blush,1,5+i*2,13-i*2,10+i*2,11-i*2,20+i,20-i*2);
      p('#ab0552',2,6+i*2,19+i*2,13+i*2,13+i*2,20+i,11+i*2);
      p('#ffbcdd',1,6+i*2,19+i*2,13+i*2,13+i*2,20+i,11+i*2);
    }
    p(pink,2,15,24,19,27,25,27,28,24); p(blush,1,15,24,19,27,25,27,28,24);
  });
  const roller = sprite((b,l,p,o) => {
    o('#971048',6,16,4,9); b('#95194a',6,7,18,19); b('#f92972',6,7,18,16);
    b(blush,5,8,19,7); b('#fff1fa',5,10,16,2); b('#ad1048',5,20,16,2);
    for (let x=6;x<20;x+=4) for (let y=13;y<20;y+=4) b('#b3206d',x,y,2,2);
    o(blush,24,16,5,9); o('#fff1ef',24,15,4,8); o('#90074e',24,16,4,7); o(ink,25,16,3,6);
    b(blush,25,12,1,5);
  });
  const glasses = sprite((b,l,p,o) => {
    l('#91104a',2,10,27,10,3);
    for (const x of [9,23]) {
      o('#600d3b',x,16,6); o('#f52c6e',x,15,6); o(blush,x,15,5); o('#462e78',x,15,4);
      p('#aea4ff',1,x-3,16,x+1,12); p(white,2,x-3,14,x-1,12); b('#d3defe',x+1,17,2,1);
    }
    b(lemon,15,12,3,2);
  });
  function fireWheel(neon) {
    return sprite((b,l,p,o) => {
      const a = neon ? cyan : pink, d = neon ? pink : cyan;
      p(d,4,3,12,3,5,9,10,12,3,17,9,21,5,25,13);
      p(a,3,5,14,5,10,11,12,14,6,18,12,22,9,23,15);
      o(ink,16,18,12); o('#482f77',16,17,11); o(ink,16,18,10);
      for (let i=0;i<10;i++) {
        const t = i*TAU/10;
        l('#726694',16+Math.round(Math.sin(t)*10),18+Math.round(Math.cos(t)*10),
          16+Math.round(Math.sin(t+.15)*11),18+Math.round(Math.cos(t+.15)*11));
      }
      o(a,16,18,8); o(ink,16,18,7);
      for (let i=0;i<5;i++) {
        const t = i*TAU/5;
        l(d,15,17,15+Math.round(Math.sin(t)*6),17+Math.round(Math.cos(t)*6),2);
      }
      o(white,16,18,3); o(grape,16,18,2); b(white,16,17,1,1);
      p(white,1,10,14,12,12,14,11);
    });
  }
  function flame(neon) {
    return sprite((b,l,p,o) => {
      const a = neon ? cyan : pink, d = neon ? pink : cyan;
      p(d,6,5,15,6,20,12,23,19,22,23,15);
      p(d,5,5,15,4,9,10,13,14,3,20,14,23,10,22,19);
      p(a,4,7,15,7,20,13,24,20,21,23,14);
      p(a,4,8,16,13,15,15,8,19,17,21,15,19,21);
      p(white,3,10,19,14,22,19,19,16,15,16,12,13,18,11,16);
      p(lemon,3,14,22,16,19,17,21);
    });
  }
  function beacon(blue) {
    return sprite((b,l,p,o) => {
      const a = blue ? '#0162fa' : '#f10e38', d = blue ? '#2fe6ff' : '#ff8e32';
      o(blue ? '#083294' : '#a30830',16,14,10); b(a,6,12,21,10);
      o(a,16,13,9); o(d,14,12,7); o(a,17,14,6);
      p(white,2,8,12,10,8,14,7); b('#fff5a2',14,13,4,1); b(white,16,11,1,5);
      b(d,9,15,2,5); b(d,23,12,2,7);
      b(ink,3,23,26,5); b('#624884',5,21,22,4); b('#b9d9ff',4,22,24,1);
      b('#b9d9ff',6,24,4,1); b('#b9d9ff',22,24,4,1); b(white,6,22,7,1);
      for(const [x,y,u,v] of [[3,4,5,6],[15,1,15,2],[26,6,28,4]]) l(d,x,y,u,v,2);
    });
  }
  const ticket = sprite((b,l,p,o) => {
    b('#f5be75',6,3,20,25); b('#fffae5',6,3,18,23); b('#356bed',6,3,19,4);
    b(white,8,4,2,2); b(white,12,4,10,1);
    for (const y of [9,11,13,15,17,19,21,23]) b('#67609a',8,y,y%3===0?9:14,1);
    o('#cc1830',18,19,7); o('#fff7dd',18,19,5);
    b('#dc2248',17,15,3,5); b('#dc2248',17,21,3,2);
    for(let x=6;x<25;x+=4) b(white,x,27,2,2);
  });
  const badge = sprite((b,l,p,o) => {
    for (let y=5;y<28;y++) {
      const h=y<17?11:27-y;
      b(gold,16-h,y,1+2*h,1);
      if(h>2 && y>6)b('#1244b9',18-h,y,2*h-3,1);
    }
    p(lemon,2,5,6,10,6,15,2,20,6,25,6); p(white,1,5,6,10,6,15,2);
    p(gold,3,10,13,20,13,12,19,15,9,18,19,10,13);
    o(lemon,16,16,3); b(white,14,14,3,2);
  });
  AUX.crashProps = {
    pana:[woofer, vinyl, notes, cans], rappi:[slice, boxOfPizza(true), boxOfPizza(false), salami],
    james:[melon, pineapple, orange, banana], norma:[handbag, yarn, roller, glasses],
    yesi:[fireWheel(true), flame(false), flame(true), fireWheel(false)], multa:[beacon(false), ticket, beacon(true), badge]
  };
}

function crashPropIcon(ch, i=0) { return AUX.crashProps[ch][i & 3]; }

// Las piezas chicas salen más rápido. El primer par permanece cerca del
// piloto y los objetos más lentos caen y rebotan sobre la calzada.
function crashDebris(r, power) {
  const dense = r.human >= 0 && G.humans.length === 1 && !QL.v;
  const pairs = 1 + Math.min(power, dense ? 3 : 2);
  const burst = .75 + power * .085;
  // altura inicial, velocidad lateral, impulso, avance, tamaño, giro
  const launch = [
    [1.12, 4.5,  8.6, .38, 1.23,  4.3], [1.26, 5.0,  8.1, .392, 1.12, -5.3],
    [1.55, 3.0, 11.2, .439, 1.09, -5.5], [  .86, 6.0,  3.7, .423,   .95,  7.1],
    [1.22, 9.1, 10.0, .423, .98, -6.2], [1.27, 9.6, 10.4, .416,  .98,  5.3],
    [  .84, 9.0,  3.7, .443,  .98, 10.3], [1.54, 3.4, 11.8, .44,  1.04, -7.9]
  ];
  for (let i=0; i<pairs*2; ++i) {
    const [y,vx,vy,vz,size,vr] = launch[i], sign = i % 2 ? 1 : -1;
    const cell = [0,1,2,3,2,0,1,3][i];
    part({crashProp:r.ch, cell, owner:r.id, x:r.x + sign * (.64 + .065*i),
      z:r.z - .18, y, vx:sign * vx * burst, vy:vy * burst, vz:r.v * vz,
      g:20, rot:-sign * .22, vr:sign*vr, life:1.45 - i*.047, size:size * burst});
  }
}

function drawCrashProp(v, q, o, p) {
  const near = v.r.id === o.owner, ch = o.crashProp, i = o.cell;
  const d = Math.round(Math.min(v.h * (near ? .193 : .112), o.size*p.s));
  if (d<5 || p.x < -d || p.y < -d || p.x > v.w+d || p.y > v.h+d) return;
  const alpha = Math.min(1,(o.life - o.t)*5) * (near ? 1 : .8);
  const fx = near && !QL.v && d > 14 && G.humans.length < 3;
  const x = Math.round(p.x), y = Math.round(p.y - d * .26);
  if (fx && o.y < 1.6) {
    const ground = v.proj(o.z,o.x,0);
    if (ground) v.shadow(q,ground,o.size*.84,alpha*.68);
  }
  if (fx && OPT.flash) {
    const glow = ch === 'multa' ? (i === 0 ? 'gr' : 'gc') : SUPER_STYLE[ch].glow;
    v.glow(q,glow,x,y,d*.85,.54*alpha);
  }
  q.save();
  q.translate(x,y);
  q.globalAlpha = alpha;
  if (fx && o.t < .78 && ((ch === 'rappi' && i === 0) || (ch === 'norma' && i === 1))) {
    // La muzzarella y el ovillo dejan un hilo que se estira y se corta.
    const pizza = ch === 'rappi', scale = d/32;
    const n = Math.round(Math.min(1,o.t*5,(.78-o.t)*4)*28), s = Math.sign(o.vx);
    const width = Math.max(1,Math.round(scale * 1.5));
    for (let j=0;j<n;j++) {
      const tx = Math.round(-s*j*scale);
      const ty = Math.round(scale*(j*(.32+o.vy*.04)+2.5*Math.sin(j*.42-o.t*18)));
      q.fillStyle = pizza ? '#f2a804' : '#b20775';
      q.fillRect(tx,ty,width,width*2);
      q.fillStyle = pizza ? '#ffffa5' : '#ffcde4';
      q.fillRect(tx,ty,width,width);
    }
  }
  if (fx && ch === 'yesi' && (i === 0 || i === 3)) {
    const fire = crashPropIcon(ch,i===0 ? 1 : 2);
    for (let k=3; k>=1; k--) {
      const s = Math.round(d*(1-k*.18));
      q.globalAlpha = alpha*(1-k*.19);
      q.drawImage(fire,Math.round(-s/2-d*k*o.vx*.045),Math.round(-s/2-d*k*o.vy*.043),s,s);
    }
    q.globalAlpha = alpha;
  }
  q.rotate(o.rot);
  if (ch === 'multa' && i === 1) q.scale(.8+.19*Math.cos(o.t*22),1);
  q.drawImage(crashPropIcon(ch,i),-(d >> 1),-(d >> 1),d,d);
  q.restore();
}
