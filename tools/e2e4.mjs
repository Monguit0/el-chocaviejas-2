// Teclado real en vuelos controlados. El juego determina la variante del truco.
import assert from 'node:assert/strict';
import { ev, kd, ku, tap, until, step, frame, shot, fin } from './play.mjs';

await ev('CV2.man(true)');
await tap('Enter', 0);
await until('CV2.SCR === CV2.S.S_Boot', 60);
await step(60);
await tap('Enter', 0);
await until('CV2.SCR === CV2.S.S_Title', 60);
await step(150);
await frame('d_title');

const tricks = [
  ['KeyF', null, 'flip'], ['KeyF', null, 'front'],
  ['KeyF', 'KeyD', 'spin'], ['KeyF', 'KeyD', 'whip'],
  ['KeyF', 'KeyW', 'super'], ['KeyF', 'KeyW', 'nohands'],
  ['KeyH', null, 'mate'], ['KeyH', null, 'cannon'],
  ['KeyH', 'KeyD', 'selfie'], ['KeyH', 'KeyD', 'split'],
  ['KeyH', 'KeyW', 'hand'], ['KeyH', 'KeyW', 'surf'], ['KeyH', 'KeyW', 'nap']
];

async function training(ch) {
  await ev(`Object.assign(CV2.RUN, {mode:'tut', players:[{ch:'${ch}',dev:'kb1'}], bots:[]});
    CV2.jump(CV2.S.S_Race)`);
  await until('CV2.G.state === "run" && CV2.G.humans[0].v > 30', 360);
}

async function jump([button, direction, expected], n, screenshot) {
  const before = await ev('CV2.G.humans[0].score');
  await kd('Space');
  await step(7);
  if (direction) await kd(direction);
  await tap(button, 0);
  await step();
  if (direction) await ku(direction);
  await step(14);
  const active = await ev(() => {
    const r = CV2.G.humans[0];
    return {name: r.trK, airborne: r.y > 0 && r.trick > 0 && r.trick < 1};
  });
  assert.deepEqual(active, {name: expected, airborne: true});
  if (screenshot) await frame(screenshot);
  await ku('Space');
  await until('CV2.G.humans[0].y <= .02 && !(CV2.G.humans[0].landT > 0)', 100, 'aterrizaje de ' + expected);
  const landed = await ev(() => {
    const r = CV2.G.humans[0];
    return [r.stat.trucos, r.stat.dist, r.stat.choques, r.score];
  });
  assert.deepEqual(landed.slice(0, 3), [n, n, 0], 'Conteo al aterrizar ' + expected);
  assert.ok(landed[3] > before, 'Puntos de ' + expected);
}

// Al repetir hacia el mismo lado, la primera lección no se completa ni aparece tráfico.
// Mantener el mismo piloto para verificar el ciclo de entradas repetidas y el total de 13.
await training('rappi');
for (const [i, trick] of tricks.entries()) await jump(trick, i + 1, 't' + i);
assert.equal(await ev('CV2.G.views[0].co?.s'), '¡LOS 13 TRUCOS!');
for (const ch of ['pana', 'james', 'norma', 'yesi', 'multa']) {
  await training(ch);
  await jump(['KeyF', 'KeyA', 'spin'], 1, 'truco-' + ch);
}
console.log('OK · 13 trucos distintos, aterrizajes y los seis pilotos');

await ev('CV2.jump(CV2.S.S_How)');
await step(26);
for (let i = 0; i < 4; ++i) {
  assert.equal(await ev('CV2.S.S_How.p'), i);
  await frame(i === 2 ? 'd_how' : 'd_how' + i);
  await tap('KeyF', 0);
  await step(2);
}
await until('CV2.SCR === CV2.S.S_Menu', 60);

await ev(`Object.assign(CV2.RUN, {mode:'camp', stage:4, cont:0, score:{0:1234567},
  players:[{ch:'rappi',dev:'kb1'}]}); CV2.jump(CV2.S.S_End)`);
await step(450);
assert.equal(await ev('CV2.S.S_End.w'), 'rappi');
await frame('d_end');
await ev('CV2.jump(CV2.S.S_Cont)');
await step(72);
assert.equal(await ev('CV2.S.S_Cont.n'), 9);
await frame('d_cont');
await tap('Enter', 0);
await until('CV2.SCR === CV2.S.S_Card', 60);
assert.deepEqual(await ev('[CV2.RUN.cont, CV2.RUN.score[0]]'), [1, 617283]);

await ev("CV2.PROF.xp=5000000; CV2.S.S_Select.first='kb1'; CV2.jump(CV2.S.S_Select)");
await step(55);
await tap('KeyH', 0);
await step(30);
assert.equal(await ev('CV2.S.S_Select.pl[0].c'), 1);
assert.equal(await ev('JSON.parse(localStorage.cv2_prof).col.pana'), 1);
await frame('d_sel');
const keys = await ev(() => {
  const c = CV2.CV.getContext('2d');
  c.fillStyle = '#556';
  c.fillRect(0, 0, 640, 360);
  const keys = [];
  for (let j = 0; j < 4; ++j) {
    CV2.paint('pana', j);
    ['ride', 'wst', 'mate'].forEach((f, i) => {
      const s = CV2.SPRS('pana', f, j);
      keys.push(s.key);
      c.drawImage(s.img, s.x, s.y, s.w, s.h, i * 106 + j * 26 - 6,
        j % 2 * 180 + (j > 1 ? 20 : 0), s.w * .9, s.h * .9);
    });
  }
  CV2.POSTD();
  return keys;
});
assert.equal(new Set(keys).size, 12, 'Tres poses en cuatro variantes de color');
await shot('d_col');
console.log('OK · Ayuda, final, continuación y colores');
await fin();
