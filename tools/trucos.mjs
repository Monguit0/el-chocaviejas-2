// Aterrizajes con el teclado del jugador. Las carreras normales conservan
// el tráfico, aquí despejamos sólo los obstáculos para medir el último paso.
import assert from 'node:assert/strict';
import {ev,fin} from './play.mjs';

await ev(() => CV2.man(true));
const results = await ev(() => {
  const c = CV2, K = c.KEY;
  function race(players = 1) {
    Object.assign(c.RUN, {mode:players > 1 ? 'vs' : 'camp', stage:0, bots:[],
      players: ['pana','rappi','norma','yesi'].slice(0,players).map((ch,i) =>
        ({ch, dev:['kb1','kb2','pad0','pad1'][i]}))});
    c.jump(c.S.S_Race);
    const g = c.G;
    Object.assign(g,{state:'run', t:3, time:20, ladies:[], throwers:[]});
    Object.assign(g.tr,{rows:[], sets:[], objs:[], gates:[]});
    g.humans.forEach((r,i) => Object.assign(r,{x:0, z:100+i*32, v:55, adr:0, inv:0}));
    return g;
  }

  function attempt(taps, options={}) {
    const g=race(), r=g.humans[0];
    let contact, expected, jumps=0;
    for (let k=0; k<180; k++) {
      K.KeyW = +(options.big && k>=5 && k<20);
      K.Space = +((k>=20 && k<52) || taps.includes(k));
      K.KeyF = +(k===(options.late ? 65 : 26));
      K.KeyS = +(options.slam && k===64);
      const y = r.y;
      if (y>0 && r.vy < 0 && !options.slam) {
        const next = k + landingSteps(r) - 1;
        if (expected != null && next !== expected) throw Error('Cambió la predicción en vuelo');
        expected = next;
      }
      c.step();
      if (r.y>0 && !y) jumps++;
      if (y>0 && !r.y && !contact) contact = {at:k, score:r.score, turbo:r.turbo,
        hitstop:g.hs, shake:g.views[0].trauma, explosion:g.parts.some(p => p.anim?.includes('fx.ex0'))};
      if (k%6 === 0) c.SCR.draw();
    }
    if (!contact || (!options.slam && contact.at!==expected)) throw Error('No plantó la rueda en el paso previsto');
    if (r.stunts || r.y || r.jb) throw Error('Quedó un aterrizaje pendiente');
    return {...contact, jumps, count:r.stat.trucos, perfect:r.stat.perfects || 0,
      crashes:r.stat.choques, slams:r.stat.slams};
  }

  const normal=attempt([]), t=normal.at;
  const first=attempt([t-9]), last=attempt([t]), early=attempt([t-10,t-2]), late=attempt([t],{late:true});
  const big=attempt([],{big:true}), slam=attempt([t-2],{slam:true});
  const split=[];
  Object.assign(c.OPT,{shake:0, flash:0, sfx:0});
  for (const count of [2,4]) {
    const g = race(count);
    for (let k=0;k<98;k++) {
      K.Space = +(k>=20 && k<52 || k===t-4);
      K.KeyJ = +(k>=20 && k<52);
      K.KeyF = K.KeyK = +(k===26);
      c.step();
      if (k%4===0) c.SCR.draw();
    }
    split.push(g.humans.map(r=>[r.stat.trucos,r.stat.perfects||0]));
  }
  return {normal,first,last,early,late,big,slam,split};
});
const {normal,first,last,early,late,big,slam,split} = results;
for (const s of [first,last]) {
  assert.equal(s.perfect,1);
  assert.equal(s.score,normal.score+500);
  assert.ok(s.turbo > normal.turbo);
}
for (const s of [normal,early,late,big,slam]) assert.equal(s.perfect,0);
for (const s of [normal,early,big,first,last]) {
  assert.equal(s.jumps,1);
  assert.equal(s.count,1);
  assert.equal(s.crashes,0);
}
assert.equal(early.score,normal.score);
assert.equal(slam.slams,1);
assert.equal(late.crashes,1);
assert.equal(late.count,0);
assert.equal(late.hitstop,.13);
assert.equal(late.shake,1 - 1.7/60); // Ya pasó un tick de la cámara.
assert.ok(late.explosion);
assert.ok(big.at > normal.at+16);
assert.deepEqual(split, [[[1,1],[1,0]],[[1,1],[1,0],[0,0],[0,0]]]);
console.log('Ventana perfecta, toque temprano, súper salto, mal aterrizaje, aplastón y 2/4 jugadores OK');
await fin();
