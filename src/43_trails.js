// Estelas de Éxtasis. Las celdas se pintan una sola vez y se comparten entre cámaras.
function buildTrailFX() {
  function icon(glow, palette, rows) {
    const [img, ctx] = mkc(Math.max(...rows.map(row => row.length)) + 2, rows.length + 2);
    const colors = palette.split(' ');
    for (const edge of [true, false]) {
      rows.forEach((row, y) => {
        for (let x = 0; x < row.length; x++) {
          if (row[x] === '.') continue;
          ctx.fillStyle = '#' + colors[edge ? 0 : +row[x]];
          if (edge) ctx.fillRect(x, y, 3, 3);
          else ctx.fillRect(x + 1, y + 1, 1, 1);
        }
      });
    }
    return {img, glow};
  }
  const bass = '2e095d 9d35fa f5acff fffff4 e8ff37 80e900 469b00';
  const note = [
    '.......22...', '.......331..', '.......2311.', '.......23111',
    '.......23121', '.......21.32', '.......21..2', '.......21...',
    '.......21...', '...444421...', '.43334421...', '433444451...',
    '444445551...', '45555561....', '.666611.....'
  ];
  const beat = [
    '.........444', '.....4433445', '...433444455', '...444555545',
    '...45566..45', '...45.....45', '...45.....45', '...45...2245',
    '...45..23225', '...45.232211', '.2245.21111.', '23225.......',
    '32211.......', '1111........'
  ];
  const fruit = '502040 009a48 80f33b fffaae ff252e ff9094 660b37 ffc713 ff7914';
  const rose = '6a123d 9f124d f82980 ff8abb fffbdf ff9312 ffe521';
  const fire = [
    '.....4.....', '.....54....', '....554....', '....235....',
    '.4..2235...', '.5421125.4.', '..321125.5.', '..22112545.',
    '.322112255.', '5321441225.', '5221441225.', '5214544125.',
    '.21455412..', '.32144123..', '..532235...', '....55.....'
  ];
  const patrol = '16143d 182371 0074ff 60feff ffffff ffdda0 ff7a38 ff132d 991434 ffd018';
  const badge = [
    '......9......', '....94459....', '9944599955599', '3459911199956',
    '3491124211196', '3492224222196', '3492444442196', '3591244421296',
    '.49124144196.', '.35931111296.', '..459999956..', '...4555596...',
    '.....596.....', '......6......'
  ];
  const beacon = [
    '......44......', '..4...33...4..', '...3......3...', '....333344....',
    '...34444445...', '...34445559...', '..3445559977..', '..3455999777..',
    '..3559997778..', '..3999777778..', '.221111111111.', '34444433333322',
    '12222111111111'
  ];
  AUX.trailFX = {
    pana: [icon('gp', bass, note), icon('gc', bass, beat)],
    james: [
      icon('gy', fruit, [
        '......55.......', '.....5345......', '.....54445.....', '....534444.....',
        '...53464465....', '..5344444445...', '..54444444645..', '.5446446444445.',
        '354444444444433', '233444444443321', '122333333332211', '.1122222222111.',
        '...111111111...'
      ]),
      icon('gy', fruit, [
        '.....2....', '.2...21..2', '.12.221.21', '..1221121.', '21.2121112',
        '.12211221.', '...7717...', '..733377..', '.73387778.', '.73877878.',
        '.78778778.', '.73787788.', '.87877878.', '..878788..', '...8888...'
      ])
    ],
    norma: [
      icon('gp', rose, [
        '.....2332.....', '....234432....', '.233234432332.', '23443344334432',
        '23444333344432', '.233355553332.', '..2354666532..', '..2356666532..',
        '.233355553332.', '23443333334432', '23433233233432', '.232.2332.232.',
        '......22......'
      ]),
      icon('gp', rose, [
        '.....33332.....', '...33432222....', '..3432233322...', '.343223333322..',
        '.332234322332..', '.323343223322..', '.322332233221..', '.232322332121..',
        '..2333221221...', '...222332212...', '.....11111.2..3', '...........2332'
      ])
    ],
    yesi: [
      icon('gc', '210865 fffff6 65ffff 1695ed ffabdf ff2474', fire),
      icon('gp', '430042 fffff6 ffbb5c ff327b 21fff4 00aed4', fire)
    ],
    multa: [
      icon('gc', patrol, badge),
      icon('gr', patrol, beacon),
      icon('gr', '361232 791731 f51b36 ff7151 ffffff ffdda0 ff7a38 ff132d 991434 ffd018', badge),
      icon('gc', '16143d 182371 0074ff 60feff ffffff 99eaff 3350ff 2372fc 1645cd 40c8ff', beacon)
    ]
  };
}

