/**
 * Arnés de pruebas del núcleo del MVP 1.1 (sin DOM, sin red).
 * Cubre las comprobaciones deterministas A1–A14 de docs/05-diseno-mvp1.1/05-arnes-evals.md
 * más pruebas de normalización, validación, migración y PII.
 * Ejecutar con: node tests/harnesses/test-core.mjs
 */

import fs from 'node:fs';
import path from 'node:path';

import {
  createInitialState,
  normalizeState,
  applyToolChoice,
  migrateV1State,
  resolveState,
  validateBrief,
  validateFieldValue,
  detectPII,
  defaultFormatForTool,
  QUALITY_PRESETS,
  MANDATORY_QUALITY,
  EVIDENCES,
  PHASES,
  LANGS,
  CONTRACT_VERSION,
  LIMITS,
  MAX_AI_LOG_ENTRIES,
} from '../../src/frontend/js/core/wizard-state.js';

import {
  buildPrompt,
  hashPrompt,
  CONTRACT_I18N_KEYS,
  BLOCKS,
  MAX_PROMPT_LENGTH,
  PromptContractError,
} from '../../src/frontend/js/core/prompt-contract-v1.js';

let passed = 0;
let errors = 0;

function check(name, fn) {
  try {
    fn();
    console.log(`✅ [PASS] ${name}`);
    passed++;
  } catch (error) {
    console.error(`❌ [FAIL] ${name}\n   ${error.message}`);
    errors++;
  }
}

function ok(condition, message) {
  if (!condition) throw new Error(message || 'condición falsa');
}

function eq(actual, expected, message) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) throw new Error(`${message || 'valores distintos'}: esperado ${e}, recibido ${a}`);
}

function includes(haystack, needle, message) {
  if (!String(haystack).includes(needle)) {
    throw new Error(`${message || 'texto no encontrado'}: ${needle}`);
  }
}

// ---------------------------------------------------------------- diccionarios

const I18N_DIR = path.resolve('src/frontend/i18n');
const DICTS = {};
for (const lang of LANGS) {
  DICTS[lang] = JSON.parse(fs.readFileSync(path.join(I18N_DIR, `${lang}.json`), 'utf8'));
}
const tFor = (lang) => (key) => DICTS[lang][key] ?? key;
const CA = tFor('ca');

// ---------------------------------------------------------------- fixtures (§7 de 02)

const F1 = { brief: { name: 'ExpoCIFO' } };
const F2 = { brief: { problem: 'Quiero una web chula para mi portfolio' } };
const F3 = {
  brief: {
    name: 'Marketplace',
    problem: 'Marketplace con pagos, chat e IA en dos semanas',
    outOfScope: '',
    deadline: '2w',
  },
  quality: { evidences: ['commit', 'pr', 'test'] },
};
const F4 = {
  brief: {
    problem: 'Público pero privado, sin login pero con perfiles',
    users: { presets: ['public'], custom: 'perfiles privados' },
  },
};
const F5 = {
  profile: { projectType: 'website', experience: 'none' },
  brief: {
    name: 'Portfolio de ilustraciones',
    problem: 'Enseñar mis ilustraciones para que me contraten',
    users: { presets: ['companies'], custom: '' },
    actions: ['ver', 'contactar', ''],
  },
};
const FIXTURES = [F1, F2, F3, F4, F5];

function withPrompt(partial, promptPatch = {}) {
  return normalizeState({
    ...partial,
    prompt: { ...(partial.prompt || {}), ...promptPatch },
  });
}

function xmlBlockTags(text) {
  const stack = [];
  const re = /<(\/?)([a-z_]+)>/g;
  let match;
  while ((match = re.exec(text)) !== null) {
    const closing = match[1] === '/';
    const tag = match[2];
    if (!closing) {
      stack.push(tag);
    } else {
      const open = stack.pop();
      if (open !== tag) throw new Error(`XML desbalanceado: </${tag}> cierra <${open}>`);
    }
  }
  if (stack.length > 0) throw new Error(`XML con etiquetas sin cerrar: ${stack.join(', ')}`);
  return [...text.matchAll(/^<([a-z_]+)>$/gm)].map((match) => match[1]);
}

function xmlBlock(text, tag) {
  const start = text.indexOf(`<${tag}>`);
  const end = text.indexOf(`</${tag}>`);
  if (start === -1 || end === -1) throw new Error(`Bloque <${tag}> no encontrado`);
  return text.slice(start + tag.length + 2, end);
}

