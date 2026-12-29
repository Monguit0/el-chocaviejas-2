// El juego usa la clave interna «rappi» para conservar las partidas guardadas.
() => {
  const c = CV2, s = c.SND, events = [], failures = [];
  const tip = '¡Y LA PROPINA, MI PANA!';
  const keys = ['kb1', 'kb2', 'pad0', 'pad1'];
  const check = (name, ok, detail) => {
    const suffix = detail === undefined ? '' : ' · ' + JSON.stringify(detail);
    (ok ? events : failures).push(name + suffix);
  };

  // Observar los disparos, el dibujo y el sintetizador sin reemplazar sus efectos.
  let frame, stars, bells, shots, bursts, trails, words, tips, viewIds, pizzaDraws, parts;
  function observe(obj, name, log) {
    const original = obj[name];
    if (typeof original !== 'function') throw Error('Función ausente: ' + name);
    obj[name] = function (...args) {
      log(...args);
      return original.apply(this, args);
    };
  }
  observe(window, 'ratingIcon', on => stars.push(+on));
  observe(window, 'drawFiveStars', v => viewIds.push(c.G.views.indexOf(v)));
  observe(window, 'shot', o => shots.push(o));
  observe(window, 'drawFivePizza', () => pizzaDraws++);
  observe(window, 'drawPizzaPart', (_, q, o) => parts.push(o.pizzaFX));
  observe(window, 'fiveStarTrail', () => trails++);
  observe(window, 'cheeseBurst', o => bursts.push(o.str));
  observe(window, 'bubble', (r, line) => { if (line === tip) tips.push(r.ext); });
  observe(window, 'text', (_, str) => { if (str === tip) words++; });

  let bell;
  observe(s, 'tone', hz => { if (bell) bell.tones.push(hz); });
  const rating = s.ratingStar;
  s.ratingStar = function (index) {
    bell = {index, frame, tones: []};
    bells.push(bell);
    try { return rating.call(this, index); }
    finally { bell = null; }
  };

  function setup(chars, split = 0) {
    Math.random = RNG(555); // Mismas trayectorias en cada ejecución de la prueba.
    frame = pizzaDraws = trails = words = 0;
    parts = []; stars = []; bells = []; shots = []; bursts = []; tips = []; viewIds = [];
    c.OPT.split = split;
    const players = chars.map((ch, i) => ({ch, dev: keys[i]}));
    Object.assign(c.RUN, {mode: 'camp', stage: 0, bots: [], players});
    c.jump(c.S.S_Race);
    const race = c.G;
    Object.assign(race, {state: 'run', ladies: [], throwers: []});
    Object.assign(race.tr, {rows: [], objs: []});
    race.humans.forEach((r, i) => Object.assign(r, {x: 0, z: 80 + i * 20, v: 52, adr: 100, inv: 0}));
    c.step();
    return race;
  }
  function tick(key) {
    if (key) c.KEYQ[key] = 1;
    ++frame;
    c.step();
  }
  function until(end) { while (frame < end) tick(); }
  function render() {
    stars = [];
    viewIds = [];
    c.draw();
    return stars.join('');
  }

  // Cada campanada debe coincidir con el cuadro en el que se enciende su estrella.
  {
    const race = setup(['rappi']), r = race.humans[0], v = race.views[0];
    tick('KeyG');
    check('Éxtasis de 7 s y cartel de 1,75 s',
      Math.abs(r.ext + 1 / 60 - 7) < 1e-6 && r.stat.extasis === 1 &&
      Math.abs(v.superT + 1 / 60 - 1.75) < 1e-6, [r.ext, v.superT]);

    const frames = [10, 21, 32, 42, 53];
    const samples = [], expected = [];
    for (const [i, time] of frames.entries()) {
      until(time - 1);
      samples.push(render());
      expected.push('1'.repeat(i) + '0'.repeat(5 - i));
      tick();
      samples.push(render());
      expected.push('1'.repeat(i + 1) + '0'.repeat(4 - i));
    }
    until(100);
    samples.push(render());
    until(107);
    samples.push(render());
    expected.push('11111', '');
    check('Cinco estrellas en orden y salida del cartel',
      samples.join('/') === expected.join('/') && v.superT === 0, samples);
    check('Cinco campanadas ascendentes y sincronizadas, cada una con su armónico',
      bells.length === 5 && bells.every(({index, frame, tones}, k) =>
        index === k && frame === frames[k] && tones.length === 2 && tones[1] > tones[0] &&
        (k === 0 || tones[0] > bells[k - 1].tones[0])), bells);

    while (r.ext > 0 && frame < 560) {
      tick();
      if (!words && r.bubT > 0 && r.bub === tip) render();
    }
    check('Pizzas de Éxtasis con fuerza 1 y estela',
      shots.length >= 11 && shots.every(o => o.k === 'pizza' && o.str === 1 && o.by === r) &&
      trails > 0, [shots.length, trails]);
    check('Remate visible una sola vez en el último segundo',
      tips.length === 1 && tips[0] > 0 && tips[0] <= 1 && words > 0, tips);
    const count = shots.length;
    until(frame + 115);
    check('Fin de Éxtasis sin lanzamientos ni campanadas extra',
      r.ext === 0 && r.bubT === 0 && shots.length === count && bells.length === 5 && tips.length === 1);
  }

  for (const special of [true, false]) {
    const race = setup(['rappi', 'pana']), [r, target] = race.humans, hp = target.hp;
    if (!special) Object.assign(r, {item: 'pizza', n: 1});
    tick(special ? 'KeyG' : 'KeyH');
    const strength = special ? 1 : .6;
    check('Disparo con fuerza ' + strength,
      shots.length === 1 && shots[0].k === 'pizza' &&
      shots[0].str === strength && shots[0].tg === target);
    until(7);
    render();
    while (target.hp === hp && frame < 32) tick();
    render();
    check('Animación de pizza con fuerza ' + strength,
      special ? pizzaDraws > 0 && parts.includes('star') && parts.includes('cheese')
              : !pizzaDraws && !parts.length, {pizzaDraws, parts: [...new Set(parts)]});
    const fx = special ? bursts.join() === '1'
                       : !bursts.length && !trails && !bells.length && !stars.length;
    check('Colisión con fuerza ' + strength,
      target.hp === hp - 38 && target.lastA === r && target.stun > 0 &&
      !race.shots.length && fx, {hp, after: target.hp, bursts});
  }
  {
    const race = setup(['rappi']), r = race.humans[0];
    tick('KeyG');
    const shot = race.shots[0], lady = mkLady(shot.z + 13, shot.x, 'tota');
    lady.sp = 0;
    race.ladies.push(lady);
    while (frame < 29 && lady.st !== 'fly') tick();
    render();
    check('Impacto con un peatón',
      lady.st === 'fly' && lady.by === r && !race.shots.includes(shot) &&
      bursts.join() === '1' && r.stat.viejas === 1);
  }

  for (const [chars, split, width, height] of [
    [['pana', 'rappi'], 0, 320, 360],
    [['pana', 'rappi'], 1, 640, 180],
    [['pana', 'rappi', 'james', 'multa'], 0, 320, 180],
  ]) {
    c.OPT.flash = split ? 0 : 1;
    const race = setup(chars, split);
    tick('KeyL');
    until(62);
    render();
    check('Pantalla dividida ' + width + '×' + height + ' con estrellas solo en J2',
      race.views.length === chars.length && race.views.every(v => v.w === width && v.h === height) &&
      viewIds.join() === '1' && stars.join('') === '11111' && bells.length === 5 &&
      !race.views[0].superT, {viewIds, stars});
  }
  for (const ch of ['pana', 'james', 'norma', 'yesi', 'multa']) {
    const race = setup([ch]), v = race.views[0];
    tick('KeyG');
    const duration = v.superT + 1 / 60;
    until(30);
    render();
    until(72);
    check('Éxtasis original de ' + ch,
      Math.abs(duration - 1.15) < 1e-6 && !v.superT && v.r.ext > 0 &&
      !stars.length && !bells.length && !trails && !tips.length);
  }
  return {events, failures};
}
