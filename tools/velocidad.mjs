// A Todo Gas. La velocidad la calcula la carrera; la cámara sólo la representa.
import { ev, fin } from './play.mjs';

await ev(() => { CV2.man(true); CV2.SND.init(); });
await ev(() => {
  const c = CV2;
  function check(ok, msg) {
    if (!ok) throw Error(msg);
  }
  function step(n = 1) {
    for (let i = 0; i < n; i++) c.step();
  }
  function tap(key) {
    c.KEY[key] = 1; step(); c.KEY[key] = 0; step();
  }
  function race(count = 1) {
    Object.assign(c.RUN, {mode:count > 1 ? 'vs' : 'camp', stage:0, bots:[],
      players:['rappi','norma','yesi','pana'].slice(0,count).map((ch,i) =>
        ({ch, dev:['kb1','kb2','pad0','pad1'][i]}))});
    c.jump(c.S.S_Race);
    const g = c.G;
    Object.assign(g, {state:'run', t:3, time:20, ladies:[], throwers:[]});
    Object.assign(g.tr, {rows:[], sets:[], objs:[], gates:[]});
    for (const seg of g.tr.S) seg.c = 0;
    g.humans.forEach((r,i) => Object.assign(r, {x:0, z:100+180*i, v:15, adr:40}));
    step();
    return g.views;
  }
  function idle(v) {
    const s = v.speed;
    return s.heat === 0 && s.boost === 0 && s.punch === 0;
  }
  function running(v) {
    const s = v.speed;
    check(s.heat === clamp((v.r.v-28)/58, 0, 1) && s.boost >= 0 && s.boost <= 1,
      'Cámara desfasada en J'+(v.r.human+1));
  }
  function snapshot() {
    return JSON.stringify(c.G.views.map(v => {
      const r = v.r;
      return [r.x,r.z,r.v,r.vx,r.y,r.vy,r.turbo,r.adr,r.score,v.f,v.hy,v.k,v.sh,
        v.speed.heat,v.speed.boost,v.speed.punch,v.speed.kick,v.speed.lastTurbo];
    }));
  }
  function redraw() {
    const before = snapshot();
    c.draw();
    const camera = () => JSON.stringify(c.G.views.map(v => [v.F, v.cz, v.cy, v.shiftX, v.H0]));
    const pose = camera();
    c.draw();
    check(camera() === pose, 'Cambió el encuadre al repetir el cuadro');
    check(snapshot() === before, 'Dibujar avanzó la cámara o alteró la carrera');
  }
  // El mismo lateral del cuadro sin HUD. Fijar el azar evita confundir las
  // partículas aleatorias del juego con los trazos y el movimiento nuevos.
  function visible(v) {
    const saved = v.speed, random = Math.random;
    function pixels() {
      Math.random = RNG(43);
      v.render();
      return v.g.getImageData(0,0,v.w >> 2,v.h).data;
    }
    try {
      const a = pixels(), sample = pixels();
      check(a.every((x,i) => x === sample[i]), 'Lateral inestable en un mismo cuadro');
      v.speed = {...saved, heat:0, boost:0, punch:0};
      const b = pixels();
      return a.some((x,i) => x !== b[i]);
    } finally {
      Math.random = random;
      v.speed = saved;
    }
  }

  Object.assign(c.OPT, {shake:1, flash:1});
  const [v] = race(), r = v.r;
  check(idle(v), 'Velocidad activa al arrancar despacio');
  for (let i = 0; i < 120; i++) { step(); running(v); }
  const normal = r.v;
  check(v.speed.heat > 0 && !v.speed.boost && visible(v), 'Faltó la aceleración normal');
  const wind = c.SND.eng[0].wind;
  check(wind?.length === 2 && wind.every(w => w.src.loop), 'Faltó viento estéreo en carrera');
  tap('KeyG');
  const onset = v.speed.boost;
  check(r.turbo > 0 && onset > 0 && onset < 1 && v.speed.punch > 0, 'Sin impulso inicial de turbo');
  step(20); running(v); redraw();
  check(r.v > normal && v.speed.boost > onset && visible(v), 'El turbo no aumentó la sensación de velocidad');
  check(c.SND.eng[0].wind === wind, 'El turbo duplicó las fuentes de viento');
  tap('KeyP');
  check(!c.SND.eng[0].wind, 'Viento activo durante la pausa');
  const frozen = snapshot();
  step(90); redraw();
  check(c.SCR.pause && snapshot() === frozen, 'La pausa dejó avanzar el turbo');
  tap('KeyP');
  check(!c.SCR.pause && snapshot() !== frozen, 'No se reanudó la carrera');
  check(c.SND.eng[0].wind && c.SND.eng[0].wind !== wind, 'No se reanudó el viento');
  c.OPT.sfx = 0; step();
  check(!c.SND.eng[0].wind, 'Viento activo con efectos silenciados');
  c.OPT.sfx = 9;
  const peak = v.speed.boost;
  step(100);
  check(!r.turbo && v.speed.boost < peak, 'No se apagó el turbo');

  Object.assign(c.OPT, {shake:0, flash:0});
  const [reduced] = race();
  step(90); tap('KeyG'); step(10);
  check(reduced.r.turbo > 0 && !visible(reduced), 'Movimiento visible con sacudidas y destellos desactivados');
  redraw();

  Object.assign(c.OPT, {shake:1, flash:1});
  QL.v = 2;
  for (const [count, split] of [[2,0],[2,1],[3,0],[4,0]]) {
    c.OPT.split = split;
    const views = race(count), [first,second] = views;
    step(90); tap('KeyG'); step(10);
    views.forEach(running);
    check(first.speed.boost > 0 && views.slice(1).every(o => !o.speed.boost), 'Turbo compartido entre cámaras');
    redraw();
    // La barrera alcanza sólo a J1. J2 sigue acelerando.
    c.G.tr.objs.push({t:'barrier', z:first.r.z+1, x:first.r.x});
    step();
    check(first.r.crashFX && idle(first) && second.speed.heat > 0, 'El choque no aisló el efecto de J1');
    check(!c.SND.eng[0].wind && c.SND.eng[1].wind, 'Viento compartido tras el choque');
    step(12); redraw();
    check(idle(first), 'Reapareció el efecto en pleno choque');
    step(130); views.forEach(running);
    check(!first.r.crashFX && first.speed.heat > 0, 'Faltó la recuperación tras el choque');
    second.r.out = 1; step();
    check(idle(second), 'La cámara de un piloto eliminado sigue acelerando');
  }

  const [last] = race();
  step(90); tap('KeyG');
  check(last.speed.boost > 0, 'No arrancó el turbo en calidad baja');
  tap('KeyP'); tap('KeyS'); tap('KeyF'); step(35);
  check(c.G.views[0] !== last && idle(c.G.views[0]), 'El reinicio heredó la velocidad');
});
console.log('A Todo Gas OK · aceleración, turbo, pausa, movimiento reducido, viento, choques y 2 a 4 jugadores');
await fin();