console.log('\n🔍 Iniciando Test Harness #02: Núcleo del briefing MVP 1.1...\n');

// ---------------------------------------------------------------- estado v2

check('Estado inicial: defaults completos y sin mutación compartida', () => {
  const state = createInitialState();
  eq(state.schemaVersion, 2, 'schemaVersion');
  eq(state.step, 0, 'step');
  eq(state.mode, 'persona', 'mode');
  eq(state.profile, { projectType: 'unknown', experience: 'unknown' });
  eq(state.brief.actions, ['', '', ''], 'actions');
  eq(state.brief.outOfScopeSkipped, false, 'outOfScopeSkipped');
  eq(state.quality.preset, [...QUALITY_PRESETS], 'preset');
  eq(state.quality.acceptanceCriteria, ['', '', ''], 'criteria');
  eq(state.quality.evidences, [...EVIDENCES], 'evidences');
  eq(state.prompt.contractVersion, CONTRACT_VERSION, 'contractVersion');
  eq(state.prompt.format, 'xml', 'format claude');
  eq(state.aiLog, [], 'aiLog');
  eq(state.migration, null, 'migration');
  state.quality.preset.push('x');
  ok(!createInitialState().quality.preset.includes('x'), 'arrays no compartidos');
});

check('normalizeState: trunca, corrige enums, fija arrays y limita aiLog', () => {
  const aiLog = Array.from({ length: MAX_AI_LOG_ENTRIES + 30 }, (_, index) => ({
    id: `log-${index}`,
    event: 'copied',
    outcome: 'pending',
  }));
  const normalized = normalizeState({
    step: 9,
    mode: 'otro',
    profile: { projectType: 'inventado', experience: 'js' },
    brief: {
      name: 'x'.repeat(200),
      problem: 'y'.repeat(600),
      users: { presets: ['students', 'students', 'marcianos'], custom: 'z'.repeat(300) },
      actions: ['a', 'b', 'c', 'd', 'e'],
      outOfScope: 'o'.repeat(500),
      deadline: '20w',
    },
    quality: {
      stack: 's'.repeat(300),
      preset: ['performance', 'inventado'],
      extra: 'e'.repeat(500),
      acceptanceCriteria: ['1', '2', '3', '4'],
      evidences: ['test', 'inventada'],
    },
    prompt: { tool: 'gemini', phase: 'nope', format: 'nope', language: 'fr' },
    aiLog,
  });

  eq(normalized.schemaVersion, 2);
  eq(normalized.step, 3, 'step clampeado');
  eq(normalized.mode, 'persona', 'mode');
  eq(normalized.profile, { projectType: 'unknown', experience: 'js' });
  eq(normalized.brief.name.length, LIMITS.name, 'límite name');
  eq(normalized.brief.problem.length, LIMITS.problem, 'límite problem');
  eq(normalized.brief.users.presets, ['students'], 'presets únicos y válidos');
  eq(normalized.brief.users.custom.length, LIMITS.usersCustom, 'límite users.custom');
  eq(normalized.brief.actions.length, 3, 'actions mide 3');
  eq(normalized.brief.outOfScope.length, LIMITS.outOfScope);
  eq(normalized.brief.deadline, 'unknown', 'deadline inválido');
  eq(normalized.quality.stack.length, LIMITS.stack);
  eq(
    normalized.quality.preset,
    ['a11y', 'security', 'privacy', 'performance'],
    'obligatorias repuestas y orden canónico'
  );
  eq(normalized.quality.extra.length, LIMITS.qualityExtra);
  eq(normalized.quality.acceptanceCriteria, ['1', '2', '3'], 'criteria mide 3');
  eq(normalized.quality.evidences, ['test'], 'evidences válidas');
  eq(normalized.prompt.tool, 'gemini');
  eq(normalized.prompt.phase, 'explore', 'phase inválida');
  eq(normalized.prompt.format, 'markdown', 'format inválido cae al formato por defecto de la herramienta (gemini → markdown)');
  eq(normalized.prompt.language, 'ca', 'lang inválida');
  eq(normalized.aiLog.length, MAX_AI_LOG_ENTRIES, 'tope aiLog');
  eq(normalizeState(null).schemaVersion, 2, 'null → defaults');
});

