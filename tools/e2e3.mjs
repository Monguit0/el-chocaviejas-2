// Entrenamiento completo, campeonato, revancha, infinito y pantalla partida.
import assert from 'node:assert/strict';
import { ev, tap, until, step, frame, fin } from './play.mjs';

await ev('CV2.man(true)');
async function enter(key, target, frames) {
  await tap(key, 0);
  await until(`CV2.SCR === CV2.S.${target}`, 90, target);
  await step(frames);
}

await enter('Enter', 'S_Boot', 45);
await enter('Enter', 'S_Title', 75);
await enter('Space', 'S_Menu', 45);
assert.equal(await ev('CV2.S.S_Menu.i'), 3, 'El primer arranque debe sugerir el entrenamiento');
await frame('b0');
await enter('Enter', 'S_Race', 20);
assert.equal(await ev('CV2.G.mode'), 'tut');
await until('CV2.G.state === "run"', 300);

// El piloto usa las entradas de teclado en cada paso de física. El juego coloca
// los autos y decide cuándo se completó la consigna, sin modificar las estadísticas.
function driveLesson() {
  const { G: g, KEY: key } = CV2;
  const lesson = g.ts, r = g.humans[0];
  for (let n = 0; n < 1800 && g.ts === lesson; ++n) {
    const car = g.carsNear(r.z, 210, 0).find(c => c.z > r.z && !(c.dead > g.t));
    const t = car ? (car.z - r.z) / (r.v + 15) : Infinity;
    const steer = car ? car.x - r.x - r.vx * .1 : 0;
    const aim = [1, 2, 4].includes(lesson);
    key.KeyA = aim && steer < -.2;
    key.KeyD = aim && steer > .2;
    key.KeyW = (lesson === 3 || lesson === 4) && r.pitch < .6 && r.y <= .02 && !(g.tw > 0);
    key.Space = (r.y > .02 && r.jmp) || (!(g.tw > 0) && (
      (lesson === 1 && t < .43) ||
      (lesson === 2 && t < .785) ||
      (lesson === 4 && car?.big && t < .5 && r.pitch > .3) ||
      (lesson === 5 && n > 0 && !r.stat.slams && !(r.landT > 0) && r.y <= .02)));
    key.KeyF = lesson === 5 && r.y > .5 && !r.stat.trucos;
    key.KeyS = lesson === 5 && r.stat.trucos && !r.trick && r.y > .6;
    key.KeyG = (lesson === 6 || lesson === 7) && g.tOn && !(g.tw > 0) && n % 8 === 0;
    CV2.step();
  }
  for (const k of Object.keys(key)) key[k] = 0;
  const s = r.stat;
  return {
    next: g.ts, stats: s,
    ok: [r.tL && r.tR, s.saltos >= 2, s.reb >= 2, s.wmax >= 3,
      s.bondi >= 1, s.trucos && s.slams, r.tb, s.extasis][lesson]
  };
}

assert.equal(await ev('CV2.TUT.length'), 8, 'Revisar las consignas del entrenamiento');
for (let i = 0; i < 8; ++i) {
  assert.equal(await ev('CV2.G.ts'), i);
  await frame('tut' + i);
  if (!i) {
    await tap('KeyA', 0);
    await step(4);
    await tap('KeyD', 0);
    await step(4);
  }
  const result = await ev(driveLesson);
  assert.ok(result.next === i + 1 && result.ok, `Consigna ${i + 1}: ${JSON.stringify(result)}`);
}
await until('CV2.SCR === CV2.S.S_Menu', 300, 'volver del entrenamiento');
assert.equal(await ev('CV2.PROF.tut'), 1);
assert.equal(await ev('JSON.parse(localStorage.cv2_prof).tut'), 1);
assert.equal(await ev('CV2.S.S_Menu.i'), 0);
console.log('OK · Ocho consignas de entrenamiento y progreso guardado');

