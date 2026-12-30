// Trucos. El barrido sigue el giro del piloto y termina dentro de la pose.
// Todos los acentos pasan por el volumen de efectos, sin tocar el canal de voz.
function trickChannel(r, sweep = 0, gain = 1) {
  const ac = SND.ac;
  if (!ac || !G || r.human < 0 || !OPT.sfx || (G.demo && !G.demoSound)) return;
  const t = ac.currentTime, n = G.humans.length, light = QL.v > 0 || n > 2;
  const fx = ac.createGain();
  const intro = G.humans.some(p => p.ext > (p.ch === 'rappi' ? 5 : 3.75));
  fx.gain.value = gain * (intro ? .27 : SND.vEnd > t ? .41 : .7) / Math.max(1, n * .85);
  if (ac.createStereoPanner && (n > 1 || sweep)) {
    const p = ac.createStereoPanner(), side = n > 1 ? (r.human & 1 ? .42 : -.42) : 0;
    const s = sweep * (n > 1 ? .34 : 1);
    p.pan.setValueAtTime(side - s, t);
    if (s) {
      p.pan.linearRampToValueAtTime(side + s, t + .17);
      p.pan.linearRampToValueAtTime(side, t + .36);
    }
    fx.connect(p); p.connect(SND.sg);
  } else fx.connect(SND.sg);

  // Tipo de fuente, retraso, duración, amplitud, trayectoria de frecuencia.
  // Las muestras usan velocidad de reproducción en lugar de frecuencia.
  function play(type, delay, len, level, curve, attack = .003, offset = 0) {
    const at = t + delay, wind = type === 'air', sample = type.startsWith('s_');
    if (sample && !SND.buf[type]) return;
    const src = wind || sample ? ac.createBufferSource() : ac.createOscillator();
    const env = ac.createGain();
    let target;
    if (wind) {
      const band = ac.createBiquadFilter();
      src.buffer = SND.noise;
      band.type = 'bandpass'; band.Q.value = 1.2;
      src.connect(band); band.connect(env); target = band.frequency;
    } else {
      if (sample) { src.buffer = SND.buf[type]; target = src.playbackRate; }
      else { src.type = type; target = src.frequency; }
      src.connect(env);
    }
    target.setValueAtTime(curve[0], at);
    for (let i = 1; i < curve.length; i++)
      target.exponentialRampToValueAtTime(curve[i], at + len * i / (curve.length - 1));
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(level, at + attack);
    env.gain.linearRampToValueAtTime(level * .62, at + len * .59);
    env.gain.exponentialRampToValueAtTime(.0001, at + len);
    env.connect(fx);
    if (sample || wind) src.start(at, offset);
    else src.start(at);
    src.stop(at + len);
  }
  return {play, light};
}

function trickTakeSound(r) {
  const k = r.trK, turn = k === 'spin' || k === 'whip';
  const fx = trickChannel(r, (r.trD || 1) * (k === 'front' ? -.65 : turn ? .78 : .42), 1.5);
  if (!fx) return;
  const {play, light} = fx;
  const fast = turn || k === 'front' || k === 'flip';
  play('air', 0, fast ? .29 : .18, fast ? .92 : .67, [370, 3100, 840, 230], .055);
  switch (k) {
    case 'flip': case 'front': case 'spin':
      play('triangle', .03, .24, .245, k === 'front' ? [570, 320, 64] : [96, 450, 94]);
      if (!light) play('air', k === 'spin' ? .19 : .245, .19, .72,
        k === 'flip' ? [3800, 800, 275] : [440, 3800, 900], .05, .4);
      break;
    case 'whip':
      play('air', .163, .11, 1.1, [5500, 2600, 400]);
      play('s_slap', .16, .12, .53, [1.22]);
      break;
    case 'super':
      play('s_turbo', .036, .35, .48, [1.7, 1.26, .56], .058, .08);
      break;
    case 'nohands':
      play('s_whistle', .04, .25, .46, [1.16, 1.64, 1.42], .017, .3);
      break;
    case 'mate':
      // Última cebada. Sorbido y burbujas en la bombilla.
      play('air', .098, .26, .55, [1950, 4700, 1640, 3800], .081, .3);
      for (let i = 0; i < (light ? 3 : 5); i++) {
        const f = [332, 490, 240, 610, 398][i];
        play('sine', .117 + i*.055, .067, .32, [f, f*3.3, f*3.7]);
      }
      break;
    case 'cannon':
      play('sine', .039, .29, .36, [650, 110, 56]);
      play('s_splat', .19, .21, .56, [1.6, .91], .007, .057);
      break;
    case 'selfie': {
      const click = TRK[k][1] * .5;
      play('air', click, .051, 1.12, [6900, 2700, 490]);
      play('air', click + .054, .045, 1.07, [4300, 1400, 310], .002, .44);
      if (!light) play('s_slap', click, .083, .56, [1.45]);
      play('sine', click + .041, .128, .147, [1420, 3380, 5190]);
      break;
    }
    case 'split':
      play('triangle', .084, .24, .23, [206, 687, 302, 226, 240]);
      break;
    case 'hand':
      play('s_slap', .084, .12, .53, [1.38]);
      play('s_slap', .146, .12, .52, [1.06]);
      if (!light) play('triangle', .158, .19, .23, [340, 116, 86]);
      break;
    case 'surf':
      play('air', .075, .39, 1.02, [360, 1800, 6500, 1060], .14, .28);
      if (!light) play('s_splat', .128, .24, .37, [.86, 1.62], .048);
      break;
    case 'nap':
      // Ronquido de dibujo animado y silbidito al exhalar.
      play('sawtooth', .063, .267, .225, [88, 109, 91, 112, 102, 88], .067);
      play('sine', .325, .268, .21, [900, 1320, 1540, 1100], .059);
      break;
  }
}

// Un clic de cierre corto deja sonar el contador de combo.
function trickCatchSound(r) {
  const fx = trickChannel(r);
  if (!fx) return;
  const f = 720 + 125 * Math.min(r.tn || 1, 5);
  fx.play('triangle', 0, .123, .22, [f, f * 2.3, f * 2.18]);
  if (!fx.light) fx.play('air', .008, .071, .55, [5800, 970, 210]);
}

function trickLandSound(r, perfect) {
  const fx = trickChannel(r);
  if (!fx) return;
  // Resorte de la suspensión, segundo contacto de rueda y derrape corto.
  const {play, light} = fx;
  play('sine', 0, .224, perfect ? .46 : .32, [225, 77, 49, 40]);
  play('s_stomp', .047, .148, .33, [1.48, .91], .004, .124);
  if (!light) play('s_screech', .055, .23, .189, [1.48, 1.18, .64], .027, .265);
  if (!perfect) return;
  // En un triple ya está sonando la ovación larga.
  if (r.tn !== 3) play('s_crowd', .079, .815, .48, [1.09], .194, 1.13);
  play('s_bell', .144, .386, 1.15, [1.32 + .08 * Math.min(4, r.tn || 1)]);
}
