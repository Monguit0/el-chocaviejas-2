// Detalles de las poses aéreas. Anclas en píxeles del dibujo original, medidas
// desde el eje de la rueda trasera. Comparten el giro y la escala del piloto.
const TRICK_ANCHOR = {
  //       borde del mate    cámara       cabeza     punta de los dedos
  pana:  {mate:[-28,-107], selfie:[31,-149], nap:[-3,-120], nohands:[54,-104]},
  rappi: {mate:[-26,-117], selfie:[32,-139], nap:[-4,-130], nohands:[52,-105]},
  james: {mate:[-26,-118], selfie:[26,-150], nap:[-1,-119], nohands:[55,-110]},
  norma: {mate:[ 25,-115], selfie:[31,-132], nap:[-4,-118], nohands:[52,-98]},
  yesi:  {mate:[ 24,-114], selfie:[28,-145], nap:[ 1,-117], nohands:[52,-104]},
  multa: {mate:[-28,-121], selfie:[32,-150], nap:[-5,-122], nohands:[61,-106]}
};

// Minifiguras de la animación. Cada una se pinta sólo una vez.
const TRICK_PIXELS = (() => {
  const palette = {
    '#':'#11072c', w:'#fffef5', c:'#b8ffff', t:'#28e9fe', b:'#0089ff', v:'#3338bf',
    h:'#fff785', o:'#ff9c17', l:'#c8ff3a', g:'#25aa55', d:'#025849'
  };
  function stamp(rows) {
    const [canvas,q] = mkc(Math.max(...rows.map(row => row.length)), rows.length);
    rows.forEach((line,y) => {
      for (let x = 0; x < line.length; x++) {
        const col = palette[line[x]];
        if (col) { q.fillStyle = col; q.fillRect(x,y,1,1); }
      }
    });
    return canvas;
  }
  return {
    leaf:stamp(['....####','..##llg#','.#lllgd#','.#llggd#','#hlgdd#.','#lgdd#..','#dd##...','###.....']),
    star:stamp(['.....#.....','....#h#....','....#h#....','...#owo#...','.##hwwwh##.','#hhwwwwwhh#','.##hwwwh##.','...#owo#...','....#h#....','....#h#....','.....#.....']),
    bubble:stamp([
      '....#####....','..##ccctt##..','.#cwwcccttb#.','.#wwccttttb#.',
      '#cwcttttttbb#','#ccttttbbtbb#','#cttttbbbbbb#','#ttttbbbbtbv#',
      '#tttbbbbctbv#','.#bbbwwwtbv#.','.#vbbbbbbvv#.','..##vvvvv##..','....#####....'
    ]),
    z:stamp(['.#########','.#wwwwwww#','.#cccccc#.', '.#####w#..','....#w#...', '...#w#....','..#w#####.','.#wwwwww#.','.#tttttt#.','.########.']),
    wake:stamp([
      '....................####....','..................##wwwc##..',
      '.................#wwcttttc#.','...............##wctbbtc#c#.',
      '..............#wwctbbt#..#..','.............#wctbvtbb#.....',
      '..........###wctbvbbt#......','.........#wwcctbbvbtb#..##..',
      '.......##wctttbbvbbtb#.#wc#.','....###wwctbbbbvbbtbb##ctb#.',
      '..##wwcctttbbvbbttttctttb#..','.#wcttttttbbbtttcwctbbvb#...',
      '#wcttcctbbwccccwctbbvv##....','.#ttbbbbttttttbbvvv###......',
      '..##bbvbbvvvvvv####.........','....###########.............'
    ])
  };
})();