// Usar la IA del juego desde la largada. Correr hasta la meta sin adelantar posiciones.
await ev(() => {
  Object.assign(CV2.RUN, {mode: 'camp', stage: 1, score: {}, players: [{ch: 'yesi', dev: 'kb1'}],
    bots: ['pana', 'rappi', 'james', 'norma', 'multa']});
  CV2.jump(CV2.S.S_Race);
  CV2.G.auto = true;
});
await frame('b1');
await until('CV2.G.humans[0].y > .5', 3000, 'salto en campeonato');
await frame('c1');
await until('CV2.SCR === CV2.S.S_Result', 18000, 'resultados del campeonato');
await step(180);
await frame('b2');
const race = await ev(() => {
  const {L, mode, th, x0, x1} = CV2.S.S_Result.R;
  const h = L.find(r => r.human === 0);
  return {mode, th, x0, x1, places: L.map(r => r.finPlace), total: CV2.RUN.score[0],
    ch: h.ch, score: h.score, time: h.done, finished: h.z >= CV2.G.tr.len,
    profile: JSON.parse(localStorage.cv2_prof)};
});
assert.equal(race.mode, 'camp');
assert.equal(race.th, 2);
assert.equal(race.ch, 'yesi');
assert.deepEqual(race.places, [1, 2, 3, 4, 5, 6]);
assert.ok(race.finished && race.time > 0 && Number.isFinite(race.time));
assert.ok(race.score > 0 && Number.isFinite(race.score));
assert.equal(race.total, race.score);
assert.equal(race.x1, race.x0 + Math.round(race.score));
assert.equal(race.profile.runs, 1);
assert.equal(race.profile.xp, race.x1);
assert.equal(race.profile.best[2].s, race.score);
await enter('Enter', 'S_Prog', 200);
await frame('b3');
assert.equal(await ev('CV2.S.S_Prog.x'), race.x1);
await enter('KeyH', 'S_Race', 20);
assert.deepEqual(await ev('[CV2.RUN.stage,CV2.G.state,CV2.G.humans[0].ch,CV2.RUN.score[0]]'),
  [1, 'cd', 'yesi', 0], 'Revancha en el mismo circuito sin duplicar puntaje');
console.log('OK · Campeonato, clasificación, experiencia y revancha');

// Última vida en infinito. Provocar el choque con la función del juego y
// esperar a la pantalla de resultados antes de volver a jugar.
await ev(() => {
  Object.assign(CV2.RUN, {mode: 'inf', stage: 0, score: {}, players: [{ch: 'james', dev: 'kb1', col: 2}], bots: []});
  CV2.jump(CV2.S.S_Race);
});
await until('CV2.G.state === "run" && CV2.G.humans[0].v > 20', 360);
assert.equal(await ev('CV2.G.humans[0].lives'), 3);
await ev(() => {
  const r = CV2.G.humans[0];
  r.lives = 1;
  CV2.crash(r, 'auto');
});
assert.equal(await ev('CV2.G.humans[0].lives'), 0);
await until('CV2.SCR === CV2.S.S_Result', 450, 'fin de la última vida');
await step(150);
await frame('b4');
assert.ok(await ev('CV2.S.S_Result.R.mode === "inf" && CV2.S.S_Result.R.L[0].out'));
assert.ok(await ev('CV2.PROF.inf > 0 && CV2.PROF.inf === CV2.S.S_Result.R.z'));
await enter('KeyH', 'S_Race', 20);
assert.deepEqual(await ev('[CV2.G.mode,CV2.G.humans[0].lives,CV2.G.humans[0].ch,CV2.G.humans[0].score]'),
  ['inf', 3, 'james', 0]);
console.log('OK · Última vida, récord y reinicio de infinito');

await ev(() => {
  const players = ['pana', 'james', 'yesi', 'norma'].map((ch, i) =>
    ({ch, dev: ['kb1', 'kb2', 'pad0', 'pad1'][i], col: i ? 0 : 1}));
  Object.assign(CV2.RUN, {mode: 'vs', stage: 4, players, bots: ['rappi', 'multa']});
  CV2.jump(CV2.S.S_Race);
  CV2.G.auto = true;
});
await until('CV2.G.time >= 6', 900, 'seis segundos en versus');
await frame('b5');
assert.deepEqual(await ev('CV2.G.views.map(v => [v.r.ch, v.X, v.Y, v.w, v.h])'), [
  ['pana', 0, 0, 320, 180], ['james', 320, 0, 320, 180],
  ['yesi', 0, 180, 320, 180], ['norma', 320, 180, 320, 180]
]);
assert.ok(await ev('CV2.G.humans.every(r => r.z > 50 && Number.isFinite(r.v))'));
console.log('OK · Versus con cuatro cámaras');
await fin();
