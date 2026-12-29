import assert from 'node:assert/strict';
import { S, ev, kd, ku, sl, step, until, frame, fin } from './play.mjs';

// Pasar del teclado a la pantalla táctil después del arranque.
await ev('CV2.man(true)');
async function key(code) {
  await kd(code);
  await step();
  await ku(code);
  await step();
}
async function device(width, height, mobile = true) {
  await S('Emulation.setDeviceMetricsOverride', {width, height, deviceScaleFactor: mobile ? 2 : 1, mobile});
  await ev('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))))');
  assert.deepEqual(await ev('[innerWidth,innerHeight]'), [width,height]);
}
const finger = (type,x,y) => S('Input.dispatchTouchEvent', {
  type, touchPoints: type === 'touchEnd' ? [] : [{x, y, id:1}]
});
async function choose(x,y,screen) {
  const [px,py] = await ev(`(() => {
    const r = document.getElementById('game').getBoundingClientRect();
    return [r.left + r.width * ${x}/640, r.top + r.height * ${y}/360];
  })()`);
  await finger('touchStart',px,py);
  await finger('touchEnd');
  await until(`CV2.SCR === CV2.S.${screen}`);
  await step(30);
}
await key('Enter');
await until('CV2.SCR === CV2.S.S_Boot');
await step(55);
await key('Enter');
await until('CV2.SCR === CV2.S.S_Title');
await step(70);
await S('Emulation.setTouchEmulationEnabled', {enabled:true, maxTouchPoints:5});
await device(844,390);
await choose(320,180,'S_Menu');
await choose(110,115,'S_Select');
await choose(60,250,'S_Card');
await until("CV2.SCR === CV2.S.S_Race && CV2.G.state === 'run'");
assert.deepEqual(await ev('[CV2.G.mode,CV2.G.humans[0].ch]'), ['camp','pana']);
assert.ok(await ev("CV2.G.humans[0].devs.includes('touch')"), 'Falta control táctil');

const x0 = await ev('CV2.G.humans[0].x');
await finger('touchStart',140,250);
await finger('touchMove',192,250);
await ev('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))))');
await step(12);
assert.ok(await ev('CV2.G.humans[0].in.x > .5') && await ev('CV2.G.humans[0].x') > x0, 'Movimiento tras pasar a táctil');
await frame('t1');
await finger('touchEnd');
await step();
assert.equal(await ev('CV2.G.humans[0].in.x'), 0);
await device(390,844);
assert.ok(await ev(`document.querySelector('#zone').getBoundingClientRect().top >
  document.getElementById('game').getBoundingClientRect().bottom`), 'Los mandos tapan el juego en vertical');
await frame('t2');

await device(1280,720,false);
await ev(`Object.assign(CV2.RUN, {mode:'camp',stage:2,
  players:[{ch:'norma',dev:'kb1'}],bots:['yesi','multa','pana','james']});
  CV2.jump(CV2.S.S_Race)`);
await until("CV2.G.state === 'run'");
await ev('CV2.G.humans[0].adr = 100');
await key('KeyG');
await step(30);
assert.ok(await ev('CV2.G.humans[0].ext > 0 && CV2.G.humans[0].stat.extasis === 1'),
  'Falló Éxtasis al volver al teclado');
assert.ok(await ev('CV2.G.ladies.some(l => l.tmp)'), 'Doña Norma no convocó la estampida');
await frame('t3');

// La decodificación de audio ocurre en tiempo real, incluso con el juego en modo manual.
const missing = () => ev('Object.keys(ASSETS.snd).filter(k => !CV2.SND.buf[k])');
const deadline = Date.now() + 15000;
while (Date.now() < deadline && (await missing()).length) await sl(75);
assert.deepEqual(await missing(), [], 'Recursos que el navegador no pudo decodificar');
assert.ok(await ev("CV2.SND.ready && CV2.SND.ac.state === 'running'"), 'Audio sin inicializar');
const audio = await ev(`(() => {
  const invalid = [];
  for (const [key,buffer] of Object.entries(CV2.SND.buf)) {
    const samples = buffer.getChannelData(0);
    if (!Number.isFinite(buffer.duration) || buffer.duration <= 0 ||
        !samples.some(value => Math.abs(value) > .001)) invalid.push(key);
  }
  return {invalid, keys:Object.keys(CV2.SND.buf)};
})()`);
assert.deepEqual(audio.invalid, [], 'Audio vacío o sin señal');
const riders = ['pana','rappi','james','norma','yesi','multa'];
const voices = riders.flatMap(ch => ['v_'+ch+'1','v_'+ch+'4']);
for (const key of ['s_extasis','v_extasis','v_nuevo','v_elegi',...voices]) {
  assert.ok(audio.keys.includes(key), 'Falta el audio ' + key);
}
console.log('Audios decodificados y con señal', audio.keys.length);

await ev('CV2.jump(CV2.S.S_Demo)');
await step(240);
assert.ok(await ev(`CV2.SCR === CV2.S.S_Demo && CV2.G.demo && CV2.G.rs.length === 6 &&
  CV2.G.rs.every(r => Number.isFinite(r.z) && r.z > 46)`), 'La demo no avanzó');
await frame('t4');
await fin();