check('normalizeState: texto limpio (saltos de línea y controles)', () => {
  const normalized = normalizeState({
    brief: { name: '  Expo\n\tCIFO  ', problem: ' línea 1\n\nlínea 2\u0007 ' },
  });
  eq(normalized.brief.name, 'Expo CIFO');
  eq(normalized.brief.problem, 'línea 1 línea 2');
});

// ---------------------------------------------------------------- A8 herramienta / formato

check('A8: formato por defecto según herramienta y applyToolChoice', () => {
  eq(defaultFormatForTool('claude'), 'xml');
  eq(defaultFormatForTool('chatgpt'), 'markdown');
  eq(defaultFormatForTool('gemini'), 'markdown');
  eq(defaultFormatForTool('copilot'), 'markdown');
  eq(defaultFormatForTool('other'), 'markdown');
  eq(defaultFormatForTool('desconocida'), 'markdown');

  let state = createInitialState();
  state = applyToolChoice(state, 'chatgpt');
  eq(state.prompt.format, 'markdown', 'chatgpt → markdown');
  state = { ...state, prompt: { ...state.prompt, format: 'xml' } };
  state = applyToolChoice(state, 'gemini', true);
  eq(state.prompt.format, 'xml', 'formato tocado a mano se respeta');
  state = applyToolChoice(state, 'claude', false);
  eq(state.prompt.format, 'xml', 'claude → xml');
  eq(state.prompt.phase, 'explore', 'no toca la fase');
});

// ---------------------------------------------------------------- validación

check('validateBrief: exige nombre o problema y fuera de alcance (o “no lo sé”)', () => {
  const empty = normalizeState({});
  const reportEmpty = validateBrief(empty);
  eq(reportEmpty.ok, false);
  ok(reportEmpty.errors.some((error) => error.key === 'brief_err_name_or_problem'));
  ok(reportEmpty.errors.some((error) => error.key === 'brief_err_out_of_scope'));

  const onlyName = validateBrief(normalizeState({ brief: { name: 'ExpoCIFO' } }));
  ok(!onlyName.errors.some((error) => error.key === 'brief_err_name_or_problem'), 'con nombre basta');
  ok(onlyName.errors.some((error) => error.key === 'brief_err_out_of_scope'));

  const skipped = validateBrief(
    normalizeState({ brief: { name: 'ExpoCIFO', outOfScopeSkipped: true } })
  );
  eq(skipped.ok, true, 'nombre + no lo sé es válido');

  const full = validateBrief(
    normalizeState({
      brief: { name: 'ExpoCIFO', outOfScope: 'Pagos y chat', outOfScopeSkipped: true },
    })
  );
  eq(full.ok, true);
});

check('validateFieldValue: límites y PII por campo', () => {
  eq(validateFieldValue('name', 'correcto'), null);
  eq(validateFieldValue('name', 'x'.repeat(LIMITS.name + 1)), {
    key: 'brief_err_too_long',
    params: { max: LIMITS.name },
  });
  eq(validateFieldValue('problem', 'ana@ejemplo.com'), { key: 'brief_err_pii', params: {} });
  eq(validateFieldValue('actions.0', 'ver'), null);
  eq(validateFieldValue('actions.0', 'y'.repeat(81)), {
    key: 'brief_err_too_long',
    params: { max: 80 },
  });
});

check('detectPII: email, teléfono, DNI/NIE y palabras clave (CA/ES/EN)', () => {
  ok(detectPII('Escriu-me a ana@ejemplo.com'));
  ok(detectPII('Truca al 612 345 678'));
  ok(detectPII('+34 612-345-678'));
  ok(detectPII('DNI 12345678Z'));
  ok(detectPII('NIE X1234567L'));
  ok(detectPII('Posa-hi mi dni'));
  ok(detectPII('mi teléfono'));
  ok(detectPII('el meu mòbil'));
  ok(!detectPII('ExpoCIFO'));
  ok(!detectPII('Web per compartir cotxe entre alumnes'));
  ok(!detectPII('12/12/2026'));
});

check('A6: PII bloquea la generación y validateBrief la señala', () => {
  const state = normalizeState({ brief: { problem: 'Escriu-me a ana@ejemplo.com' } });
  const report = validateBrief(state);
  ok(report.errors.some((error) => error.key === 'brief_err_pii' && error.field === 'problem'));

  let thrown = null;
  try {
    buildPrompt(state, CA);
  } catch (error) {
    thrown = error;
  }
  ok(thrown instanceof PromptContractError, 'debe lanzar PromptContractError');
  eq(thrown.code, 'PII_DETECTED');
});

