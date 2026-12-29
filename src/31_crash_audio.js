// Choques. Un bus corto por impacto, siempre por el control de efectos del juego.
// Los tiempos son del reloj de audio para no estirar el golpe en cámara lenta.
function impactChannel(r, level) {
  const ac = SND.ac;
  if (!ac || !G || (G.demo && !G.demoSound) || !OPT.sfx) return;
  const t = ac.currentTime, bot = r.human < 0, players = G.humans;
  if (bot) {
    let distance = 60;
    for (const h of players) distance = Math.min(distance, Math.abs(h.z - r.z));
    if (distance >= 60) return;
    level *= .48 * (1 - distance / 60);
  }
  if (players.some(h => h.ext > 3.75)) level *= .36;
  else if (SND.vEnd > t) level *= .68;
  const bus = ac.createGain();
  // El primer contacto puede ser simultáneo en las cuatro pantallas.
  const gain = level / Math.pow(Math.max(1, players.length), .82);
  bus.gain.setValueAtTime(.56 * gain, t);
  bus.gain.setValueAtTime(.56 * gain, t + .12);
  bus.gain.linearRampToValueAtTime(.88 * gain, t + .24);
  if (!bot && players.length > 1 && ac.createStereoPanner) {
    const pan = ac.createStereoPanner();
    pan.pan.value = r.human & 1 ? .45 : -.45;
    bus.connect(pan); pan.connect(SND.sg);
  } else bus.connect(SND.sg);

  // Curvas de frecuencia, de velocidad de muestra y de filtro.
  function slide(param, points, start, duration) {
    param.setValueAtTime(points[0], start);
    for (let i = 1; i < points.length; i++)
      param.exponentialRampToValueAtTime(points[i], start + duration * i / (points.length - 1));
  }
  function envelope(node, start, duration, amp, hold) {
    const g = ac.createGain();
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(amp, start + .002);
    g.gain.setValueAtTime(amp, start + duration * hold);
    g.gain.exponentialRampToValueAtTime(.0001, start + duration);
    node.connect(g); g.connect(bus);
  }
  function tone(type, at, duration, amp, points, hold = .12) {
    const o = ac.createOscillator(), start = t + at;
    o.type = type;
    slide(o.frequency, points, start, duration);
    envelope(o, start, duration, amp, hold);
    o.start(start); o.stop(start + duration + .01);
  }
  function sample(name, at, duration, amp, rate = 1, offset = 0) {
    const clip = SND.buf['s_' + name];
    if (!clip) return;
    const s = ac.createBufferSource(), start = t + at;
    s.buffer = clip;
    slide(s.playbackRate, Array.isArray(rate) ? rate : [rate], start, duration);
    envelope(s, start, duration, amp, .6);
    s.start(start, offset); s.stop(start + duration + .01);
  }
  function spray(at, duration, amp, points, q = 1) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), start = t + at;
    s.buffer = SND.noise;
    f.type = 'bandpass'; f.Q.value = q;
    slide(f.frequency, points, start, duration);
    s.connect(f); envelope(f, start, duration, amp, .45);
    s.start(start, at % .27); s.stop(start + duration + .01);
  }
  return {tone, sample, spray};
}

function brutalSound(r, power) {
  const fx = impactChannel(r, [.61, .78, .89, 1][power]);
  if (!fx) return;
  const {tone, sample, spray} = fx;
  // El peso crece con la velocidad. Crack seco, grave y metal que se desarma.
  const force = .12 + power * .055;
  sample('punch', 0, force, .57, 1.45 - .15 * power, .025);
  tone('sine', 0, force + .1, .64, [220, 75, 51, 33], .28);
  if (power > 0) sample('crash', .009, force * 1.2, .63, 1.51 - power * .16, .091);
  if (power >= 2) sample('explosion', .038, force * 1.6, .35, .86, .056);
  if (power === 3) {
    spray(.038, .2, .57, [105, 2800, 630]);
    tone('triangle', .09, .29, .33, [255, 120, 45], .16);
  }
  // Los bots cercanos conservan un golpe breve sin tapar las réplicas humanas.
  if (r.human < 0) return;

  // El primer gesto cae antes de que responda el piloto a los 260 ms.
  switch (r.ch) {
    case 'pana':
      // Vinilo que patina hacia adelante y atrás, seguido de un golpe de bafle.
      for (const at of [.095, .274]) {
        spray(at, .24, 1.38, [560, 3350, 960, 310, 900], 3.2);
        tone('triangle', at, .205, .23, [295, 1350, 225, 97], .48);
      }
      tone('triangle', .445, .33, .29, [142, 72, 49], .28);
      break;
    case 'rappi':
      // Dos tapas de cartón y una hebra de queso que se estira hasta cortarse.
      sample('stomp', .04, .155, .63, 1.68, .106);
      sample('slap', .125, .15, .66, .9);
      tone('triangle', .155, .44, .27, [252, 465, 515, 689, 1090, 1610], .69);
      tone('sine', .46, .145, .28, [1370, 570, 154], .24);
      sample('slap', .49, .16, .45, 1.66);
      break;
    case 'james':
      // Pulpa, gotas de varios tamaños y doble timbre de la bici.
      sample('splat', .065, .42, .92, .79);
      for (let i = 0; i < 5; i++) {
        const hz = [165, 330, 482, 220, 390][i];
        tone('sine', .082 + .039 * i, .092, .26, [hz, hz * 3.7, hz * 5.4], .25);
      }
      sample('bell', .225, .59, 1.55, 1.15);
      sample('bell', .375, .55, 1.05, 1.23);
      break;
    case 'norma':
      // Bolso y anteojos, tintineo metálico y rebote del ovillo.
      sample('trolley', .066, .65, .48, 1.27, .035);
      for (const [i, hz] of [2100, 2850, 1890, 3500, 2340, 3110].entries())
        tone('sine', .106 + i * .059, .24, .12, [hz, hz * .97]);
      tone('triangle', .166, .59, .20, [660, 243, 630, 200, 477, 160, 208], .57);
      break;
    case 'yesi':
      // Rueda en llamas. Chirrido al despegar, acelerón y cola de fuego.
      sample('screech', .065, .45, .39, [1.35, .92, .58, .43], .305);
      tone('sawtooth', .075, .45, .14, [131, 370, 470, 138, 60], .36);
      sample('turbo', .175, .69, .31, [1.72, .83, .45], .22);
      spray(.268, .54, .41, [2100, 680, 110]);
      break;
    case 'multa':
      // La sirena se queda sin batería y termina con un corte de radio.
      sample('siren', .067, .9, .4, [1.22, .84, 1.1, .88, .53, .22, .1], 1.31);
      spray(.597, .145, .32, [1300, 2500, 570], 1.7);
      tone('triangle', .613, .108, .13, [1400, 1210, 158]);
      break;
  }
}

function dominoSound(r, n) {
  const fx = impactChannel(r, .9);
  if (!fx) return;
  const hz = 300 + 115 * Math.min(n, 5);
  fx.sample('stomp', 0, .13, .39, .87 + n * .11, .102);
  fx.tone('triangle', .014, .16, .32, [hz, hz * 1.63, hz * .84], .23);
  if (n === 5) fx.spray(.027, .235, .54, [1400, 3500, 400]);
}
