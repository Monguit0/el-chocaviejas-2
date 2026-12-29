// Entradas aleatorias reproducibles. La ejecución corta mantiene los cuatro modos.
import assert from 'node:assert/strict';
import { ev, frame, fin } from './play.mjs';

const runs = Number(process.argv[3] ?? 8);
const ticks = Number(process.argv[4] ?? 26000);
assert.ok(Number.isSafeInteger(runs) && runs > 0 && Number.isSafeInteger(ticks) && ticks > 0);
await ev('CV2.man(true)');
for (let k = 0; k < runs; ++k) {
  const seen = await ev(`(() => {
    const keys = ['KeyA','KeyD','KeyW','KeyS','KeyF','KeyG','KeyH','Space','ArrowLeft',
      'ArrowRight','ArrowUp','ArrowDown','KeyJ','KeyK','KeyL','Semicolon','Enter','Escape'];
    const menus = ['S_Title','S_Menu','S_Select','S_VsOpt','S_Opt','S_How','S_Rank'];
    const run = CV2.RUN, seen = {};
    const round = Math.floor(${k} / 2);
    if (${k} % 2 === 0) {
      const all = ['pana','rappi','james','norma','yesi','multa'].sort(() => Math.random() - .5);
      run.mode = ['camp','inf','vs','tut'][round % 4];
      const n = run.mode === 'tut' ? 1 : run.mode === 'vs' ? 4 : round % 4 + 1;
      run.players = all.slice(0,n).map((ch,i) => ({ch, dev: ['kb1','kb2','pad0','pad1'][i], col: i%4}));
      run.stage = Math.floor(Math.random()*5);
      run.bots = all.slice(n);
      CV2.jump(CV2.S.S_Race);
    } else {
      CV2.jump(CV2.S[menus[Math.floor(Math.random()*menus.length)]]);
    }
    for (let i = 0; i < ${ticks}; ++i) {
      if (i % 3 === 0) {
        const key = keys[Math.floor(Math.random()*keys.length)];
        if (!(key === 'Escape' && Math.random() < .9) && !(key === 'Enter' && Math.random() < .8)) {
          if (Math.random() < .5) CV2.KEYQ[key] = 1;
          else CV2.KEY[key] = Math.random() < .5 ? 1 : 0;
        }
      }
      if (i === 4000 && ${k} % 4 === 2 && CV2.G?.humans[0]) CV2.G.humans[0].z = CV2.G.tr.len - 30;
      CV2.step();
      if (i % 9 === 0) CV2.draw();
      const screen = Object.keys(CV2.S).find(s => CV2.S[s] === CV2.SCR);
      if (!screen) throw new Error('Pantalla desconocida en el paso ' + i);
      seen[screen] = (seen[screen] || 0) + 1;
      const g = CV2.G;
      if (!g) continue;
      if (i % 30 === 0) for (const r of g.rs) {
        for (const key of ['x','y','z','v','score','adr','hp','pitch']) {
          if (!Number.isFinite(r[key])) throw new Error(screen + ' ' + r.ch + '.' + key + ' no finito en el paso ' + i);
        }
      }
      if (g.parts.length > 430 || g.ladies.length > 700 || g.shots.length > 120) {
        throw new Error('Demasiadas entidades en ' + screen + ': ' + [g.parts.length,g.ladies.length,g.shots.length]);
      }
    }
    for (const key in CV2.KEY) CV2.KEY[key] = 0;
    return seen;
  })()`);
  assert.equal(Object.values(seen).reduce((sum, count) => sum + count, 0), ticks);
  console.log('Secuencia', k, seen);
}
await frame('monkey');
await fin();
