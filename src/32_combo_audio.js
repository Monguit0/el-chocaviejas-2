// Efectos de la racha. Un reloj de audio y el mismo canal de efectos de la carrera.
function comboSfx(r, type) {
  const ac = SND.ac;
  if (!ac || !SND.sg || !OPT.sfx || (G.demo && !G.demoSound)) return;
  const n = r.combo, players = G.humans.length;
  const intro = G.humans.some(p => p.ext > (p.ch === 'rappi' ? 5 : 3.75));
  const now = ac.currentTime, t = now + (type === 'loss' ? .26 : type === 'pay' && n >= 10 ? .205 : 0);
  const bus = ac.createGain();
  const volume = type === 'loss' ? .65 : type === 'pay' ? 1.95 : type === 'tick' ? 1.8 : 1.48;
  bus.gain.value = volume * (intro ? .29 : SND.vEnd > now ? .77 : 1) / Math.sqrt(players);
  if (players > 1 && ac.createStereoPanner) {
    const p = ac.createStereoPanner();
    p.pan.value = r.human & 1 ? .42 : -.42;
    bus.connect(p); p.connect(SND.sg);
  } else bus.connect(SND.sg);
  const depth = Math.max(0, Math.min(24, n - 1)) / 24;

  function ping(wave, at, dur, volume, start, end = start, attack = .002, slide = .02, pan = 0) {
    const a = t + at, b = a + dur, env = ac.createGain();
    const hiss = wave === 'air';
    if (hiss && !SND.noise) return;
    const s = hiss ? ac.createBufferSource() : ac.createOscillator();
    let pitch;
    if (hiss) {
      const f = ac.createBiquadFilter();
      s.buffer = SND.noise;
      f.type = 'bandpass'; f.Q.value = 1.25;
      s.connect(f); f.connect(env); pitch = f.frequency;
    } else {
      s.type = wave; s.connect(env); pitch = s.frequency;
    }
    pitch.setValueAtTime(start, a);
    if (start !== end) pitch.exponentialRampToValueAtTime(end, a + Math.min(dur, slide));
    env.gain.setValueAtTime(0, a);
    env.gain.linearRampToValueAtTime(volume, a + attack);
    env.gain.exponentialRampToValueAtTime(volume * .18, a + attack + (dur - attack) * .49);
    env.gain.exponentialRampToValueAtTime(.0001, b);
    if (pan && ac.createStereoPanner) {
      const p = ac.createStereoPanner();
      p.pan.value = pan; env.connect(p); p.connect(bus);
    } else env.connect(bus);
    if (hiss) s.start(a, .08 + at);
    else s.start(a);
    s.stop(b + .002);
  }

  switch (type) {
    case 'hit': {
      // Resorte de flipper. La afinación sube con la racha y se estabiliza antes del agudo.
      const f = 424 * Math.pow(2.48, depth);
      ping('triangle', 0, .125, .217, f * .71, f, .002, .012);
      ping('sine', .014, .091, .107, f * 2.08, f * 1.99, .002, .035);
      ping('air', 0, .032, .24, 4300, 960);
      break;
    }
    case 'tier': {
      // El trinquete se abre detrás del golpe que completó la terna.
      const f = 635 + depth * 335;
      ping('sine', .003, .219, .306, 233, 57, .003, .091);
      ping('air', .023, .135, .36, 490, 5100, .043, .111);
      ping('triangle', .048, .142, .144, f, f * 1.47, .004, .021, -.28);
      ping('sine', .089, .211, .133, f * 1.97, f * 2.03, .002, .083, .28);
      break;
    }
    case 'tick':
      ping('triangle', 0, .061, .169, 1120, 665, .001, .012);
      ping('air', 0, .026, .243, 3250, 1830);
      break;
    case 'risk':
      // Dos pestillos, cuerda en tensión y un golpe cuando queda trabada.
      ping('triangle', 0, .072, .175, 770, 350, .002, .037, -.25);
      ping('triangle', .056, .061, .162, 1080, 540, .002, .032, .25);
      ping('air', 0, .304, .37, 440, 3800, .157, .206);
      ping('triangle', .019, .226, .189, 116, 870, .094, .181);
      ping('sine', .192, .243, .357, 220, 57, .004, .078);
      ping('square', .194, .123, .065, 670, 963, .002, .018);
      break;
    case 'pay':
      // Cajón, fichas que rebotan a ambos lados y campanilla de cierre.
      ping('sine', 0, .225, .355, 260, 67, .002, .079);
      ping('air', 0, .08, .374, 3800, 480, .003, .058);
      [0, .047, .086, .119, .147].forEach((d, i) => {
        const s = (i % 2 ? 1 : -1) * (.22 + .05 * i);
        const f = 940 + i * 133;
        ping('triangle', d, .094, .161, f * .76, f, .002, .009, s);
        ping('sine', d + .011, .092, .068, f * 2.14, f * 2.06, .001, .04, -s);
      });
      ping('sine', .193, .229, .248, 175, 84, .002, .065);
      ping('triangle', .194, .448, .22, 835, 885, .002, .014);
      ping('sine', .195, .53, .155, 1772, 1764, .002, .26, .16);
      ping('sine', .197, .304, .063, 2780, 2761, .001, .17, -.16);
      break;
    case 'loss':
      // Entra después de la explosión, por debajo de la réplica del piloto.
      ping('triangle', 0, .218, .236, 654, 138, .005, .151);
      ping('square', .064, .167, .073, 475, 113, .003, .135);
      ping('air', .117, .129, .335, 2300, 543, .004, .082);
      break;
  }
}
