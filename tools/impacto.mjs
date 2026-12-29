import assert from 'node:assert/strict';
import {ev, fin, sl} from './play.mjs';

await ev(() => { CV2.man(true); CV2.OPT.music = 0; CV2.SND.init(); });
for (let i=0; i<120 && !await ev(() => CV2.SND.ready); i++) await sl(50);
assert.ok(await ev(() => CV2.SND.ready), 'No se pudo iniciar el audio');

const result = await ev(() => {
  const c = CV2, pilots = ['pana','rappi','james','norma','yesi','multa'];
  const check = (ok, msg) => { if (!ok) throw new Error(msg); };
  function run(chars, traffic = []) {
    const players = chars.map((ch,i) => ({ch,dev:['kb1','kb2','pad0','pad1'][i]}));
    Object.assign(c.RUN, {mode: chars.length > 1 ? 'vs' : 'camp', stage:0, players, bots:[]});
    c.jump(c.S.S_Race);
    const g = c.G;
    Object.assign(g, {state:'run', time:20, t:0, ladies:[], throwers:[]});
    Object.assign(g.tr, {objs:[], sets:[], rows:traffic});
    g.humans.forEach((r,i) => Object.assign(r, {z:100+i*25, x:0, v:53, inv:0}));
    return g;
  }

  const icons = new Set();
  let total = 0;
  for (const ch of pilots) {
    for (let k=0; k<4; k++) icons.add(crashPropIcon(ch,k).toDataURL());
    for (const [power, speed] of [99,100,200,300].entries()) {
      const g = run([ch]), r = g.humans[0], tag = ch + ' a ' + speed;
      c.step();
      r.v = speed / 3.6;
      c.crash(r,'auto');
      c.crash(r,'auto');
      const m = r.impact;
      check(m?.power === power && m.speed === speed && r.stat.choques === 1, tag + ' nivel');
      check((g.hs > 0) === (power > 0) && (g.slowT > 0) === (power === 3), tag + ' tiempo');
      check(g.parts.some(o => o.crashProp === ch) && g.parts.some(o => o.shard), tag + ' objetos');
      for (let f=0; f<165; f++) {
        c.step();
        if (f%14 === 0) c.SCR.draw();
        check([r.v, r.cy, r.z, r.score].every(Number.isFinite), tag + ' física');
      }
      check(m.bounces && r.st === 'ride' && !r.impact && r.inv > 0, tag + ' recuperación');
      check(!g.parts.some(o => o.crashProp || o.shard), tag + ' partículas sin limpiar');
      total++;
    }
  }
  for (const prop of ['inv','casco','ext']) {
    const r = run(['rappi']).humans[0];
    r[prop] = 1;
    c.crash(r,'auto');
    check(!r.impact && !r.stat.choques && r.st !== 'crash', prop + ' no protegió al piloto');
    if (prop === 'casco') check(!r.casco && r.inv > 0, 'El casco debe gastarse');
  }
  for (const n of [2,4]) {
    const g = run(pilots.slice(0,n));
    c.step();
    for (const r of g.humans) { r.v = 90; c.crash(r,'ko'); }
    check(!g.hs && !g.slowT && g.views.length === n, 'Pausa compartida en versus');
    for (let i=0; i<60; i++) { c.step(); if (i%6 === 0) c.SCR.draw(); }
    check(g.humans.every(r => r.impact?.power === 3 && r.t > .95), 'Caída en pantalla dividida');
  }
  Object.assign(c.OPT, {shake:0, flash:0, sfx:0});
  const g = run(['multa'], [{z0:104, x:0, big:true, s:'garbage', sw:0}]);
  const r = g.humans[0]; r.v = 93;
  for (let i=0; i<40; i++) { c.step(); if (i%5 === 0) c.SCR.draw(); }
  check(r.impact?.car === g.cars[0] && r.impact.power === 3, 'No registró el camión');
  check(!g.slowT && !g.views[0].sh.some(Boolean) && !impactChannel(r,1), 'Opciones de efectos');
  return {total, icons:icons.size};
});
assert.deepEqual(result, {total:24, icons:24});

const chains = await ev(() => {
  const c = CV2;
  const cases = [];
  for (const mode of ['cadena','sin blancos','interrumpida']) {
    Math.random = RNG(50);
    Object.assign(c.RUN, {mode:'camp',stage:0,players:[{ch:'pana',dev:'kb1'}],bots:[]});
    c.jump(c.S.S_Race);
    const g = c.G, r = g.humans[0];
    Object.assign(g,{state:'run', time:20, t:0, throwers:[]});
    Object.assign(r,{x:0, z:100, v:53, adr:0});
    g.ladies = [[130,.6,'tota'],[220,3.5,'coca'],[281,3.75,'beba']].map(
      ([z,x,k]) => Object.assign(mkLady(z,x,k,1),{sp:0}));
    g.tr.objs = []; g.tr.sets = [];
    g.tr.rows = [[168,2.3,'taxi'],[207,4.3,'sedan'],[293,4.4,'fitito']].map(
      ([z0,x,s]) => ({z0,x,s,big:false,sw:0}));
    if (mode === 'sin blancos') { g.tr.rows = []; g.ladies.length = 1; }
    const awards = new Set();
    for (let i=0; i<285; i++) {
      if (mode === 'interrumpida' && i === 74) c.crash(r,'auto');
      c.step();
      if (i%8 === 0) c.SCR.draw();
      if (g.views[0].domino) awards.add(g.views[0].domino.total);
    }
    cases.push([mode,r.stat.domino || 0,...awards]);
  }
  return cases;
});
assert.deepEqual(chains, [['cadena',5,200,600,1200,2000,3000],['sin blancos',0],['interrumpida',1,200]]);
console.log('6 pilotos, 4 velocidades, 24 objetos, protecciones, opciones, 2 y 4 jugadores y 3 cadenas OK');
await fin();