function drawTrickAccent(v,q,r,x,y,k,u,rot = 0) {
  if (r !== v.r || k < 17 || u < .04 || u >= 1) return;
  const key = r.trK, pos = TRICK_ANCHOR[r.ch][key];
  if (!pos && key !== 'surf') return;
  const art = TRICK_PIXELS, simple = QL.v > 0 || v.h < 200 || v.w < 400;
  const fade = Math.min(1,(u-.04)*9,(1-u)*8);
  const sc = k * RH * 1.25 / 127;
  q.save();
  q.translate(Math.round(x),Math.round(y));
  q.rotate(rot); q.scale(sc,sc);
  q.translate(0,57);
  if (pos) q.translate(pos[0],pos[1]);
  const opacity = q.globalAlpha * fade;
  q.globalAlpha = opacity;
  function put(img,dx,dy,size,angle = 0) {
    if (size < 2) return;
    const w = Math.round(size), h = Math.round(w*img.height/img.width);
    q.save(); q.translate(Math.round(dx),Math.round(dy));
    if (angle) q.rotate(angle);
    q.drawImage(img,-(w>>1),-(h>>1),w,h); q.restore();
  }
  if (key === 'mate') {
    // El sprite ya tiene la bombilla. Prolongar el vapor lejos de la cara.
    const dir = Math.sign(pos[0]);
    q.scale(dir,1);
    const n = simple ? 8 : 15;
    for (let i=0; i<n; i++) {
      const f = i/n, dx = Math.round(2+f*21+Math.sin(f*8-u*11)*f*7);
      const dy = -9-Math.round(f*44);
      q.globalAlpha = opacity*(1-f)*.83;
      q.fillStyle = '#51314d'; q.fillRect(dx-4,dy-1,7,8);
      q.fillStyle = '#fffde3'; q.fillRect(dx-3,dy-2,5,7);
    }
    for (let i=0; i<(simple ? 3 : 5); i++) {
      const t = (u-i*.073)*1.28;
      if (t <= 0 || t >= 1) continue;
      q.globalAlpha = opacity*Math.min(1,5*t,4-4*t);
      const far = i%2 ? 46 : 87, height = 134-i*22;
      put(art.leaf,5+far*t,101*t*t-height*t,12+3*Math.sin(i*4),i+t*6);
    }
  } else if (key === 'selfie') {
    // Encuadre que enfoca y se abre al sonar el obturador, sólo en el teléfono.
    const pulse = Math.max(0,1-Math.abs(u-.51)*5);
    const d = Math.round(17+9*(1-ease.out(Math.min(1,u*3)))+pulse*13);
    for (let i=0; i<4; i++) {
      q.rotate(Math.PI/2);
      q.fillStyle = '#170b3f'; q.fillRect(-d-1,-d-1,12,5); q.fillRect(-d-1,-d-1,5,12);
      q.fillStyle = u>.5 ? '#fff473' : '#48ffcc';
      q.fillRect(-d,-d,10,3); q.fillRect(-d,-d,3,10);
    }
    if (OPT.flash && pulse > 0) {
      if (!simple) v.glow(q,'gw',0,0,63*pulse,.62*opacity);
      q.globalAlpha = opacity;
      put(art.star,0,0,pulse*54,u*.45);
      if (!simple) put(art.star,25,-17,pulse*24,-u*.83);
    }
  } else if (key === 'nap') {
    const breath = .5-.5*Math.cos(TAU*u*1.5);
    // Algunos pilotos ya traen letras sobre la cabeza.
    const printed = r.ch === 'rappi' || r.ch === 'yesi' || r.ch === 'multa';
    put(art.bubble,-19-breath*8,-6-breath*8,14+breath*15);
    for (let i=0; i<(printed ? 2 : 3); ++i) {
      const t = (u-i*.23)*1.16;
      if (t <= 0 || t >= 1) continue;
      q.globalAlpha = opacity*Math.min(1,8*t,4-4*t);
      put(art.z,(printed?32:14)+48*t, -6-47*t,10+14*t,-.24+.28*t);
    }
  } else if (key === 'surf') {
    // La cresta nace junto al manubrio, debajo de los pies del piloto.
    const deck = r.ch === 'james' ? -79 : -62;
    for (const dir of [-1,1]) {
      q.save(); q.scale(dir,1);
      const drift = Math.sin(TAU*u+dir);
      const w = (60+dir*7*drift)*ease.out(Math.min(1,u*4));
      put(art.wake,15+w/2,deck-2+drift*3,w,-.09);
      for (let i=0; i<(simple ? 3 : 6); i++) {
        const f = (u*1.6+i*.37)%1;
        const dx = 44+f*(36+4*i), dy = deck-10-4*f*(1-f)*(23+4*i);
        const s = Math.round(3+6*(1-f));
        q.globalAlpha = opacity*(1-f*f);
        q.fillStyle = '#130b3f'; q.fillRect(dx-1,dy-1,s+2,s+3);
        q.fillStyle = '#12c5ff'; q.fillRect(dx,dy,s,s+1);
        q.fillStyle = '#edffff'; q.fillRect(dx,dy,s-1,s-2);
      }
      q.restore();
    }
  } else if (key === 'nohands' && OPT.flash) {
    for (const dir of [-1,1]) {
      const dx = dir * (pos[0]+12) - pos[0];
      const f = Math.sin(u*Math.PI);
      put(art.star,dx,-6,(22+6*dir*Math.sin(9*u))*f,dir*u*.68);
      if (!simple) put(art.star,dx+13*dir,-23,14*f,-dir*u*.55);
    }
  }
  q.restore();
}