function superBurst(r) {
  const n = QL.v || G.humans.length > 1 ? 4 : 6;
  for (const side of [-1, 1]) {
    const offset = r.ch === 'multa' && side > 0 ? 2 : 0;
    for (let i = 0; i < n; i++) {
      const angle = (i / (n - 1) - .5) * 2.1;
      part({trailFX: r.ch, owner: r.id, cell: (i + offset) % AUX.trailFX[r.ch].length,
        x: r.x + side * .54, z: r.z - .12, y: r.y + 1.12,
        vx: side * 9 * Math.cos(angle), vy: 7 * Math.sin(angle), vz: r.v,
        life: .4, size: .36 + .1 * (i % 2), vr: side * (r.ch === 'james' ? 8 : 1.2)});
    }
  }
}

function superTrail(r) {
  const ch = r.ch, tick = Math.round(G.t / DT) + r.id;
  const sparse = QL.v || G.humans.length > 1 || r.human < 0;
  const rate = (ch === 'yesi' ? 2 : 3) + (sparse ? 1 : 0);
  if (tick % rate) return;
  // El ritmo depende de los pasos de física, sin consumir azar de los pilotos.
  const i = tick / rate, side = i % 2 ? 1 : -1, phase = Math.sin(i * 2.17);
  const o = {trailFX: ch, owner: r.id, cell: (i >> 1) & 1,
    x: r.x + side * .58, z: r.z - .1, y: r.y + .92, vx: side * 4 + r.vx * .55,
    vz: r.v - 4, life: .4, size: .49, rot: -.22 * side, vr: 1.5 * side};
  if (ch === 'pana') {
    o.vy = 1.7 + 1.2 * phase;
    o.y += .26 * Math.sin(i * .84);
    o.size += .065 * phase;
  } else if (ch === 'james') {
    o.vy = 4 + phase * 1.6; o.g = 21;
    o.vx += side * phase * 1.4; o.vr = side * 5;
  } else if (ch === 'norma') {
    o.y += .35 * phase;
    o.vy = 2.5; o.g = 6; o.vr = side * 3;
  } else if (ch === 'yesi') {
    o.y -= .46; o.vy = 2.8 + phase * 1.6;
    o.vx -= side; o.size = .63 + phase * .11;
    o.life = .32; o.rot = side * .37; o.vr = side * phase;
  } else if (ch === 'multa') {
    // Pares de insignias y balizas con el rojo y el azul en lados opuestos.
    o.cell = ((i >> 1) + (side > 0 ? 2 : 0)) % 4;
    o.vy = o.cell % 2 ? 1.1 : 2;
    o.vx += side * .7; o.vr = side * .9;
  }
  part(o);
}

function drawTrailPart(view, q, o, p) {
  const age = o.t / o.life, near = view.r.id === o.owner;
  const size = Math.round(Math.min(view.h * (near ? .105 : .075), p.s * o.size * (1 - age ** 3)));
  if (size < 4 || p.x + size < 0 || p.x - size > view.w || p.y - size > view.h || p.y + size < 0) return;
  const {img, glow} = AUX.trailFX[o.trailFX][o.cell];
  const a = Math.min(1, (1 - age) * 4) * (near ? 1 : .76);
  if (near && !QL.v && OPT.flash && size >= 15 && G.humans.length < 3) {
    view.glow(q, glow, p.x, p.y, size, .43 * a);
  }
  const w = Math.round(img.width * size / img.height);
  q.save();
  q.translate(Math.round(p.x), Math.round(p.y));
  q.globalAlpha = a;
  q.rotate(o.rot);
  q.drawImage(img, -(w >> 1), -(size >> 1), w, size);
  q.restore();
}
