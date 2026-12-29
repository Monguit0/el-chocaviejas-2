// Herramientas para probar el HTML real desde Chromium. Un navegador aislado por guion.
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { basename, join } from 'node:path';

const url = process.argv[2] || new URL('../dist/index.html', import.meta.url).href;
const name = basename(process.argv[1] || 'prueba', '.mjs');
const shots = process.env.CV2_SHOTS || 'shots';
const seed = Number(process.env.CV2_SEED ?? 20261229);
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ['--autoplay-policy=no-user-gesture-required', '--enable-unsafe-swiftshader']
});
export const errs = [];
let page, cdp, closing;

function record(message) {
  if (errs.length < 20) errs.push(String(message));
}

export function fin(error) {
  if (error) {
    process.exitCode = 1;
    console.error(error);
  }
  return closing ??= (async () => {
    try {
      if (errs.length || error) {
        process.exitCode = 1;
        if (page && !page.isClosed()) await shot(name + '-fallo').catch(e => console.error(e.message));
      }
    } finally {
      await browser.close();
      if (errs.length) {
        process.exitCode = 1;
        console.error('Errores del navegador:', errs);
      }
    }
  })();
}

// También se cierra Chrome si falla una aserción, la navegación o una operación CDP.
process.once('uncaughtException', error => {
  process.exitCode = 1;
  fin(error).catch(e => console.error(e));
});

await mkdir(shots, {recursive: true});
page = await browser.newPage({viewport: {width: 1280, height: 720}});
page.on('pageerror', err => record(err.stack || err.message));
page.on('console', msg => { if (msg.type() === 'error') record(msg.text()); });
page.on('crash', () => record('Se cerró la página inesperadamente'));
await page.addInitScript(s => {
  Math.random = () => ((s = (Math.imul(1664525, s) + 1013904223) >>> 0) / 4294967296);
}, seed);
cdp = await page.context().newCDPSession(page);
const response = await page.goto(url, {waitUntil: 'load', timeout: 30000});
if (response && !response.ok()) throw new Error('Carga fallida: HTTP ' + response.status());
await page.waitForFunction(() => !!window.CV2?.SCR, null, {timeout: 20000});

export const sl = ms => new Promise(resolve => setTimeout(resolve, ms));
export const S = (method, params = {}) => cdp.send(method, params);
export const ev = expression => page.evaluate(expression);
export const scr = () => ev('Object.keys(CV2.S).find(k => CV2.S[k] === CV2.SCR)');
export async function wait(screen, ms = 15000) {
  const end = Date.now() + ms;
  let current;
  do {
    current = await scr();
    if (current === screen) return true;
    await sl(50);
  } while (Date.now() < end);
  throw new Error(`No llegó a ${screen} en ${ms} ms. Pantalla actual: ${current}`);
}
const key = code => ({Space: ' ', Semicolon: ';'}[code] || (code.startsWith('Key') ? code[3].toLowerCase() : code));
export const kd = code => page.keyboard.down(key(code));
export const ku = code => page.keyboard.up(key(code));
export async function tap(code, ms = 60) {
  await kd(code);
  try { await sl(ms); } finally { await ku(code); }
}
export const shot = id => page.screenshot({path: join(shots, id + '.jpg'), quality: 82, timeout: 5000});
export const step = (n = 1) => page.evaluate(count => {
  for (let i = 0; i < count; ++i) CV2.step();
}, n);
export const until = (expression, max = 600, label = expression) => ev(`(() => {
  for (let i = 0; i <= ${max}; ++i) {
    if (${expression}) return i;
    if (i < ${max}) CV2.step();
  }
  throw new Error(${JSON.stringify('Se agotaron ' + max + ' pasos esperando ' + label)});
})()`);
export async function frame(id) {
  await ev('CV2.draw()');
  await shot(id);
}
