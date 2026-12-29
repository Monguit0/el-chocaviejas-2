// La página se descarta después de cada caso. Medimos las fuentes reales de
// Web Audio y el bus de voces, sin sustituir el sonido por un simulador.
async ({mode, ch, index}) => {
  const c = CV2, s = c.SND, screens = c.S, clock = s.ac;
  const log = [], nodes = new WeakMap();
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
  const screen = () => Object.keys(screens).find(k => screens[k] === c.SCR);
  function check(condition, message) {
    if (!condition) throw Error(message + ' · ' + JSON.stringify(log));
  }

  const analyser = clock.createAnalyser();
  analyser.fftSize = 4096;
  s.vg.connect(analyser);
  const samples = new Float32Array(analyser.fftSize);
  function measure() {
    const event = log.at(-1);
    if (!event || clock.currentTime > event.until ||
        clock.currentTime - event.at < samples.length / clock.sampleRate) return;
    analyser.getFloatTimeDomainData(samples);
    for (const x of samples) event.peak = Math.max(event.peak, Math.abs(x));
  }

  const proto = AudioBufferSourceNode.prototype;
  const start = proto.start, stop = proto.stop;
  proto.start = function (...args) {
    const name = Object.keys(s.buf).find(k => k.startsWith('v_') && s.buf[k] === this.buffer);
    if (name) {
      const at = Math.max(args[0] || 0, clock.currentTime);
      const entry = {name, at, until: at + this.buffer.duration, peak: 0};
      nodes.set(this, entry);
      log.push(entry);
      this.addEventListener('ended', () => entry.ended = clock.currentTime, {once: true});
    }
    return start.apply(this, args);
  };
  proto.stop = function (...args) {
    const event = nodes.get(this);
    if (event) {
      const at = Math.max(args[0] || 0, clock.currentTime);
      event.stop = Math.min(event.stop ?? Infinity, at);
    }
    return stop.apply(this, args);
  };

  function press(key) {
    c.KEYQ[key] = 1;
    c.step();
    c.step();
  }
  // El reloj del AudioContext avanza en tiempo real. Cada paso del juego
  // representa 1/60 s, incluso si la máquina de CI dibuja menos cuadros.
  async function advance(seconds, done = () => false, step = true) {
    const begin = clock.currentTime, limit = performance.now() + seconds * 1000 + 2500;
    let ticks = 0;
    while (clock.currentTime < begin + seconds && !done()) {
      check(performance.now() < limit, 'Web Audio detenido en ' + clock.state);
      if (step) {
        const target = Math.floor((clock.currentTime - begin) * 60);
        while (ticks < target) { c.step(); ticks++; }
      }
      measure();
      await delay(11);
    }
  }

  const ended = name => log.some(e => e.name === name && e.ended);
  function complete(name) {
    const events = log.filter(e => e.name === name);
    check(events.length === 1, 'Se esperaba una reproducción de ' + name);
    const [event] = events;
    check(event.ended && (event.stop ?? event.until) >= event.until - .012,
          'Se interrumpió ' + name);
    check(event.peak > .01, 'Sin señal en el bus de voces para ' + name);
    return event;
  }

  const race = mode === 'special' || mode === 'combo';
  const intro = race ? 'v_extasis' : ch === 'rappi' ? 'v_nuevo' : 'v_n_' + ch;
  const reply = 'v_' + ch + (race ? '4' : '1');
  check(s.buf[intro] && s.buf[reply], 'Falta decodificar ' + intro + ' o ' + reply);
  if (race) {
    Object.assign(c.RUN, {mode: 'tut', players: [{ch, dev: 'kb1'}], bots: [], stage: 0});
    c.jump(screens.S_Race);
    const r = c.G.humans[0];
    c.G.state = 'run';
    r.adr = 100;
    press('KeyG');
    check(r.ext > 0, 'No se activó Éxtasis');
  } else {
    c.RUN.mode = 'camp';
    screens.S_Select.first = 'kb1';
    c.jump(screens.S_Select);
    await advance(s.buf.v_elegi.duration + .12);
    for (let n = 0; n < index; n++) press('KeyD');
    press('KeyF');
    check(screens.S_Select.pl[0]?.ok && screens.S_Select.pl[0].i === index,
          'Selección incorrecta');
  }

  if (mode === 'cancel' || mode === 'unconfirm') {
    await advance(.075);
    press('KeyG');
    if (mode === 'cancel') press('KeyG');
    await advance(s.buf[intro].duration + .6);
    check(screen() === (mode === 'cancel' ? 'S_Menu' : 'S_Select'), 'Pantalla inesperada');
    check(log.some(e => e.name === intro), 'No se anunció el nombre');
    check(!log.some(e => e.name.startsWith('v_' + ch)), 'Respuesta fuera de contexto');
    return 'respuesta anulada';
  }

  function triggerCombo() {
    const rider = c.G.humans[0];
    rider.combo = 5;
    combo(rider); // Al alcanzar el multiplicador x3 el juego anuncia «¡Qué combo!».
    check(rider.mult === 3, 'No se alcanzó el multiplicador del combo');
  }
  if (mode === 'combo') {
    // Congelar los pasos, sin detener el audio, para poder disparar el primer
    // combo exactamente entre el final del anuncio y la siguiente respuesta.
    await advance(s.buf[intro].duration + .5, () => ended(intro), false);
    complete(intro);
    triggerCombo();
    await advance(.5, () => log.some(e => e.name === reply));
    check(log.some(e => e.name === reply && !e.ended), 'El combo desplazó la respuesta');
    triggerCombo();
  }
  await advance(s.buf[intro].duration + s.buf[reply].duration + 1, () => ended(reply));
  await delay(60);
  check(clock.state === 'running', 'Audio detenido');
  const announcement = complete(intro), response = complete(reply);
  const gap = response.at - announcement.until;
  check(gap >= -.012 && gap < .85, 'Pausa incorrecta entre el anuncio y la respuesta');
  if (mode === 'combo') {
    check(!log.some(e => e.name === 'v_combo'), 'El combo interrumpió el Éxtasis');
    triggerCombo(); // Control positivo: el aviso vuelve a sonar una vez libre el canal.
    await advance(s.buf.v_combo.duration + .5, () => ended('v_combo'));
    complete('v_combo');
  }
  return intro + ' → ' + reply + ', pausa ' + Math.round(gap * 1000) + ' ms';
}
