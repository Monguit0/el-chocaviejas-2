// Estas pruebas sólo pasan si el proceso hijo distingue un error del navegador de un éxito.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const play = new URL('../tools/play.mjs', import.meta.url).href;
function run(t, code) {
  const shots = mkdtempSync(join(tmpdir(), 'cv2-qa-'));
  t.after(() => rmSync(shots, {recursive:true, force:true}));
  const script = `import { ev, wait, fin } from "${play}"; ${code}; await fin();`;
  const child = spawnSync(process.execPath, ['--input-type=module', '-e', script], {
    encoding: 'utf8', timeout: 45000, env: {...process.env, CV2_SHOTS: shots}
  });
  assert.ifError(child.error);
  assert.equal(child.signal, null);
  return child;
}

test('Arranque sin errores', t => {
  const child = run(t, "await wait('S_Coin')");
  assert.equal(child.status, 0, child.stderr);
});
for (const [name, code, reason] of [
  ['Consola', "await ev(() => console.error('FALLO_CONTROLADO_QA'))", /FALLO_CONTROLADO_QA/],
  ['Excepción de página', `await ev(() => new Promise(resolve => {
    setTimeout(() => { throw Error('FALLO_EN_LA_PAGINA'); }, 0);
    setTimeout(resolve, 50);
  }))`, /FALLO_EN_LA_PAGINA/],
  ['Evaluación', "await ev(() => { throw Error('FALLO_AL_EVALUAR'); })", /FALLO_AL_EVALUAR/],
  ['Pantalla fuera de plazo', "await wait('S_Inexistente', 50)", /No llegó a S_Inexistente/]
]) {
  test(name + ' debe devolver 1', t => {
    const child = run(t, code);
    assert.equal(child.status, 1, child.stderr);
    assert.match(child.stderr, reason);
  });
}
