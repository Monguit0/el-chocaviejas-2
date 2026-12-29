import assert from 'node:assert/strict';
import { S, ev, sl, fin } from './play.mjs';

const throttle = Number(process.argv[3] ?? 4);
const quick = process.argv[4] === '--quick';
const budget = Number(process.env.CV2_P95_MS ?? Infinity);
assert.ok(Number.isFinite(throttle) && throttle >= 1);
assert.ok(budget > 0, 'CV2_P95_MS debe ser positivo');
console.log('CPU x' + throttle, await ev(`(() => {
  const gl = document.getElementById('game').getContext('webgl');
  const info = gl?.getExtension('WEBGL_debug_renderer_info');
  return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'GPU no identificada';
})()`));

async function run(name, chars, stage, ms = 22000) {
  const players = chars.map((ch, i) => ({ch, dev: ['kb1','kb2','pad0','pad1'][i]}));
  const bots = ['pana','rappi','james','norma','yesi','multa'].filter(ch => !chars.includes(ch));
  const setup = {mode: chars.length === 1 ? 'camp' : 'vs', stage, players, bots};
  await ev(`Object.assign(CV2.RUN, ${JSON.stringify(setup)}); CV2.jump(CV2.S.S_Race);
    CV2.G.auto = true; CV2.G.state = 'run';`);
  await S('Emulation.setCPUThrottlingRate', {rate: throttle});
  try {
    await sl(300);
    await ev('CV2.PERF.log = []');
    await sl(quick ? 1800 : ms);
    const {samples, moved} = await ev(`({
      samples: CV2.PERF.log.slice(3),
      moved: CV2.G.time > 0 && CV2.G.humans.every(r => Number.isFinite(r.z) && Number.isFinite(r.v) && (r.v > 0 || r.st === "crash"))
    })`);
    assert.ok(moved && samples.length >= 3, name + ': sin avance o sin cuadros suficientes');
    assert.ok(samples.flat().every(Number.isFinite), name + ': tiempo de cuadro inválido');
    const work = samples.map(([,step,draw]) => step + draw).sort((a,b) => a-b);
    const q = p => work[Math.ceil(work.length * p) - 1];
    console.log(name, JSON.stringify({n: samples.length, p50: q(.5), p95: q(.95), p99: q(.99),
      max: work.at(-1), over16: work.filter(t => t > 16).length, drop: samples.filter(([dt]) => dt > 25).length}));
    assert.ok(q(.95) <= budget, name + ': p95 ' + q(.95) + ' ms supera ' + budget + ' ms');
  } finally {
    await S('Emulation.setCPUThrottlingRate', {rate: 1});
    await ev('CV2.PERF.log = null');
  }
}
await run('1P barrio', ['pana'], 0);
await run('1P neón', ['norma'], 3);
await run('1P final', ['yesi'], 4);
await run('2P', ['pana','james'], 3, 12000);
await run('4P', ['pana','rappi','james','norma'], 4, 14000);
if (process.argv[4] && !quick) {
  await ev("Object.assign(CV2.RUN, {mode:'camp', stage:3, players:[{ch:'pana',dev:'kb1'}], bots:['rappi','james','norma','yesi','multa']}); CV2.jump(CV2.S.S_Race); CV2.G.auto=true");
  await sl(5000);
  await S('Profiler.enable');
  await S('Profiler.start');
  await sl(9000);
  const {profile} = await S('Profiler.stop');
  const nodes = new Map(profile.nodes.map(n => [n.id, n.callFrame]));
  const totals = new Map();
  profile.samples.forEach((id,i) => {
    const {functionName, lineNumber} = nodes.get(id), k = functionName + ':' + lineNumber;
    totals.set(k, (totals.get(k) || 0) + profile.timeDeltas[i]);
  });
  const total = profile.timeDeltas.reduce((sum,t) => sum+t, 0);
  assert.ok(total > 0 && totals.size, 'No hubo muestras de CPU');
  for (const [key, t] of [...totals].sort((a,b) => b[1]-a[1]).slice(0,22)) console.log((t/total*100).toFixed(1)+'%', key);
}
await fin();
