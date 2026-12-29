import assert from 'node:assert/strict';
import { ev, step, frame, until, fin } from './play.mjs';

await ev('CV2.man(true)');
const racers = ['pana', 'rappi', 'james', 'multa'];
const cases = {
  velocidad: [{v: 65}, 'A FONDO', 2500],
  extasis: [{ext: 5, spT: 9}, 'EN ÉXTASIS', 6000],
  truco: [{y: 1.2, vy: 2, trick: .9, trK: 'mate', trD: 1}, 'MATE AÉREO', 5000],
  willy: [{pitch: .6}, 'EN WILLY', 3500]
};
async function foto(id, stage, chars, scenarios) {
  const players = chars.map((ch, i) => ({ch, dev: ['kb1','kb2','pad0','pad1'][i]}));
  const params = scenarios.map(k => cases[k][0]);
  await ev(`Object.assign(CV2.RUN, ${JSON.stringify({mode:'vs', players, stage, bots:[]})});
    CV2.jump(CV2.S.S_Race);
    (() => {
      const g = CV2.G;
      g.state = 'run';
      g.ladies = g.ladies.slice(0, g.humans.length);
      g.humans.forEach((r,i) => {
        // Separar carriles para que cada cámara registre el impacto de su jugador.
        Object.assign(r, {x: (i - (g.humans.length-1)/2)*3, z: 40, v: 60}, ${JSON.stringify(params)}[i]);
        Object.assign(g.ladies[i], {st: 'walk', x: r.x, z: r.z + 1, y: 0, sp: 0});
      });
    })()`);
  await step(14);
  await frame(id);
  const result = await ev(`CV2.G.views.map(v => [v.r.stat.fotos, v.fm?.why, v.fm?.pts, !!v.fm?.img?.width])`);
  assert.deepEqual(result, scenarios.map(k => [1, ...cases[k].slice(1), true]), id);
  if (id === 'f1') {
    await step(50);
    await frame('f2');
    assert.equal(await ev('CV2.G.views[0].fm.n'), 1);
  }
}
await foto('f1', 0, ['pana'], ['velocidad']);
await foto('f3', 3, ['norma'], ['extasis']);
await foto('f4', 2, ['james'], ['truco']);
await foto('f5', 1, ['yesi','rappi'], ['willy','extasis']);
await foto('f6', 4, racers, ['willy','extasis','willy','extasis']);

for (const [ch, stage] of [['pana',0], ['norma',1], ['yesi',4]]) {
  const setup = {mode: 'camp', stage, players: [{ch, dev:'kb1'}], bots: ['rappi','james','multa']};
  await ev(`Object.assign(CV2.RUN, ${JSON.stringify(setup)});
    CV2.jump(CV2.S.S_Race); CV2.G.auto = true`);
  await until('CV2.G.humans[0].done > 0', 15000, 'fin de carrera de ' + ch);
  const {fotos = 0, viejas} = await ev('CV2.G.humans[0].stat');
  assert.ok(Number.isInteger(fotos) && fotos >= 0 && fotos <= viejas, 'Cantidad de fotos inválida');
  console.log(ch, fotos, 'fotos de', viejas, 'impactos');
}
await fin();