// ---------------------------------------------------------------- A1–A3 contrato

check('A1: XML con 12 bloques en orden canónico y bien formado', () => {
  const out = buildPrompt(withPrompt(F1), CA, {
    tool: 'claude',
    phase: 'explore',
    format: 'xml',
  });
  const expected = [
    'rol',
    'contexto',
    'usuarios',
    'alcance',
    'requisitos',
    'calidad',
    'restricciones',
    'proceso',
    'formato',
    'criterios',
    'verificacion',
    'registro_ia',
  ];
  eq(xmlBlockTags(out.text), expected, 'orden de bloques XML');
  eq(out.format, 'xml');
  eq(out.tool, 'claude');
  eq(out.phase, 'explore');
  eq(out.contractVersion, 'prompt-contract-v1');
  for (const { tag } of BLOCKS) {
    ok(xmlBlock(out.text, tag).trim().length > 0, `bloque <${tag}> no vacío`);
  }
});

check('A2: Markdown con 12 encabezados en orden y sin etiquetas XML', () => {
  const out = buildPrompt(withPrompt(F1), CA, {
    tool: 'chatgpt',
    phase: 'explore',
    format: 'markdown',
  });
  const headings = out.text
    .split('\n')
    .filter((line) => line.startsWith('## '))
    .map((line) => line.slice(3));
  eq(
    headings,
    [
      'Rol',
      'Contexto',
      'Usuarios',
      'Alcance',
      'Requisitos',
      'Calidad',
      'Restricciones',
      'Proceso',
      'Formato',
      'Criterios',
      'Verificación',
      'Registro de IA',
    ],
    'encabezados Markdown'
  );
  ok(!out.text.includes('<'), 'Markdown sin etiquetas XML');
  ok(!out.text.includes('>rol<'), 'sin bloques XML');
  eq(out.format, 'markdown');
});

check('A3: cero marcadores y cero claves sin traducir en F1–F5 × 4 fases × 3 idiomas', () => {
  let builds = 0;
  for (const fixture of FIXTURES) {
    for (const phase of PHASES) {
      for (const lang of LANGS) {
        for (const format of ['xml', 'markdown']) {
          const state = withPrompt(fixture, { phase, language: lang, format });
          const out = buildPrompt(state, tFor(lang), { phase, format });
          ok(!out.text.includes('{{') && !out.text.includes('}}'), `marcador sin resolver (${phase}/${lang}/${format})`);
          ok(
            !/\b(?:prompt|brief)_[a-z0-9_]+/.test(out.text),
            `clave i18n sin traducir en ${phase}/${lang}/${format}: ${out.text.match(/\b(?:prompt|brief)_[a-z0-9_]+/)}`
          );
          builds++;
        }
      }
    }
  }
  ok(builds === 5 * 4 * 3 * 2, 'número de combinaciones');
});

// ---------------------------------------------------------------- A4–A5 fallbacks y escapado

check('A4: F1 sin datos usa los fallbacks de “no lo sé”', () => {
  const out = buildPrompt(withPrompt(F1), CA, { phase: 'explore', format: 'xml' });
  for (const key of [
    'prompt_fallback_usuarios',
    'prompt_fallback_acciones',
    'prompt_fallback_excluye',
    'prompt_fallback_plazo',
    'prompt_fallback_criterios',
    'prompt_fallback_calidad',
  ]) {
    includes(out.text, CA(key), `fallback ${key}`);
  }
  includes(xmlBlock(out.text, 'requisitos'), CA('prompt_fallback_acciones'));
  includes(xmlBlock(out.text, 'contexto'), 'ExpoCIFO');
  includes(xmlBlock(out.text, 'contexto'), CA('prompt_fallback_problema'));
});

check('A5: escapado de < > & en XML y Markdown sin romper la estructura', () => {
  const state = normalizeState({ brief: { name: 'A < B & C > D' } });
  const xml = buildPrompt(state, CA, { format: 'xml' });
  includes(xml.text, 'A &lt; B &amp; C &gt; D');
  ok(!xml.text.includes('A < B'), 'el texto crudo no aparece');
  eq(xmlBlockTags(xml.text).length, 12, 'XML sigue bien formado');

  const md = buildPrompt(state, CA, { format: 'markdown' });
  includes(md.text, 'A &lt; B &amp; C &gt; D');
  ok(!md.text.includes('<'), 'Markdown sin <');
});

