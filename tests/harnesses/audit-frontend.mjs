/**
 * Test Harness #01: Auditoría Automatizada de Calidad, Seguridad (CSP/OWASP),
 * Accesibilidad (WCAG AAA) e Internacionalización (ca / es / en).
 * Ejecutar con: node tests/harnesses/audit-frontend.mjs
 */

import fs from 'node:fs';
import path from 'node:path';

const FRONTEND_DIR = path.resolve('src/frontend');
let errors = 0;
let passed = 0;

function assert(condition, successMsg, errorMsg) {
  if (condition) {
    console.log(`✅ [PASS] ${successMsg}`);
    passed++;
  } else {
    console.error(`❌ [FAIL] ${errorMsg}`);
    errors++;
  }
}

console.log('\n🔍 Iniciando Test Harness #01: Auditoría IFCD0210 Open Workbench...\n');

// 1. Verificar sincronización completa de diccionarios i18n (ca, es, en)
const langs = ['ca', 'es', 'en'];
const dictionaries = {};

for (const lang of langs) {
  const filePath = path.join(FRONTEND_DIR, 'i18n', `${lang}.json`);
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    dictionaries[lang] = JSON.parse(raw);
    assert(true, `Diccionario ${lang}.json es JSON válido y UTF-8`, '');
  } catch (err) {
    assert(false, '', `Error leyendo o parseando ${lang}.json: ${err.message}`);
  }
}

if (dictionaries.ca && dictionaries.es && dictionaries.en) {
  const baseKeys = Object.keys(dictionaries.ca);
  for (const targetLang of ['es', 'en']) {
    const missing = baseKeys.filter((k) => !(k in dictionaries[targetLang]));
    const extra = Object.keys(dictionaries[targetLang]).filter((k) => !(k in dictionaries.ca));
    assert(
      missing.length === 0 && extra.length === 0,
      `Idioma [${targetLang}] sincronizado al 100% con [ca] (${baseKeys.length} claves)`,
      `Desajuste en [${targetLang}]. Faltan: [${missing.join(', ')}] | Sobran: [${extra.join(', ')}]`
    );
  }
}

// 2. Auditar HTML5 Semántico, CSP y WCAG AAA en index.html
const indexHtml = fs.readFileSync(path.join(FRONTEND_DIR, 'index.html'), 'utf8');

assert(
  indexHtml.includes('<html lang="ca">'),
  'Idioma principal por defecto declarado como Catalán (<html lang="ca">)',
  'Falta <html lang="ca"> en index.html (Requisito WCAG AAA)'
);

assert(
  indexHtml.includes('Content-Security-Policy'),
  'Cabecera de seguridad OWASP Content-Security-Policy (CSP) presente',
  'Falta meta Content-Security-Policy en index.html'
);

assert(
  indexHtml.includes('media="print"'),
  'Hoja de estilos de impresión (@media print) enlazada (Requisito BOE UF1841)',
  'Falta enlace a print.css con media="print"'
);

const semanticTags = ['<header', '<nav', '<main', '<aside', '<footer'];
const hasAllSemantic = semanticTags.every((tag) => indexHtml.includes(tag));
assert(
  hasAllSemantic,
  'Estructura HTML5 semántica completa (<header>, <nav>, <main>, <aside>, <footer>)',
  'Faltan etiquetas estructurales semánticas HTML5 en index.html'
);

// 3. Auditar cero estilos inline (style="...") en HTML y módulos JS (Cumplimiento CSP)
function scanFilesForInlineStyles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scanFilesForInlineStyles(fullPath);
    } else if (entry.name.endsWith('.html') || entry.name.endsWith('.js')) {
      const content = fs.readFileSync(fullPath, 'utf8');
      const hasInlineStyle = /\sstyle\s*=\s*["'`]/i.test(content);
      assert(
        !hasInlineStyle,
        `Sin estilos inline (CSP limpio) en ${path.relative(FRONTEND_DIR, fullPath)}`,
        `Se detectó un atributo style="..." prohibido por CSP en ${path.relative(FRONTEND_DIR, fullPath)}`
      );
    }
  }
}

scanFilesForInlineStyles(FRONTEND_DIR);

// Resumen final del arnés
console.log(`\n📊 Resultado Auditoría: ${passed} pruebas superadas | ${errors} errores.\n`);
if (errors > 0) {
  process.exit(1);
}
