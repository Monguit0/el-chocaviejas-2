import assert from 'node:assert/strict';
import { ev, frame, shot, step, until, fin } from './play.mjs';

const racers = ['pana', 'rappi', 'james', 'norma', 'yesi', 'multa'];
await ev('CV2.man(true)');
async function race(ch, stage, mode = 'camp') {
  const players = [{ch, dev: 'kb1'}];
  const bots = mode === 'tut' ? [] : racers.filter(c => c !== ch);
  await ev(`Object.assign(CV2.RUN, ${JSON.stringify({players, bots, mode, stage})});
    CV2.jump(CV2.S.S_Race); CV2.G.auto = true;`);
}

for (let stage = 0; stage < 5; ++stage) {
  for (const [ch, every, limitTurbo] of [[racers[stage], 0, false], [racers[stage+1], 14, false], [racers[stage+1], 14, true]]) {
    await race(ch, stage);
    const result = await ev(`(() => {
      const g = CV2.G, r = g.humans[0];
      let next = ${every};
      for (let n = 0; !r.done && n < 20000; ++n) {
        if (next && g.time > next) { next += ${every}; CV2.crash(r, 'x'); }
        if (${limitTurbo}) r.adr = Math.min(r.adr, 20);
        CV2.step();
        if (n % 30 === 0 && g.rs.some(p =>
          ![p.x, p.y, p.z, p.v, p.hp, p.adr, p.score].every(Number.isFinite))) {
          throw new Error('Estado no finito en el paso ' + n);
        }
      }
      return {ch: r.ch, n: g.rs.length, place: r.finPlace, time: r.done, score: r.score,
        crashes: r.stat.choques, jumps: r.stat.saltos, rebounds: r.stat.reb, tricks: r.stat.trucos};
    })()`);
    const label = `Pista ${stage+1} · ${ch} · choques cada ${every}s · limitar turbo ${limitTurbo}`;
    assert.equal(result.ch, ch, label);
    assert.equal(result.n, racers.length, label);
    assert.ok(Number.isFinite(result.time) && result.time > 0, label + ' no llegó a la meta');
    assert.ok(Number.isInteger(result.place) && result.place >= 1 && result.place <= result.n, label + ' puesto inválido');
    assert.ok(Number.isFinite(result.score) && result.score >= 0, label + ' puntaje inválido');
    if (every) assert.ok(result.crashes > 0, label + ' no se registraron choques');
    console.log(label, JSON.stringify(result));
  }
}

// No guardar capturas de movimientos que nunca se ejecutaron.
for (const [id, ch, stage, condition, extra] of [
  ['a1', 'pana', 0, 'r.y > 1.6 && r.vy < 2 && r.jmp', 0],
  ['a2', 'rappi', 1, 'r.stat.reb >= 1', 3],
  ['a3', 'yesi', 3, 'r.wT > 1.6', 0],
  ['a4', 'james', 2, 'r.trick > 0 && r.trick < .7', 0],
  ['a5', 'multa', 0, `g.tr.sets.some(q => {
    const z = (q.z0 - 15 * g.t + g.tr.L) % g.tr.L;
    return q.k === 'wall' && z > r.z && z - r.z < 60;
  })`, 0],
]) {
  await race(ch, stage);
  await until(`((r, g) => ${condition})(CV2.G.humans[0], CV2.G)`, 9000, id + ' ' + condition);
  await step(extra);
  await frame(id);
}

await race('pana', 4);
await until("CV2.G.time > 14 && CV2.G.humans[0].st === 'ride'", 1600);
const slams = await ev('CV2.G.humans[0].stat.slams');
await ev('Object.assign(CV2.G.humans[0], {y: 3, slam: 1, vy: -20, trick: 0})');
await until(`CV2.G.humans[0].stat.slams > ${slams}`, 30, 'aplastón');
await frame('a6');

await ev(`CV2.S.S_Select.first = 'kb1'; CV2.jump(CV2.S.S_Select); CV2.PROF.xp = 900000`);
await step(100);
await ev("CV2.S.S_Select.pl[0].c = 1; CV2.paint('pana', 1)");
await step(10);
await frame('a7');
const painted = await ev(`(() => {
  const ctx = CV2.CV.getContext('2d');
  ctx.fillStyle = '#556'; ctx.fillRect(0,0,640,360);
  let count = 0;
  ${JSON.stringify(racers)}.forEach((ch, i) => {
    for (let j = 0; j < 4; ++j) {
      CV2.paint(ch, j);
      const s = CV2.SPRS(ch, 'ride', j);
      if (!(s.w > 0 && s.h > 0)) throw new Error('Sprite vacío: ' + ch);
      ctx.drawImage(s.img, s.x, s.y, s.w, s.h, i*106+j*26-6, (j%2)*180+(j>1?20:0), s.w*.9, s.h*.9);
      count++;
    }
  });
  CV2.POSTD();
  return count;
})()`);
assert.equal(painted, 24);
await shot('a9');

await race('pana', 0, 'tut');
await step(420);
assert.equal(await ev('CV2.G.state'), 'run');
await frame('a8');
await fin();
