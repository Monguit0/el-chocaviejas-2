import { test } from 'node:test';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execute = promisify(execFile);
const game = new URL('../dist/index.html', import.meta.url).href;
const root = fileURLToPath(new URL('../', import.meta.url));

const scenarios = [
  ['Teclado, campeonato y versus', 'e2e'],
  ['Cambio de dispositivo, audio y demo', 'e2e2'],
  ['Entrenamiento, progreso, revancha e infinito', 'e2e3'],
  ['Trece trucos, ayuda, final y colores', 'e2e4'],
  ['Aterrizajes de precisión y pantalla dividida', 'trucos'],
  ['Combos y premios de ¿Una más?', 'combos'],
  ['Choques de Barrio, audio y rebotes', 'choques'],
  ['A Todo Gas, turbo y movimiento reducido', 'velocidad'],
  ['Controles táctiles y rotación', 'touch'],
  ['Quince carreras en cinco pistas', 'sim'],
  ['Fotomultas individuales y en pantalla dividida', 'foto'],
  ['Controles aleatorios en cuatro modos', 'monkey', '8', '600'],
  ['Rendimiento y avance de cuadros', 'perf', '1', '--quick']
];

for (const [title, script, ...params] of scenarios) {
  test(title, async t => {
    try {
      const {stdout} = await execute(process.execPath, ['tools/' + script + '.mjs', game, ...params], {
        cwd: root, timeout: 180000, killSignal: 'SIGKILL'
      });
      t.diagnostic(stdout.trim() || script + ' OK');
    } catch (err) {
      if (err.stdout) t.diagnostic(err.stdout);
      throw err;
    }
  });
}
