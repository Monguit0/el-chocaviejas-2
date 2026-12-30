// A todo gas. Dos corrientes independientes por piloto, con el ruido del motor.
// Cada lado sigue el auto más cercano al pasar, delante y detrás de la moto.
function startSpeedAudio(v) {
  const ac = SND.ac;
  const center = v.w < W ? (v.X ? .45 : -.45) : 0;
  return [-1, 1].map(side => {
    const src = ac.createBufferSource(), filter = ac.createBiquadFilter(), gain = ac.createGain();
    src.buffer = SND.noise;
    src.loop = true;
    src.playbackRate.value = 1 + side * .052;
    filter.type = 'bandpass';
    filter.Q.value = .82;
    gain.gain.value = 0;
    src.connect(filter);
    filter.connect(gain);
    if (ac.createStereoPanner) {
      const pan = ac.createStereoPanner();
      pan.pan.value = center + side * (center ? .38 : .84);
      gain.connect(pan);
      pan.connect(SND.sg);
    } else gain.connect(SND.sg);
    src.start(ac.currentTime, side > 0 ? 0 : .27);
    return { side, src, filter, gain };
  });
}

function stopSpeedAudio(engine) {
  if (!engine.wind) return;
  const t = SND.ac.currentTime;
  for (const channel of engine.wind) {
    channel.gain.gain.setTargetAtTime(0, t, .006);
    channel.src.stop(t + .04);
  }
  engine.wind = null;
}

function updateSpeedAudio(engine, i, r, motor) {
  const v = G.views[i];
  if (!OPT.sfx || G.demo || G.state !== 'run' || r.out || r.done || r.st === 'crash' ||
      !v?.speed?.heat) return stopSpeedAudio(engine);
  const { heat, boost } = v.speed;
  const wind = engine.wind || (engine.wind = startSpeedAudio(v));
  const t = SND.ac.currentTime, level = motor / G.humans.length;
  let left = 39, right = 39;
  for (const c of G.carsNear?.(r.z, 39, 39) || []) {
    if (c.dead > G.t) continue;
    const dz = c.z - r.z;
    if (c.x < r.x && Math.abs(dz) < Math.abs(left)) left = dz;
    if (c.x > r.x && Math.abs(dz) < Math.abs(right)) right = dz;
  }
  for (const channel of wind) {
    const dz = channel.side < 0 ? left : right;
    const rush = Math.exp(-Math.abs(dz) * .196);
    const volume = heat * (.128 + .09 * heat + .92 * rush) + .1 * boost;
    const hz = 130 + 310 * heat + 162 * boost + rush * (586 + 880 * clamp(dz * .17, 0, 1));
    channel.gain.gain.setTargetAtTime(volume * level, t, .035);
    channel.filter.frequency.setTargetAtTime(hz, t, .032);
  }
}
