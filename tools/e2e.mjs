import assert from 'node:assert/strict';
import {ev, kd, ku, step, until, frame, fin} from './play.mjs';

// Enviar eventos reales de teclado. El reloj manual independiza la carrera de los FPS del CI.
await ev('CV2.man(true)');
const press = async code => {
  await kd(code);
  await step();
  await ku(code);
  await step();
};
const screen = async (name, settle = 24) => {
  await until(`CV2.SCR === CV2.S.${name}`);
  await step(settle);
};

await press('Enter');
await screen('S_Boot', 80);
await frame('01boot');
await press('Enter');
await screen('S_Title', 90);
await press('Enter');
await screen('S_Menu');
const menu = await ev('CV2.S.S_Menu.i');
assert.ok(Number.isInteger(menu) && menu >= 0 && menu < 7);
for (let i = 0; i < menu; i++) await press('ArrowUp');
assert.equal(await ev('CV2.S.S_Menu.i'), 0, 'No se seleccionó Campeonato');
await press('Enter');
await screen('S_Select');
await press('ArrowRight');
await step(15);
assert.equal(await ev('CV2.S.S_Select.pl[0].i'), 1);
await frame('02sel');
await press('Space');
await screen('S_Card', 60);
await frame('03card');
await screen('S_Race');
assert.deepEqual(await ev('[CV2.G.mode, CV2.G.humans[0].ch, CV2.G.rs.length]'), ['camp', 'rappi', 6]);
await until('CV2.G.cd < 1.48');
await kd('ArrowUp');
await until("CV2.G.state === 'run'");
await ku('ArrowUp');
assert.ok(await ev('CV2.G.humans[0].turbo > 0'), 'Falló la largada acelerada');

// El piloto elige un carril según el tráfico, sin cambiar la física ni activar el bot.
const pilot = `(() => {
  const g = CV2.G, r = g.humans[0];
  if (CV2.SCR !== CV2.S.S_Race || r.done) return null;
  let best = 0, cost = Infinity;
  for (let i = -4; i <= 4; i++) {
    const x = i * 1.4;
    let c = Math.abs(x - r.x) * .5;
    for (const q of g.carsNear(r.z, 120)) {
      const d = q.z - r.z, gap = Math.abs(q.x - x);
      if (d >= -2 && gap < 2.1) c += (2.4 - gap) * 50 * (1.3 - d / 120);
    }
    for (const o of g.objsNear(r.z, 50)) {
      if (o.off > 0 || o.z < r.z) continue;
      if (Math.abs(o.x - x) < 1.1) c += /gomas|barrier|pothole/.test(o.t) ? 30 : -5;
    }
    if (c < cost) { cost = c; best = x; }
  }
  const foe = g.rs.some(o => o !== r && Math.abs(o.z-r.z) < 3 && Math.abs(o.x-r.x) < 2.6);
  return {turn: (best-r.x)*.9-r.vx*.12, adr:r.adr, item:r.item, st:r.st, z:r.z, foe};
})()`;
const held = new Set();
async function hold(code, active) {
  if (active === held.has(code)) return;
  if (active) { await kd(code); held.add(code); }
  else { await ku(code); held.delete(code); }
}
let captures = 0;
for (let i = 0; i < 1500; i++) {
  const r = await ev(pilot);
  if (!r) break;
  assert.ok([r.turn, r.adr, r.z].every(Number.isFinite), 'Estado de carrera inválido');
  await hold('ArrowLeft', r.turn < -.35);
  await hold('ArrowRight', r.turn > .35);
  if (r.adr >= 100 || (r.adr > 60 && i % 6 === 0)) await press('KeyG');
  if (r.item && i % 3 === 0) await press('KeyH');
  if (r.foe || r.st === 'crash') await press('KeyF');
  if (r.z >= 120 + captures * 480 && captures < 9) await frame('r' + ++captures);
  await step(10);
}
for (const code of held) await hold(code, false);
assert.ok(await ev('CV2.G.humans[0].done > 0 && CV2.G.humans[0].z >= CV2.G.tr.len'),
  'El corredor no cruzó la meta en 1500 decisiones');
await screen('S_Result', 160);
const results = await ev('CV2.S.S_Result.R.L.map(r => [r.ch,r.human,r.score,r.done,r.finPlace])');
assert.equal(results.length, 6);
assert.equal(new Set(results.map(row => row[0])).size, 6);
assert.equal(results.find(row => row[1] === 0)?.[0], 'rappi');
assert.ok(results.every(([, ,score, time, place]) => Number.isFinite(score) &&
  Number.isFinite(time) && time > 0 && place >= 1 && place <= 6), 'Resultado incompleto');
await frame('10res');
console.log('Campeonato completado', results);

await ev(`Object.assign(CV2.RUN, {
  mode:'vs', stage:3, players:[{ch:'pana',dev:'kb1'}, {ch:'james',dev:'kb2'}],
  bots:['rappi','norma','yesi','multa']
}); CV2.jump(CV2.S.S_Race)`);
await until("CV2.G.state === 'run'");
assert.equal(await ev('CV2.G.views.length'), 2);
const positions = () => ev('CV2.G.humans.map(r => r.x)');
const before = await positions();
await kd('KeyD');
await kd('ArrowLeft');
await step(10);
const after = await positions();
assert.deepEqual(await ev('CV2.G.humans.map(r => r.in.x)'), [1,-1], 'Controles de ambos teclados');
assert.ok(after[0] > before[0] && after[1] < before[1], 'Movimiento independiente de ambos jugadores');
await ku('KeyD');
await ku('ArrowLeft');
await frame('11vs2');
await press('Escape');
assert.equal(await ev('CV2.S.S_Race.pause'), 1);
const paused = await ev('CV2.G.time');
await step(30);
assert.equal(await ev('CV2.G.time'), paused, 'El reloj avanzó durante la pausa');
await frame('12pausa');
await press('Escape');
await step(12);
assert.ok(await ev('!CV2.S.S_Race.pause') && await ev('CV2.G.time') > paused, 'No se reanudó la carrera');

await ev(`CV2.RUN.players.push({ch:'rappi',dev:'pad0'},{ch:'norma',dev:'pad1'});
  CV2.RUN.bots=['yesi','multa']; CV2.jump(CV2.S.S_Race); CV2.G.auto=1`);
await until('CV2.G.time > 4');
assert.deepEqual(await ev('CV2.G.views.map(v => [v.X,v.Y,v.w,v.h])'), [
  [0,0,320,180], [320,0,320,180], [0,180,320,180], [320,180,320,180]
]);
assert.ok(await ev('CV2.G.humans.length === 4 && CV2.G.humans.every(r => r.z > 46)'));
await frame('13vs4');
await ev(`CV2.RUN.mode='inf'; CV2.RUN.players=[{ch:'yesi',dev:'kb1'}]; CV2.jump(CV2.S.S_Race); CV2.G.auto=1`);
await until('CV2.G.time > 4');
assert.deepEqual(await ev('[CV2.G.mode,CV2.G.rs.length,CV2.G.humans[0].z > 46]'), ['inf', 1, true]);
await frame('14inf');
await fin();
