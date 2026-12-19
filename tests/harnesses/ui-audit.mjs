/**
 * Arnés de auditoría real de la UI del MVP 1.1 (pantallas 0–3) en Chrome headless.
 *
 * NO forma parte de `pnpm test` (requiere Chrome, un servidor local y axe-core).
 * Comprueba en Chrome real vía CDP:
 *   - axe-core (tags WCAG 2.0–2.2 A/AA/AAA + best-practice): 0 violaciones serious/critical;
 *   - teclado: sin tabindex positivos, todos los controles alcanzables por Tab, sin trampa
 *     de foco, foco visible (outline >= 2px) y flechas en radios;
 *   - reflow sin scroll horizontal a 320, 390, 720 y 1280 px y zoom de texto 200 %;
 *   - impresión (@media print): .no-print oculto y vista previa visible;
 *   - CSP: cero atributos style/scripts inline de la app y cero securitypolicyviolation;
 *   - portapapeles real (con centinela y clic de ratón real) y descarga real de .md;
 *   - consola limpia durante todo el recorrido.
 *
 * Requisitos:
 *   1. Servidor estático: `pnpm start` (http://127.0.0.1:3000) o URL propia en UI_AUDIT_URL.
 *   2. axe-core 4.x descargado aparte (el repo no tiene dependencias), p. ej.:
 *        Invoke-WebRequest -UseBasicParsing https://cdn.jsdelivr.net/npm/axe-core@4/axe.min.js -OutFile "$env:TEMP\axe.min.js"
 *   3. Chrome headless con depuración remota (perfil temporal aislado):
 *        chrome.exe --headless=new --disable-gpu --remote-debugging-port=9222 --user-data-dir="$env:TEMP\chrome-ui-audit" --no-first-run --no-default-browser-check about:blank
 *   4. Ejecutar: `pnpm audit:ui` (o `node tests/harnesses/ui-audit.mjs`).
 *
 * Variables de entorno opcionales:
 *   UI_AUDIT_URL       URL base del frontend (por defecto http://127.0.0.1:3000/)
 *   UI_AUDIT_CDP       endpoint CDP (por defecto http://127.0.0.1:9222)
 *   UI_AUDIT_AXE       ruta a axe.min.js (por defecto %TEMP%/axe.min.js)
 *   UI_AUDIT_DOWNLOADS carpeta para la descarga real (por defecto %TEMP%/ui-audit-downloads)
 *
 * Resultado de referencia (2026-12-19, Chrome headless nuevo, commit 0d962c7): 66/66 PASS.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const BASE_RAW = process.env.UI_AUDIT_URL || 'http://127.0.0.1:3000/';
const BASE = BASE_RAW.endsWith('/') ? BASE_RAW : `${BASE_RAW}/`;
const BASE_ORIGIN = new URL(BASE).origin;
const CDP = (process.env.UI_AUDIT_CDP || 'http://127.0.0.1:9222').replace(/\/$/, '');
const AXE_PATH = process.env.UI_AUDIT_AXE || path.join(os.tmpdir(), 'axe.min.js');
const DOWNLOAD_DIR = process.env.UI_AUDIT_DOWNLOADS || path.join(os.tmpdir(), 'ui-audit-downloads');

if (!fs.existsSync(AXE_PATH)) {
  console.error(`No se encuentra axe-core en ${AXE_PATH}. Descárgalo o define UI_AUDIT_AXE (ver cabecera del script).`);
  process.exit(2);
}
const AXE = fs.readFileSync(AXE_PATH, 'utf8');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let pass = 0;
let fail = 0;
const failures = [];
function check(cond, label, extra = '') {
  if (cond) {
    pass++;
    console.log(`PASS ${label}`);
  } else {
    fail++;
    failures.push(label + (extra ? ' :: ' + extra : ''));
    console.log(`FAIL ${label}${extra ? ' :: ' + extra : ''}`);
  }
}

fs.rmSync(DOWNLOAD_DIR, { recursive: true, force: true });
fs.mkdirSync(DOWNLOAD_DIR, { recursive: true });

const targets = await (await fetch(`${CDP}/json/list`)).json();
const page = targets.find((t) => t.type === 'page');
if (!page) {
  console.error(`No hay ninguna pestaña abierta en ${CDP}. Arranca Chrome headless (ver cabecera del script).`);
  process.exit(2);
}
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  ws.addEventListener('open', resolve, { once: true });
  ws.addEventListener('error', reject, { once: true });
});
let nextId = 1;
const pending = new Map();
const consoleErrors = [];
ws.addEventListener('message', (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) reject(new Error(JSON.stringify(msg.error)));
    else resolve(msg.result);
    return;
  }
  if (msg.method === 'Runtime.exceptionThrown') {
    consoleErrors.push('EXCEPTION: ' + (msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text));
  }
  if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') {
    consoleErrors.push('LOG: ' + msg.params.entry.text);
  }
  if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
    consoleErrors.push('CONSOLE: ' + msg.params.args.map((a) => a.value || a.description).join(' '));
  }
});
function send(method, params = {}) {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const res = await send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
    userGesture: true,
  });
  if (res.exceptionDetails) {
    throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text || 'eval error');
  }
  return res.result.value;
}
async function waitFor(expression, label, timeout = 6000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try {
      const v = await evaluate(expression);
      if (v) return v;
    } catch {}
    await sleep(60);
  }
  throw new Error(`Timeout waiting for ${label}`);
}
async function setInput(selector, value) {
  return evaluate(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return false;
    el.focus();
    el.value = ${JSON.stringify(value)};
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  })()`);
}
async function key(key, code, vk, modifiers = 0) {
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers });
  await sleep(25);
}

async function axeAudit(label) {
  const res = await evaluate(`(async () => {
    if (typeof axe === 'undefined') return { error: 'axe not loaded' };
    const r = await axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag2aaa','wcag21a','wcag21aa','wcag21aaa','wcag22aa','wcag22aaa','best-practice'] },
    });
    return {
      violations: r.violations.map((v) => ({
        id: v.id, impact: v.impact, help: v.help,
        nodes: v.nodes.map((n) => ({ target: n.target, html: (n.html || '').slice(0, 180), summary: (n.failureSummary || '').slice(0, 240) })),
      })),
      passes: r.passes.length,
      incomplete: r.incomplete.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.map((n) => ({ target: n.target, html: (n.html || '').slice(0, 160), summary: (n.failureSummary || '').replace(/\s+/g, ' ').slice(0, 260) })) })),
    };
  })()`);
  if (res.error) {
    check(false, `axe ${label}`, res.error);
    return;
  }
  const serious = res.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  const minor = res.violations.filter((v) => v.impact !== 'serious' && v.impact !== 'critical');
  check(serious.length === 0, `axe ${label}: sin violaciones serious/critical`, JSON.stringify(serious));
  if (minor.length) console.log(`INFO axe ${label}: ${minor.length} violaciones menores -> ${minor.map((v) => v.id).join(', ')}`);
  if (res.incomplete.length) console.log(`INFO axe ${label}: incomplete -> ${JSON.stringify(res.incomplete)}`);
  console.log(`INFO axe ${label}: ${res.passes} reglas OK, ${res.violations.length} violaciones, incomplete=${res.incomplete.map((v) => v.id).join(',') || 'none'}`);
}

async function keyboardAudit(label) {
  const info = await evaluate(`(() => {
    const root = document.querySelector('.s-brief');
    if (!root) return { error: 'no root' };
    const sel = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])';
    const all = [...root.querySelectorAll(sel)].filter((el) => {
      if (el.matches('input[type="radio"]:not(:checked)')) return false;
      if (el.closest('[hidden]')) return false;
      const cs = getComputedStyle(el);
      return cs.display !== 'none' && cs.visibility !== 'hidden';
    });
    const desc = (el) => ({
      tag: el.tagName.toLowerCase(),
      id: el.id || '',
      type: el.getAttribute('type') || '',
      name: el.getAttribute('name') || '',
      text: (el.textContent || '').trim().slice(0, 50),
    });
    all[0].focus();
    return { count: all.length, expected: all.map(desc), first: desc(all[0]), positiveTabindex: [...root.querySelectorAll('[tabindex]')].filter((el) => Number(el.getAttribute('tabindex')) > 0).length };
  })()`);
  if (info.error) {
    check(false, `teclado ${label}`, info.error);
    return;
  }
  check(info.positiveTabindex === 0, `teclado ${label}: sin tabindex positivos`);
  const seen = [info.first];
  let focusVisibleFailures = 0;
  let leftRoot = false;
  for (let i = 0; i < info.count + 6; i++) {
    await key('Tab', 'Tab', 9);
    const active = await evaluate(`(() => {
      const el = document.activeElement;
      if (!el) return null;
      const cs = getComputedStyle(el);
      const root = document.querySelector('.s-brief');
      return {
        tag: el.tagName.toLowerCase(), id: el.id || '', type: el.getAttribute('type') || '', name: el.getAttribute('name') || '',
        text: (el.textContent || '').trim().slice(0, 50),
        inRoot: root ? root.contains(el) : false,
        outline: cs.outlineStyle + ' ' + cs.outlineWidth,
        outlineOk: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2,
      };
    })()`);
    if (!active) break;
    if (!active.inRoot) {
      leftRoot = true;
      break;
    }
    seen.push(active);
    if (!active.outlineOk) focusVisibleFailures++;
  }
  const unique = (arr) => [...new Set(arr.map((e) => `${e.tag}#${e.id}|${e.type}|${e.name}|${e.text}`))];
  const expected = unique(info.expected);
  const got = unique(seen);
  const missing = expected.filter((e) => !got.includes(e));
  check(missing.length === 0, `teclado ${label}: todos los controles alcanzables (${expected.length})`, JSON.stringify(missing));
  check(leftRoot || seen.length >= info.count, `teclado ${label}: sin trampa de foco`);
  check(focusVisibleFailures === 0, `teclado ${label}: foco visible en todos los controles`, `${focusVisibleFailures} sin outline`);
}

async function reflowAudit(label) {
  const cases = [
    [320, 'móvil 320'],
    [390, 'móvil 390'],
    [720, 'tablet 720'],
    [1280, 'escritorio 1280'],
  ];
  for (const [width, name] of cases) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 720 });
    await sleep(80);
    const m = await evaluate(`({ sw: document.documentElement.scrollWidth, iw: window.innerWidth, cw: document.documentElement.clientWidth })`);
    check(m.sw <= Math.max(m.iw, m.cw) + 1, `reflow ${label} @ ${name}: sin scroll horizontal`, JSON.stringify(m));
  }
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
  await sleep(80);
  await evaluate(`document.documentElement.style.fontSize = '32px'`);
  await sleep(100);
  const zoom = await evaluate(`({ sw: document.documentElement.scrollWidth, iw: window.innerWidth })`);
  check(zoom.sw <= zoom.iw + 1, `zoom ${label} @ texto 200%: sin scroll horizontal`, JSON.stringify(zoom));
  // Limpieza del estilo inline que el propio arnés aplica en <html>.
  // Chrome headless puede dejar style="" residual; inlineCspAudit lo ignora
  // solo si es el <html> vacío del arnés (ver comprobación de arranque).
  await evaluate(`document.documentElement.removeAttribute('style')`);
  await sleep(80);
}

async function printAudit(label) {
  await send('Emulation.setEmulatedMedia', { media: 'print' });
  await sleep(100);
  const res = await evaluate(`(() => {
    const display = (sel) => { const el = document.querySelector(sel); return el ? getComputedStyle(el).display : 'missing'; };
    const pre = document.querySelector('#brief-prompt-preview');
    return {
      actionBar: display('.s-action-bar'),
      stepper: display('.s-brief-stepper-wrap'),
      aiLog: display('.s-ai-log'),
      checklist: display('.s-checklist'),
      s3Actions: display('.s-s3-actions'),
      mode: display('.s-mode-fieldset'),
      preview: pre ? getComputedStyle(pre).display : 'missing',
      previewText: pre ? pre.textContent.length : 0,
    };
  })()`);
  for (const [key, val] of Object.entries({ actionBar: res.actionBar, stepper: res.stepper, aiLog: res.aiLog, checklist: res.checklist, s3Actions: res.s3Actions, mode: res.mode })) {
    check(val === 'none', `print ${label}: ${key} oculto`, val);
  }
  check(res.preview !== 'none' && res.previewText > 0, `print ${label}: vista previa visible`, JSON.stringify(res));
  await send('Emulation.setEmulatedMedia', { media: 'screen' });
  await sleep(80);
}

async function inlineCspAudit(label) {
  const res = await evaluate(`(() => {
    const all = [...document.querySelectorAll('[style]')];
    const app = all.filter((e) => !(e === document.documentElement && (e.getAttribute('style') || '') === ''));
    return {
      styleAttrs: app.map((e) => e.tagName.toLowerCase() + '#' + e.id + '=' + JSON.stringify(e.getAttribute('style'))),
      ignoredHarnessStyles: all.length - app.length,
      inlineScripts: document.querySelectorAll('script:not([src])').length,
      csp: window.__csp || [],
    };
  })()`);
  check(res.styleAttrs.length === 0, `CSP ${label}: cero atributos style inline`, JSON.stringify(res.styleAttrs));
  if (res.ignoredHarnessStyles) console.log(`INFO CSP ${label}: ${res.ignoredHarnessStyles} atributo style vacío en <html> procedente de la emulación de zoom 200% del propio arnés (no de la app)`);
  check(res.inlineScripts === 0, `CSP ${label}: cero scripts inline`, String(res.inlineScripts));
  check(Array.isArray(res.csp) && res.csp.length === 0, `CSP ${label}: sin securitypolicyviolation`, JSON.stringify(res.csp));
}

// ---- Boot ----
await send('Page.enable');
await send('Runtime.enable');
await send('Log.enable');
await send('Page.bringToFront');
await send('Emulation.setFocusEmulationEnabled', { enabled: true });
await send('Page.addScriptToEvaluateOnNewDocument', { source: AXE });
await send('Page.navigate', { url: BASE });
await sleep(400);
await waitFor(`Boolean(document.querySelector('.s-brief'))`, 'initial wizard');
await evaluate(`localStorage.clear()`);
await send('Page.navigate', { url: BASE });
await sleep(500);
await waitFor(`Boolean(document.querySelector('#brief-form-0'))`, 'screen 0');
await evaluate(`window.__csp = []; document.addEventListener('securitypolicyviolation', (e) => window.__csp.push({ directive: e.violatedDirective, blocked: e.blockedURI }))`);
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });

const initialStyleAttrs = await evaluate(`[...document.querySelectorAll('[style]')].map((e) => e.tagName.toLowerCase() + '#' + e.id)`);
check(initialStyleAttrs.length === 0, 'CSP arranque: cero atributos style inline antes de ninguna manipulación del arnés', JSON.stringify(initialStyleAttrs));

console.log('\n=== PANTALLA 0 ===');
await axeAudit('pantalla 0');
await keyboardAudit('pantalla 0');
await reflowAudit('pantalla 0');
await inlineCspAudit('pantalla 0');

// radio arrow navigation
const radioBefore = await evaluate(`document.querySelector('input[name="projectType"]:checked').value`);
await evaluate(`document.querySelector('input[name="projectType"]:checked').focus()`);
await key('ArrowDown', 'ArrowDown', 40);
const radioAfter = await evaluate(`document.querySelector('input[name="projectType"]:checked').value`);
check(radioBefore !== radioAfter, 'teclado pantalla 0: flechas cambian el radio de tipo de proyecto', `${radioBefore} -> ${radioAfter}`);

// go screen 1
await evaluate(`document.querySelector('#brief-form-0').requestSubmit()`);
await waitFor(`Boolean(document.querySelector('#brief-form-1'))`, 'screen 1');
console.log('\n=== PANTALLA 1 (vacía) ===');
await axeAudit('pantalla 1 vacía');
await keyboardAudit('pantalla 1 vacía');
await reflowAudit('pantalla 1 vacía');
await inlineCspAudit('pantalla 1 vacía');

// fill and go screen 2
await setInput('#brief-name', 'ExpoCIFO');
await setInput('#brief-problem', 'Mostrar els projectes dels alumnes');
await setInput('#brief-out-of-scope', 'Pagaments i xat');
await sleep(400);
await evaluate(`document.querySelector('button[form="brief-form-1"]').click()`);
await waitFor(`Boolean(document.querySelector('#brief-form-2'))`, 'screen 2');
console.log('\n=== PANTALLA 2 ===');
await axeAudit('pantalla 2');
await keyboardAudit('pantalla 2');
await reflowAudit('pantalla 2');
await inlineCspAudit('pantalla 2');

// go screen 3
await evaluate(`document.querySelector('button[form="brief-form-2"]').click()`);
await waitFor(`Boolean(document.querySelector('#brief-prompt-preview'))`, 'screen 3');
console.log('\n=== PANTALLA 3 ===');
await axeAudit('pantalla 3');
await keyboardAudit('pantalla 3');
await reflowAudit('pantalla 3');
await printAudit('pantalla 3');
await inlineCspAudit('pantalla 3');

// phase radio arrow
const phaseBefore = await evaluate(`document.querySelector('input[name="phase"]:checked').value`);
await evaluate(`document.querySelector('input[name="phase"]:checked').focus()`);
await key('ArrowDown', 'ArrowDown', 40);
const phaseAfter = await evaluate(`document.querySelector('input[name="phase"]:checked').value`);
check(phaseBefore !== phaseAfter, 'teclado pantalla 3: flechas cambian la fase', `${phaseBefore} -> ${phaseAfter}`);

// real clipboard
let clipboardOk = false;
try {
  await send('Page.bringToFront');
  await send('Browser.grantPermissions', { origin: BASE_ORIGIN, permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'] });
  await evaluate(`navigator.clipboard.writeText('__SENTINEL__')`);
  const preview = await evaluate(`document.querySelector('#brief-prompt-preview').textContent`);
  const cell = await evaluate(`(() => {
    const b = document.querySelector('#brief-copy');
    b.scrollIntoView({ block: 'center' });
    const r = b.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  })()`);
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: cell.x, y: cell.y });
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: cell.x, y: cell.y, button: 'left', buttons: 1, clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: cell.x, y: cell.y, button: 'left', buttons: 0, clickCount: 1 });
  await sleep(450);
  const read = await evaluate(`navigator.clipboard.readText()`);
  const normalized = read.replace(/\r\n/g, '\n');
  clipboardOk = normalized === preview;
  check(clipboardOk, 'portapapeles real: copia el prompt completo', `leídos ${read?.length || 0} / esperados ${preview.length}`);
} catch (e) {
  console.log('INFO portapapeles real no verificable en headless:', e.message);
  check(false, 'portapapeles real: copia el prompt completo', e.message);
}

// real download
let downloadOk = false;
try {
  await send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: DOWNLOAD_DIR.replace(/\//g, '\\'), eventsEnabled: true });
  const preview = await evaluate(`document.querySelector('#brief-prompt-preview').textContent`);
  await evaluate(`document.querySelector('#brief-download').click()`);
  let file = null;
  for (let i = 0; i < 50; i++) {
    await sleep(100);
    const files = fs.readdirSync(DOWNLOAD_DIR).filter((f) => f.endsWith('.md'));
    if (files.length) { file = files[0]; break; }
  }
  if (file) {
    const content = fs.readFileSync(path.join(DOWNLOAD_DIR, file), 'utf8');
    downloadOk = content === preview && /^brief-expocifo-[a-z]+-ca\.md$/.test(file);
    check(downloadOk, 'descarga real: archivo .md con el prompt completo', `${file} (${content.length} bytes)`);
  } else {
    check(false, 'descarga real: archivo .md con el prompt completo', 'no apareció archivo');
  }
} catch (e) {
  console.log('INFO descarga real no verificable en headless:', e.message);
  check(false, 'descarga real: archivo .md con el prompt completo', e.message);
}

// console + CSP final
await sleep(200);
check(consoleErrors.length === 0, 'consola limpia durante toda la auditoría', consoleErrors.join(' | '));
const cspFinal = await evaluate(`window.__csp || []`);
check(cspFinal.length === 0, 'CSP: sin violaciones durante toda la auditoría', JSON.stringify(cspFinal));

console.log(`\nRESULT: ${pass} passed, ${fail} failed`);
if (failures.length) console.log('FAILURES:\n- ' + failures.join('\n- '));
ws.close();
process.exit(fail ? 1 : 0);
