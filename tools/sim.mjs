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
      let next = ${every}, forced = 0;
      for (let n = 0; !r.done && n < 20000; ++n) {
        // Un Éxtasis o un casco pueden cubrir todos los instantes programados.
        // Dejamos pendiente el golpe hasta poder comprobar una caída real.
        if (next && g.time >= next && r.st !== 'crash' && !(r.ext > 0 || r.inv > 0)) {
          const before = r.stat.choques, helmet = r.casco;
          CV2.crash(r, 'x');
          if (helmet) {
            if (r.casco || !(r.inv > 0) || r.stat.choques !== before) throw new Error('Falló la protección del casco');
          } else {
            if (r.st !== 'crash' || r.stat.choques !== before + 1) throw new Error('No se registró la caída programada');
            forced++;
            next = g.time + ${every};
          }
        }
        if (${limitTurbo}) r.adr = Math.min(r.adr, 20);
        CV2.step();
        if (n % 30 === 0 && g.rs.some(p =>
          ![p.x, p.y, p.z, p.v, p.hp, p.adr, p.score].every(Number.isFinite))) {
          throw new Error('Estado no finito en el paso ' + n);
        }
      }
      return {ch: r.ch, n: g.rs.length, place: r.finPlace, time: r.done, score: r.score,
        forced, crashes: r.stat.choques, jumps: r.stat.saltos, rebounds: r.stat.reb, tricks: r.stat.trucos};
    })()`);
    const label = `Pista ${stage+1} · ${ch} · choques cada ${every}s · limitar turbo ${limitTurbo}`;
    assert.equal(result.ch, ch, label);
    assert.equal(result.n, racers.length, label);
    assert.ok(Number.isFinite(result.time) && result.time > 0, label + ' no llegó a la meta');
    assert.ok(Number.isInteger(result.place) && result.place >= 1 && result.place <= result.n, label + ' puesto inválido');
    assert.ok(Number.isFinite(result.score) && result.score >= 0, label + ' puntaje inválido');
    if (every) {
      assert.ok(result.forced > 0, label + ' no se ejecutó ningún choque programado');
      assert.ok(result.crashes >= result.forced, label + ' faltan choques en las estadísticas');
    }
    console.log(label, JSON.stringify(result));
  }
}

// Las quince carreras anteriores usan bots y tráfico normal. Para comprobar
// cada maniobra usamos las teclas del jugador y condiciones de inicio conocidas.
// Así variar CV2_SEED no depende de que un bot elija hacer el truco de la foto.
async function maneuver(ch, stage, taxiDistance = 0) {
  await ev(`(() => {
    const c = CV2;
    Object.assign(c.RUN, {players: [{ch: '${ch}', dev: 'kb1'}], bots: [], mode: 'camp', stage: ${stage}});
    c.jump(c.S.S_Race);
    const g = c.G;
    Object.assign(g, {state: 'run', time: 18, ladies: [], throwers: []});
    Object.assign(g.tr, {rows: [], objs: []});
    Object.assign(g.humans[0], {x: 0, z: 100, v: 62});
    if (${taxiDistance}) g.tr.rows.push({s: 'taxi', x: 0, z0: 100 + ${taxiDistance}, sw: 0, big: false});
  })()`);
  await step(); // soltar las teclas del caso anterior
}
const rider = expression => `((r) => ${expression})(CV2.G.humans[0])`;
await maneuver('pana', 0);
await ev('CV2.KEY.Space = 1');
await until(rider('r.y > 1.6 && r.vy < 2 && r.jmp'), 40, 'salto de Pana');
await frame('a1');
await ev('CV2.KEY.Space = 0');

// El taxi se acerca a 15 m/s. A 59 m se alcanza durante la bajada del salto.
await maneuver('rappi', 1, 59);
await ev('CV2.KEY.Space = 1');
await until(rider('r.stat.reb >= 1'), 65, 'rebote de Yonaiker sobre el taxi');
assert.ok(await ev(rider('r.vy > 0 && !r.stat.slams && !CV2.G.cars[0].dead')), 'Rebote sin destruir el auto');
await ev('CV2.KEY.Space = 0');
await step(3);
await frame('a2');

await maneuver('yesi', 3);
await ev(`(() => {
  const c = CV2, r = c.G.humans[0];
  for (let i = 0; i < 115 && r.wT <= 1.6; ++i) {
    c.KEY.KeyW = r.pitch < .5;
    c.step();
  }
  c.KEY.KeyW = 0;
})()`);
assert.ok(await ev(rider('r.wT > 1.6 && r.pitch > .12')), 'Willy de Yesi');
await frame('a3');

await maneuver('james', 2);
await ev('CV2.KEY.Space = 1');
await until(rider('r.y > 1'), 20, 'salto de James');
await ev('CV2.KEYQ.KeyF = 1');
await until(rider('r.trick > 0 && r.trick < .7 && r.y > 0'), 30, 'truco de James en el aire');
await frame('a4');
await ev('CV2.KEY.Space = 0');
await until(rider('r.stat.trucos === 1 && !r.y && !r.stat.choques'), 60, 'aterrizaje del truco');

await race('multa', 0);
await until(`CV2.G.tr.sets.some(q => {
  const g = CV2.G, z = (q.z0 - 15 * g.t + g.tr.L) % g.tr.L;
  return q.k === 'wall' && z > g.humans[0].z && z - g.humans[0].z < 60;
})`, 9000, 'pared de autos');
await frame('a5');

// El aplastón en el asfalto genera una onda. Sobre un auto lo destruye y
// rebota. Separar los aterrizajes para que el tráfico no elija la aserción.
for (const onCar of [false, true]) {
  await maneuver('pana', 4, onCar ? 23 : 0);
  await ev('CV2.KEY.Space = 1');
  await until('CV2.G.humans[0].y > 2', 30, 'salto previo al aplastón');
  await ev('CV2.KEY.Space = 0; CV2.KEYQ.KeyS = 1');
  if (onCar) {
    await until('CV2.G.cars[0].dead > CV2.G.t', 30, 'aplastón sobre el taxi');
    assert.ok(await ev('((r) => r.vy > 0 && r.stat.reb === 1 && !r.slam && !r.stat.slams)(CV2.G.humans[0])'),
      'El taxi debe quedar destruido y el piloto debe rebotar');
  } else {
    await until('CV2.G.humans[0].stat.slams === 1', 30, 'aplastón en el asfalto');
    assert.ok(await ev('((r) => r.y === 0 && r.wave > 0 && !r.slam && !r.stat.reb)(CV2.G.humans[0])'),
      'El impacto en el asfalto debe generar una onda sin rebote');
  }
  await frame(onCar ? 'a6-taxi' : 'a6');
}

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