// ---------------------------------------------------------------- A7 fases

check('A7: las 4 fases cambian proceso/formato/prohibición y conservan los datos', () => {
  const usuarios = new Set();
  const datosProyecto = new Set();
  const procesos = new Set();
  const formatos = new Set();
  for (const phase of PHASES) {
    const out = buildPrompt(withPrompt(F2), CA, { phase, format: 'xml' });
    xmlBlockTags(out.text);
    const proceso = xmlBlock(out.text, 'proceso');
    includes(proceso, CA(`prompt_phase_${phase}_proceso`), `proceso ${phase}`);
    includes(proceso, CA(`prompt_phase_${phase}_prohibicion`), `prohibición ${phase}`);
    const formato = xmlBlock(out.text, 'formato');
    includes(formato, CA(`prompt_phase_${phase}_formato`), `formato ${phase}`);
    const contexto = xmlBlock(out.text, 'contexto').trim().split('\n');
    includes(contexto.join('\n'), CA(`prompt_phase_${phase}_objetivo`), `objetivo ${phase}`);
    usuarios.add(xmlBlock(out.text, 'usuarios'));
    datosProyecto.add(contexto.slice(0, 4).join('\n'));
    procesos.add(proceso);
    formatos.add(formato);
    eq(out.phase, phase);
  }
  eq(usuarios.size, 1, 'usuarios igual en las 4 fases');
  eq(datosProyecto.size, 1, 'datos del proyecto iguales en las 4 fases');
  eq(procesos.size, 4, 'proceso distinto por fase');
  eq(formatos.size, 4, 'formato distinto por fase');
});

// ---------------------------------------------------------------- A9 idiomas

check('A9: cada idioma genera su contrato sin mezclar textos fijos', () => {
  const expected = {
    ca: 'Actua com a arquitecte web sènior',
    es: 'Actúa como arquitecto web senior',
    en: 'Act as a senior web architect',
  };
  for (const lang of LANGS) {
    const out = buildPrompt(withPrompt(F2, { language: lang }), tFor(lang));
    includes(out.text, expected[lang], `rol en ${lang}`);
    eq(out.language, lang);
    for (const other of LANGS) {
      if (other !== lang) ok(!out.text.includes(expected[other]), `fuga de ${other} en ${lang}`);
    }
  }
  const mdEn = buildPrompt(withPrompt(F2, { language: 'en', format: 'markdown' }), tFor('en'));
  includes(mdEn.text, '## Role');
  includes(mdEn.text, '## Quality');
});

// ---------------------------------------------------------------- A10–A11 determinismo y longitud

check('A10: misma entrada → mismo texto y mismo hash', () => {
  const state = withPrompt(F3, { phase: 'plan', format: 'xml' });
  const first = buildPrompt(state, CA);
  const second = buildPrompt(state, CA);
  eq(first.text, second.text, 'texto determinista');
  eq(first.hash, second.hash, 'hash determinista');
  eq(first.hash, hashPrompt(first.text), 'hash = hashPrompt(texto)');
  ok(/^[0-9a-f]{16}$/.test(first.hash), 'hash de 16 hex');
});

check('A11: el estado máximo sigue por debajo de 8.000 caracteres', () => {
  const maxState = normalizeState({
    brief: {
      name: 'x'.repeat(80),
      problem: 'y'.repeat(280),
      users: {
        presets: ['students', 'teachers', 'companies', 'public'],
        custom: 'u'.repeat(120),
      },
      actions: ['a'.repeat(80), 'b'.repeat(80), 'c'.repeat(80)],
      outOfScope: 'o'.repeat(280),
      deadline: 'flexible',
    },
    quality: {
      stack: 's'.repeat(120),
      extra: 'e'.repeat(280),
      acceptanceCriteria: ['c'.repeat(160), 'd'.repeat(160), 'f'.repeat(160)],
      evidences: ['commit', 'pr', 'screenshot', 'test', 'audit'],
    },
  });
  for (const lang of LANGS) {
    for (const format of ['xml', 'markdown']) {
      const out = buildPrompt(withPrompt(maxState, { format }), tFor(lang));
      ok(out.text.length <= MAX_PROMPT_LENGTH, `longitud ${out.text.length} > ${MAX_PROMPT_LENGTH}`);
      eq(MAX_PROMPT_LENGTH, 8000);
    }
  }
});

