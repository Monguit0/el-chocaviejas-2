// Choques de Barrio. El juego resuelve el contacto y todos los rebotes.
// La pista sólo aporta un vehículo en sentido contrario por piloto.
import { ev, fin } from './play.mjs';

await ev(() => { CV2.man(true); CV2.SND.init(); });
await ev(() => {
  const c = CV2, events = [];
  const riders = ['rappi','norma','james','yesi','pana','multa'];
  const traffic = ['taxi','bus','pickup','surf','cattle','van'];
  function check(ok, msg) {
    if (!ok) throw Error(msg);
  }
  function step(n = 1) {
    for (let i = 0; i < n; i++) c.step();
  }
  function tap(key) {
    c.KEY[key] = 1; step(); c.KEY[key] = 0; step();
  }
  // Los observadores dejan pasar el audio real y guardan el paso de simulación.
  function listen(name, original) {
    return (r, side, heavy) => {
      events.push({name, r, side, heavy, frame:r.crashFX?.frame});
      original(r, side, heavy);
    };
  }
  playCrashImpact = listen('chapa', playCrashImpact);
  playCrashWheel = listen('rueda', playCrashWheel);
  playCrashBounce = listen('piso', playCrashBounce);

  function race(ids) {
    events.length = 0;
    Object.assign(c.RUN, {mode:ids.length > 1 ? 'vs' : 'camp', stage:0, bots:[],
      players:ids.map((id,i) => ({ch:riders[id], dev:['kb1','kb2','pad0','pad1'][i]}))});
    c.jump(c.S.S_Race);
    const g = c.G;
    Object.assign(g, {state:'run', t:3, time:20, ladies:[], throwers:[]});
    Object.assign(g.tr, {rows:[], sets:[], objs:[], gates:[]});
    g.humans.forEach((r,i) => {
      const id = ids[i], s = traffic[id], fast = id === 3 || id === 5;
      Object.assign(r, {x:0, z:100+180*i, v:fast ? 80 : 60, turbo:fast ? 1 : 0});
      g.tr.rows.push({s, big:CARD[s]>3, z0:r.z+8+CARV*g.t, x:id%2 ? -.45 : .45, sw:0, ph:0});
    });
    return g.humans;
  }
  function hit(r) {
    for (let n = 0; n < 12 && r.st !== 'crash'; n++) step();
    const f = r.crashFX, car = c.G.cars[r.human];
    check(r.st === 'crash' && f?.frame === 0 && f.bounce === -1, r.ch+' sin impacto inicial');
    check(f.side === Math.sign(r.x-car.x) && f.heavy === car.big && f.fast === (r.cv>72),
      r.ch+' dirección, peso o velocidad incorrectos');
    check(c.G.hs === .13 && r.cvy === 6+r.cv*.07, r.ch+' cambió la pausa o el impulso vertical');
    c.draw();
  }
  function audio(r, ground) {
    const fx = events.filter(e => e.r === r);
    check(fx.map(e => e.name).join() === 'chapa,rueda,piso', r.ch+' sonido duplicado o ausente');
    check(fx[0].frame === 0 && fx[1].frame === 38 && fx[2].frame === ground,
      r.ch+' sonido desfasado');
    const car = c.G.tr.rows[r.human];
    check(fx.every(e => e.side === -Math.sign(car.x)) && fx[0].heavy === car.big, r.ch+' paneo o vehículo');
  }

  for (const [id,ch] of riders.entries()) {
    const [r] = race([id]);
    hit(r);
    const f = r.crashFX;
    let ground = -1;
    for (let n = 0; n < 145 && r.st === 'crash'; n++) {
      if (id === 0 && f.frame === 32) {
        tap('KeyP'); step(60); c.draw();
        check(c.SCR.pause && f.frame === 32 && events.length === 1, 'La pausa avanzó el choque');
        tap('KeyP');
        check(!c.SCR.pause, 'No se pudo reanudar');
      }
      const y = r.cy;
      step();
      if (r.st !== 'crash') break;
      if (ground < 0 && y > 0 && r.cy === 0) ground = f.frame;
      check(f.bounce === (ground < 0 ? -1 : f.frame-ground), ch+' rebote desincronizado');
      if ([6,17,38].includes(f.frame) || f.bounce === 0) c.draw();
    }
    check(ground > 38 && !r.crashFX && r.st === 'ride' && r.inv > 0 && r.stat.choques === 1,
      ch+' recuperación incompleta');
    audio(r, ground);
  }

  for (const protection of ['casco','inv']) {
    const [r] = race([1]);
    r[protection] = 1;
    step(25); c.draw();
    check(!r.casco && r.inv > 0 && !r.crashFX && !r.stat.choques && !events.length,
      protection+' no absorbió el impacto');
  }
  for (const count of [2,4]) {
    const group = race([0,1,2,3].slice(0,count));
    step(12); c.draw();
    check(!c.G.hs && group.every(r => r.st === 'crash' && r.crashFX), 'Choques simultáneos en J'+count);
    check(new Set(group.map(r => r.crashFX)).size === count, 'Se compartió el estado entre cámaras');
    step(30); c.draw(); step(50); c.draw(); step(55);
    for (const r of group) {
      check(!r.crashFX && r.stat.choques === 1 && r.st === 'ride', r.ch+' sin recuperación en versus');
      check(events.filter(e => e.r === r).map(e => e.name).join() === 'chapa,rueda,piso',
        r.ch+' audio incorrecto en versus');
    }
  }

  const [r] = race([0]);
  hit(r);
  tap('KeyP'); tap('KeyS'); tap('KeyF'); // Reiniciar desde el menú de pausa
  step(145); c.draw();
  const fresh = c.G.humans[0];
  check(fresh !== r && !fresh.crashFX && !fresh.stat.choques && events.length === 1,
    'El reinicio dejó efectos pendientes');
});
console.log('Choques de Barrio OK · 6 pilotos, audio y rebotes, pausa, protección, reinicio, 2 y 4 jugadores');
await fin();
