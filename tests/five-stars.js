// El juego usa la clave interna «rappi» para conservar las partidas guardadas.
() => {
  const c = CV2, s = c.SND, events = [], failures = [];
  const frames = [10, 21, 32, 42, 53];
  const titles = {
    pana: 'BAFLE SÍSMICO', james: 'ENSALADA DU FRUTA', norma: 'CENTRO DE JUBILADAS',
    yesi: 'WILLY INFERNAL', multa: 'OPERATIVO SORPRESA',
  };
  const tip = '¡Y LA PROPINA, MI PANA!';
  const keys = ['kb1', 'kb2', 'pad0', 'pad1'];
  const check = (name, ok, detail) => {
    const suffix = detail === undefined ? '' : ' · ' + JSON.stringify(detail);
    (ok ? events : failures).push(name + suffix);
  };

  // Observar los disparos, el dibujo y el sintetizador sin reemplazar sus efectos.
  let frame, stars, bells, shots, bursts, trails, words, tips, viewIds, pizzaDraws, parts;
  let banners, labels, cues, cue, particles, endings, starts, trailTicks;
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
  observe(window, 'bubble', (r, line) => {
    if (line === tip) tips.push(r.ext);
    if (line && r.ch !== 'rappi') endings.push({ch: r.ch, ext: r.ext, line});
  });
  observe(window, 'text', (q, str) => {
    if (str === tip) words++;
    if (labels) labels.set(q, (labels.get(q) || '') + str);
  });
  observe(window, 'drawSuperBanner', v => banners.push(c.G.views.indexOf(v)));
  observe(window, 'superBurst', r => starts.push(r.ch));
  observe(window, 'superTrail', () => trailTicks++);
  observe(window, 'drawTrailPart', (v, q, o) => {
    if (o.owner === v.r.id) particles.push(o.trailFX);
  });

  // Acotar las marcas en pista al poder que las generó.
  let marks;
  for (const fn of ['bassWave', 'fruitStreak', 'paradeMark', 'citationTarget']) {
    observe(window, fn, q => marks.push([fn, q]));
  }
  observe(window, 'powerBike', (v, q, r) => {
    if (r.ch === 'yesi') marks.push(['yesi', q]);
  });
  let bell;
  observe(s, 'tone', (hz, duration, gain = .2) => {
    if (bell) bell.tones.push(hz);
    if (cue && hz > 0 && Number.isFinite(hz) && duration > 0 && gain > 0) cue.tones.push(hz);
  });
  const superCue = s.superCue;
  s.superCue = function (ch, index) {
    cue = {ch, index, frame, tones: []};
    cues.push(cue);
    try { return superCue.call(this, ch, index); }
    finally { cue = null; }
  };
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
    marks = []; cues = []; starts = []; endings = []; trailTicks = 0;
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
    labels = new Map();
    banners = [];
    particles = [];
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

  // Comparar el texto efectivo de cada cámara. En formato angosto puede ir en dos líneas.
  function visible(v, str) {
    return (labels.get(v.g) || '').replace(/\s/g, '').includes(str.replace(/\s/g, ''));
  }
  // Medir el primer golpe mientras sigue activa la sacudida, con y sin efectos.
  function firstBeat(views) {
    let overlays = 0;
    for (const {g} of views) {
      observe(g, 'fillRect', () => { if (g.globalCompositeOperation === 'overlay') overlays++; });
    }
    until(frames[0]);
    render();
    return {overlays, moving: views.some(v => v.sh.some(n => n !== 0))};
  }
  const phrases = new Set(), sounds = new Set();
  for (const [ch, title] of Object.entries(titles)) {
    c.OPT.flash = 1;
    c.OPT.shake = 1;
    const race = setup([ch]), v = race.views[0], r = v.r;
    tick('KeyG');
    const duration = v.superT + 1 / 60, power = r.ext + 1 / 60;
    const fx = firstBeat(race.views);
    until(62);
    render();
    const hasTitle = banners.join() === '0' && visible(v, title);
    until(107);
    render();
    check('Éxtasis de ' + ch + ' con cartel propio',
      Math.abs(duration - 1.75) < 1e-6 && Math.abs(power - 7) < 1e-6 &&
      hasTitle && !v.superT && !banners.length && !visible(v, title) && r.ext > 0 &&
      !stars.length && !bells.length && !trails && !tips.length && fx.overlays && fx.moving, fx);
    check('Estela de ' + ch + ' después de salir el cartel',
      starts.join() === ch && trailTicks > 0 && particles.includes(ch) &&
      race.parts.some(p => p.trailFX === ch && p.owner === r.id), particles);

    while (r.ext > 0 && frame < 560) tick();
    render();
    const line = r.bub, hasLine = line && r.bubT > 0 && visible(v, line);
    const count = trailTicks;
    until(frame + 115);
    check('Cierre de ' + ch + ' una sola vez al quedar 0,8 s',
      hasLine && line !== tip && endings.length === 1 && endings[0].line === line &&
      Math.abs(endings[0].ext - .8) <= 1 / 60 + 1e-6 && !r.ext && !r.bubT &&
      trailTicks === count && !race.parts.some(p => p.trailFX === ch), endings);
    phrases.add(line);
    check('Cinco sonidos de ' + ch + ' en los cuadros previstos',
      cues.length === frames.length && cues.every((e, i) => e.ch === ch &&
        e.index === i && e.frame === frames[i] && e.tones.length), cues);
    sounds.add(JSON.stringify(cues.map(e => e.tones)));

    // Mantener el efecto físico contra un rival, independiente del dibujo.
    const duel = setup([ch, 'rappi']), [source, target] = duel.humans, hp = target.hp;
    tick('KeyG');
    const active = {
      pana: source.wave > 0 && target.hp < hp && target.stun > 0,
      james: shots.length === 3 && shots.every(p => p.by === source && p.bowl &&
        (p.k === 'anana' || p.k === 'sandia')) && shots.some(p => p.v < source.v),
      norma: duel.ladies.filter(l => l.tmp && l.mad === source).length === 5,
      yesi: duel.drops.some(d => d.by === source && d.small && d.k === 'gomas'),
      multa: target.multa > 1.8 && target.multa <= 1.9,
    };
    check('Habilidad de ' + ch + ' en pista', active[ch]);
    const mark = {pana:'bassWave', james:'fruitStreak', norma:'paradeMark', yesi:'yesi', multa:'citationTarget'}[ch];
    render();
    const own = marks.some(([fn, q]) => fn === mark && q === duel.views[0].g);
    if (ch === 'multa') {
      target.multaBy = null; // La multa de un control vial no cuenta para la mira.
      marks = [];
      render();
    }
    check('Efecto del poder de ' + ch + ' en pista', own &&
      (ch !== 'multa' || !marks.some(([fn]) => fn === mark)));

    const single = setup([ch]), rider = single.humans[0];
    const flames = new Set(AUX.exhaust[ch].map(f => f.img));
    let exhaustDrawn = false;
    observe(single.views[0].g, 'drawImage', img => { if (flames.has(img)) exhaustDrawn = true; });
    rider.adr = 25;
    tick('KeyG');
    const normal = rider.turbo === 1.5 && rider.adr === 0;
    until(32);
    render();
    until(95);
    check('Turbo parcial de ' + ch + ' sin Éxtasis',
      normal && exhaustDrawn && !rider.turbo && !rider.ext && !rider.stat.extasis &&
      !banners.length && !cues.length && !bells.length);
  }
  check('Cinco remates distintos', phrases.size === 5, [...phrases]);
  check('Cinco secuencias sonoras distintas', sounds.size === 5);

  // Combinaciones con y sin Yonaiker. Las cámaras inactivas no reciben el corte.
  c.OPT.flash = 0;
  c.OPT.shake = 0;
  for (const [chars, split, active] of [
    [['james', 'norma'], 0, [1]],
    [['multa', 'yesi'], 1, [0]],
    [['pana', 'rappi', 'yesi'], 0, [0, 1, 2]],
    [['multa', 'james', 'norma', 'yesi'], 0, [0, 1, 2, 3]],
  ]) {
    const race = setup(chars, split);
    for (const i of active) c.startTurbo(race.humans[i]);
    const fx = firstBeat(race.views);
    until(62);
    render();
    const custom = active.filter(i => chars[i] !== 'rappi');
    const pizza = active.filter(i => chars[i] === 'rappi');
    const label = chars.length + 'J ' + (chars.length > 2 ? 'cuadrantes' : split ? 'horizontal' : 'vertical');
    check('Carteles por cámara sin destellos ni sacudidas · ' + label,
      !fx.overlays && !fx.moving &&
      banners.join() === custom.join() && viewIds.join() === pizza.join() &&
      custom.every(i => visible(race.views[i], titles[chars[i]])) &&
      race.views.every((v, i) => (v.superT > 0) === active.includes(i)), {banners, viewIds, fx});
  }
  return {events, failures};
}
