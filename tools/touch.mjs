import assert from 'node:assert/strict';
import { S, ev, step, until, shot, fin } from './play.mjs';

await ev('CV2.man(true)');
await S('Emulation.setTouchEmulationEnabled', {enabled: true, maxTouchPoints: 5});
// Chrome agrupa los movimientos táctiles y los cambios de tamaño hasta el próximo fotograma.
const renderTurn = () => ev("new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))))");
// Tras rotar, Chromium puede tardar un cuadro en presentar el lienzo WebGL.
// Mantener el dibujo activo durante la captura sin avanzar la simulación.
async function frame(id) {
  await ev(() => {
    CV2.draw();
    function present() {
      CV2.POSTD();
      window.touchFrame = requestAnimationFrame(present);
    }
    window.touchFrame = requestAnimationFrame(present);
  });
  try {
    await renderTurn();
    await shot(id);
  } finally {
    await ev(() => cancelAnimationFrame(window.touchFrame));
  }
}
async function resize(width, height) {
  await S('Emulation.setDeviceMetricsOverride', {width, height, deviceScaleFactor: 2, mobile: true});
  await renderTurn();
  assert.deepEqual(await ev('[innerWidth,innerHeight]'), [width, height]);
  assert.ok(await ev(`(() => {
    const r = document.getElementById('game').getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.left >= 0 && r.top >= 0 &&
      r.right <= innerWidth && r.bottom <= innerHeight && Math.abs(r.width - r.height * 16/9) < 2;
  })()`), 'El juego no cabe en la pantalla');
}
const points = new Map();
const send = type => S('Input.dispatchTouchEvent', {type, touchPoints: [...points.values()]});
async function down(id, x, y) {
  points.set(id, {id,x,y});
  await send('touchStart');
}
async function move(id, x, y) {
  points.set(id, {id,x,y});
  await send('touchMove');
  await renderTurn();
}
async function up(id) {
  points.delete(id);
  await send('touchEnd');
}
async function tap(x, y) {
  await down(9, x, y);
  await up(9);
  await step(2);
}
async function canvas(x, y) {
  const [left, top, width, height] = await ev(`(() => {
    const r = document.getElementById('game').getBoundingClientRect();
    return [r.left,r.top,r.width,r.height];
  })()`);
  await tap(left + x*width/640, top + y*height/360);
}
async function center(selector) {
  const [x, y, w, h] = await ev(`(() => {
    const r = document.querySelector('${selector}').getBoundingClientRect();
    return [r.left+r.width/2,r.top+r.height/2,r.width,r.height];
  })()`);
  assert.ok(w > 0 && h > 0, 'Control oculto ' + selector);
  return [x, y];
}
async function screen(name, settle = 24) {
  await until(`CV2.SCR === CV2.S.${name}`);
  await step(settle);
}
const rider = expression => ev(`(r => ${expression})(CV2.G.humans[0])`);

await resize(844, 390);
await canvas(320, 180);
await screen('S_Boot', 48);
await canvas(320, 180);
await screen('S_Title', 65);
await canvas(320, 180);
await screen('S_Menu');
await frame('p1');

await canvas(120, 292);
await screen('S_Opt');
const volume = await ev('CV2.OPT.music');
await canvas(volume === 10 ? 160 : 500, 70);
assert.equal(await ev('CV2.OPT.music'), volume === 10 ? 9 : volume+1, 'Cambiar volumen con el dedo');
await tap(...await center('#bk'));
await screen('S_Menu');
await canvas(120, 145);
await screen('S_Select');
await canvas(266, 250);
assert.equal(await ev('CV2.S.S_Select.pl[0].i'), 2, 'Elegir a James');
await step(16);
await frame('p2');
await canvas(266, 250);
await screen('S_VsOpt');
await frame('p3');
await canvas(560, 90);
assert.equal(await ev('CV2.S.S_VsOpt.o.tr'), 1, 'Cambiar pista');
await canvas(320, 255);
await screen('S_Card', 60);
await canvas(320, 100);
await screen('S_Race');
await until("CV2.G.state === 'run'");
assert.deepEqual(await ev('[CV2.G.mode,CV2.RUN.stage,CV2.G.humans[0].ch]'), ['vs',1,'james']);
await until('CV2.G.humans[0].v > 18', 100);

const [x, y] = await center('#zone');
const startX = await rider('r.x');
await down(1,x,y);
await move(1,x+48,y);
await step(10);
assert.ok(await rider('r.in.x > .4') && await rider('r.x') > startX, 'Deslizar a la derecha');
await move(1,x,y-55);
await step(18);
assert.ok(await rider('r.in.up && r.pitch > .3'), 'Willy');
await frame('p4');

