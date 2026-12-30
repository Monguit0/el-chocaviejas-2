// ¿Una más? Prueba el HTML distribuido en una pista sin tránsito.
// Los saltos, los trucos y los aterrizajes usan las teclas y la física del juego.
import { ev, fin } from './play.mjs';

await ev(() => CV2.man(true));
await ev(() => {
  const c = CV2, K = c.KEY;
  function check(ok, message) {
    if (!ok) throw Error(message);
  }
  function step(n = 1) {
    for (let i = 0; i < n; i++) c.step();
  }
  function race(players = 1) {
    Object.assign(c.RUN, {mode:players > 1 ? 'vs' : 'camp', stage:0, bots:[],
      players:['rappi','pana','norma','yesi'].slice(0,players).map((ch,i) =>
        ({ch, dev:['kb1','kb2','pad0','pad1'][i]}))});
    c.jump(c.S.S_Race);
    const g = c.G;
    Object.assign(g, {state:'run', t:3, time:20, ladies:[], throwers:[]});
    Object.assign(g.tr, {rows:[], sets:[], objs:[], gates:[]});
    g.humans.forEach((r,i) => Object.assign(r, {x:0, z:100+i*40, v:55, adr:0, inv:0, score:5600}));
    step();
    return g.humans[0];
  }
  function expect(r, phase, amount, score) {
    const a = r.wager;
    check(a?.phase === phase && a.amount === amount && r.score === score,
      'J' + (r.human+1) + ': se esperaba ' + [phase,amount,score] + ', llegó ' + [a?.phase,a?.amount,r.score]);
    c.SCR.draw();
  }
  function offer() {
    const r = race();
    combo(r,5);
    step();
    check(!r.wager, 'Apareció antes del combo 6');
    combo(r);
    step();
    expect(r,'decision',1500,5600);
    return r;
  }
  function jump(r, style, {split=false, extasis=false, finish=false} = {}) {
    step(6);
    for (let k=0; k<110; k++) {
      K.Space = +(k<32 || (style==='perfect' && r.vy<0 && landingSteps(r)===6));
      K.KeyF = +(style!=='jump' && k===(style==='late' ? 45 : 6));
      K.KeyJ = +(split && k<32);
      K.KeyK = +(split && k===6);
      K.KeyG = +(extasis && k===24);
      if (finish && r.vy<0 && landingSteps(r)===1) c.G.tr.gates.push({kind:'finish', z:r.z+.1});
      step();
      if (extasis && k===25) check(r.ext>0 && r.wager?.phase==='risk', 'Éxtasis canceló el riesgo en pleno vuelo');
      if (k===8 && style!=='jump' && style!=='late' && r.combo>=6) {
        check(r.wager?.phase==='risk', 'El truco no comprometió el premio');
        c.SCR.draw();
      }
      if (!r.y) {
        check(k>40, 'No completó el salto');
        return;
      }
    }
    throw Error('No aterrizó');
  }

  // Al llegar al umbral en el aire, ese mismo perfecto no debe duplicar el premio.
  let r = race();
  for (let i=0; i<3; i++) jump(r,'perfect');
  check(r.combo===6 && r.stat.perfects===3, 'No encadenó tres mortales');
  expect(r,'decision',1500,12400);
  K.KeyP = 1; step(); K.KeyP = 0; step(200);
  check(c.SCR.pause, 'La partida no quedó pausada');
  K.KeyP = 1; step(); K.KeyP = 0; step(179);
  expect(r,'decision',1500,12400);
  step();
  expect(r,'pay',1500,13900);

  r = race();
  r.inv = 1;
  combo(r,6); step();
  check(!r.wager, 'Apareció una oferta con invulnerabilidad');
  r = race();
  r.adr = 100;
  c.startTurbo(r); step(40);
  combo(r,6); step(2);
  check(r.ext>0 && !r.inv && !r.wager, 'Apareció una oferta en pleno Éxtasis');

  r = offer();
  jump(r,'jump');
  expect(r,'decision',1500,5600);
  step(120);
  expect(r,'pay',1500,7100);
  combo(r); step(130); combo(r); step();
  check(!r.wager && r.score===7100, 'Repitió el premio en la misma racha');
  step(245);
  check(r.combo===0, 'No se venció la racha');
  combo(r,6); step();
  expect(r,'decision',1500,7100);

  r = offer();
  step(160);
  jump(r,'perfect'); // Se termina el reloj durante el truco.
  expect(r,'decision',3000,10100);
  step(180);
  expect(r,'pay',3000,13100);

  r = offer();
  jump(r,'perfect');
  jump(r,'perfect');
  expect(r,'pay',6000,21700); // 15.700 de base, sin multiplicar el premio por cuatro.
  step(190);
  check(!r.wager && r.score===21700, 'Cobro duplicado del premio mayor');

  r = offer();
  jump(r,'perfect');
  jump(r,'late');
  check(r.st==='crash' && r.stat.choques===1, 'El mortal tardío no causó el choque');
  expect(r,'loss',3000,10100);
  step(220);
  check(r.score===10100, 'Cobró después de la caída');

  r = offer();
  r.casco = 1;
  jump(r,'late');
  check(!r.casco && !r.stat.choques && r.inv>0, 'El casco debía absorber el choque');
  expect(r,'loss',1500,5600);

  r = offer();
  r.adr = 100;
  K.KeyG = 1; step(); K.KeyG = 0;
  check(r.ext>0, 'No activó Éxtasis');
  expect(r,'pay',1500,10100);
  for (const style of ['normal','perfect']) {
    r = offer();
    r.adr = 100;
    jump(r,style,{extasis:true});
    if (style==='perfect') expect(r,'pay',3000,16100);
    else expect(r,'loss',1500,11600);
  }

  r = offer();
  c.G.tr.gates.push({kind:'finish', z:r.z+.1});
  step();
  check(r.done, 'No llegó a la meta');
  expect(r,'pay',1500,37100);
  r = offer();
  jump(r,'perfect',{finish:true});
  check(r.done && r.stat.perfects===1, 'Faltó el perfecto al cruzar la meta');
  expect(r,'pay',3000,43100);

  for (const count of [2,4]) {
    r = race(count);
    const [,p2,p3,p4] = c.G.humans;
    combo(r,6); combo(p2,6);
    if (p3) combo(p3,6);
    step();
    jump(r,'perfect',{split:true});
    expect(r,'decision',3000,10100);
    check(p2.stat.trucos===1 && !p2.stat.choques, 'J2 debía caer bien sin tocar Salto');
    expect(p2,'loss',1500,8600);
    if (p3) expect(p3,'decision',1500,5600);
    if (p4) check(!p4.wager && p4.score===5600, 'Oferta de otro jugador en J4');
  }
});
console.log('¿Una más? Reloj y pausa, tres cobros, riesgo, caídas, Éxtasis, meta y 2/4 jugadores OK');
await fin();