// ---------------------------------------------------------------- A12 migración

check('A12: migración v1 → v2 sin pérdida y sin recalcular puntuación', () => {
  const v1 = {
    projectName: 'Antic',
    projectGoal: 'Meta',
    checks: { chk_wcag_contrast: true, chk_owasp_xss: false, chk_desconocido: true },
    qualityScore: 40,
  };
  const snapshot = JSON.stringify(v1);
  const migrated = migrateV1State(v1, '2026-12-19T10:00:00.000Z');
  eq(migrated.schemaVersion, 2);
  eq(migrated.brief.name, 'Antic');
  eq(migrated.brief.problem, 'Meta');
  eq(migrated.migration, {
    from: 1,
    at: '2026-12-19T10:00:00.000Z',
    legacyChecks: { chk_wcag_contrast: true, chk_owasp_xss: false },
    legacyScore: 40,
  });
  eq(JSON.stringify(v1), snapshot, 'v1 no se muta');
  eq(migrated.quality.preset, [...QUALITY_PRESETS], 'calidad por defecto intacta');

  const fromV1 = resolveState({ v2: null, v1, now: '2026-12-19T10:00:00.000Z' });
  eq(fromV1.source, 'v1');
  eq(fromV1.migrated, true);

  const withV2 = resolveState({ v2: createInitialState(), v1 });
  eq(withV2.source, 'v2', 'v2 tiene prioridad');
  eq(withV2.migrated, false);

  eq(resolveState({}).source, 'default', 'sin datos → defaults');
  eq(migrateV1State(null), null);
});

// ---------------------------------------------------------------- A13 calidad obligatoria

check('A13: accesibilidad, seguridad y privacidad siempre presentes en el prompt', () => {
  const normalized = normalizeState({ quality: { preset: ['performance'] } });
  eq(
    normalized.quality.preset,
    ['a11y', 'security', 'privacy', 'performance'],
    'obligatorias repuestas'
  );
  eq(MANDATORY_QUALITY, ['a11y', 'security', 'privacy']);

  const tampered = {
    ...normalizeState(F2),
    quality: {
      ...normalizeState(F2).quality,
      preset: ['performance', 'responsive'],
    },
  };
  const out = buildPrompt(tampered, CA);
  for (const key of [
    'prompt_quality_a11y',
    'prompt_quality_security',
    'prompt_quality_privacy',
    'prompt_quality_performance',
    'prompt_quality_responsive',
  ]) {
    includes(out.text, CA(key), `calidad ${key}`);
  }

  const noOptional = buildPrompt(
    normalizeState({ ...F2, quality: { preset: ['performance'] } }),
    CA
  );
  includes(noOptional.text, CA('prompt_quality_a11y'));
  ok(!noOptional.text.includes(CA('prompt_quality_responsive')), 'responsive desactivado no sale');
});

// ---------------------------------------------------------------- A14 i18n

check('A14: las 65 claves del contrato existen en CA/ES/EN y no se repiten', () => {
  eq(CONTRACT_I18N_KEYS.length, 65, 'total de claves de contrato');
  eq(new Set(CONTRACT_I18N_KEYS).size, 65, 'sin duplicados');
  for (const key of CONTRACT_I18N_KEYS) {
    for (const lang of LANGS) {
      const value = DICTS[lang][key];
      ok(typeof value === 'string' && value.trim().length > 0, `falta ${key} en ${lang}`);
      ok(!/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value), `control chars en ${key}/${lang}`);
    }
  }
  const helperKeys = [
    ...['website', 'catalog', 'crud', 'api', 'game', 'other', 'unknown'].map(
      (type) => `brief_type_${type}`
    ),
    ...['students', 'teachers', 'companies', 'public'].map((user) => `brief_users_${user}`),
    ...['commit', 'pr', 'screenshot', 'test', 'audit'].map((ev) => `brief_evidence_${ev}`),
  ];
  for (const key of helperKeys) {
    for (const lang of LANGS) {
      ok(DICTS[lang][key], `falta clave auxiliar ${key} en ${lang}`);
    }
  }
});

// ---------------------------------------------------------------- resumen

console.log(`\n📊 Resultado Núcleo MVP 1.1: ${passed} pruebas superadas | ${errors} errores.\n`);
if (errors > 0) {
  process.exit(1);
}