// Sin levantar el primer dedo, saltar y deslizar el segundo de salto a golpe.
await down(2,...await center('#pads [data-k=j]'));
await step(14);
assert.ok(await rider('r.in.j && r.in.up && r.y > 1 && r.jsup'), 'Súper salto multitáctil');
await move(1,x,y);
await move(2,...await center('#pads [data-k=a]'));
await step(6);
assert.ok(await rider("!r.in.j && r.trick > 0 && r.trK === 'flip'"), 'Deslizar a golpe en el aire');
await frame('p5');
await up(2);
await up(1);
await step(2);
assert.ok(await rider('!r.in.j && !r.in.up && r.in.x === 0'), 'Soltar ambos dedos');
await until('CV2.G.humans[0].stat.trucos > 0', 60);
assert.ok(await rider('r.adr >= 25 && r.adr < 100 && r.turbo <= 0'), 'Precondición del turbo');
await down(3,...await center('#pads [data-k=b]'));
await step(3);
assert.ok(await rider('r.in.b && r.turbo > 0'), 'Turbo táctil');
await up(3);
await step(2);
assert.ok(await rider('!r.in.b'), 'Soltar turbo');

await tap(...await center('#bs'));
assert.equal(await ev('CV2.S.S_Race.pause'), 1, 'Pausa táctil');
const paused = await ev('CV2.G.time');
await step(25);
assert.equal(await ev('CV2.G.time'), paused);
await frame('p6');
await canvas(320, 184);
await step(10);
assert.ok(await ev('!CV2.S.S_Race.pause') && await ev('CV2.G.time') > paused, 'Seguir carrera');
await resize(390, 844);
const [px, py] = await center('#zone');
await down(1,px,py);
await move(1,px-48,py);
await step(5);
assert.ok(await rider('r.in.x < -.4'), 'Dirección en vertical');
await frame('p7');
await up(1);
await resize(1024, 768);
await step(2);
assert.equal(await rider('r.in.x'), 0, 'Dirección neutra tras girar la pantalla');
await center('#pads [data-k=j]');
await frame('p8');

// Aislar la prueba de precisión del tráfico aleatorio. Caer sobre el techo
// de un auto prolongaría el vuelo de la carrera anterior por otro rebote.
await ev(() => {
  const c = CV2;
  Object.assign(c.RUN,{mode:'camp',stage:0,players:[{ch:'james',dev:'touch'}],bots:[]});
  c.jump(c.S.S_Race);
  const g = c.G;
  Object.assign(g,{state:'run',time:20,t:0,ladies:[],throwers:[]});
  Object.assign(g.tr,{rows:[],sets:[],objs:[],gates:[]});
  Object.assign(g.humans[0],{x:0,z:100,v:55});
});
await step(2);
async function perfectTouch(n) {
  await down(2,...await center('#pads [data-k=j]'));
  await step(8);
  await down(3,...await center('#pads [data-k=a]'));
  await step(2);
  await up(3);
  await step(16);
  await up(2);
  if (n > 3) assert.equal(await rider('r.wager?.phase'), 'risk', 'El truco táctil arriesga el premio');
  await until('CV2.G.humans[0].stat.trucos === ' + n,30);
  await until('CV2.G.humans[0].vy < 0 && landingSteps(CV2.G.humans[0]) <= 7', 40);
  await down(4,...await center('#pads [data-k=j]'));
  await step(2);
  await up(4);
  await until('CV2.G.humans[0].y === 0', 12);
  await step(7);
  assert.ok(await rider('r.stat.perfects === ' + n + ' && r.y === 0 && !r.jb'), 'Aterrizaje perfecto táctil sin salto extra');
}
await perfectTouch(1);
await frame('p_perfecto');
await resize(844,390);
await perfectTouch(2);
await perfectTouch(3);
assert.deepEqual(await rider('[r.combo,r.wager?.phase,r.wager?.amount]'), [6,'decision',1500]);
await step(24);
await frame('p_una_mas');
await perfectTouch(4);
assert.deepEqual(await rider('[r.wager?.phase,r.wager?.amount]'), ['decision',3000]);
await perfectTouch(5);
assert.deepEqual(await rider('[r.wager?.phase,r.wager?.amount]'), ['pay',6000]);
await step(21);
await frame('p_premio');
console.log('Táctil OK en celular y tablet. Versus, willy, súper salto, truco, turbo, pausa, aterrizaje perfecto y ¿Una más? hasta 6.000.');
await fin();
