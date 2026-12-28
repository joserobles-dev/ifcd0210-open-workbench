/**
 * Arnés de pruebas de la Academia (ADR-004): contenido, progreso local Zero-PII,
 * vista estática y claves i18n. Sin DOM ni red.
 * Ejecutar con: node tests/harnesses/test-academia.mjs
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  PROGRESS_VERSION,
  PASS_THRESHOLD,
  ACADEMIA_STORAGE_KEY,
  MAX_ATTEMPTS,
  createInitialProgress,
  normalizeProgress,
  getLessonProgress,
  recordLessonRead,
  scoreQuiz,
  recordQuizResult,
  computeUfProgress,
  computeCampaignProgress,
} from '../../src/frontend/js/core/academia-progress.js';

const FRONTEND_DIR = path.resolve('src/frontend');
const DATA_DIR = path.join(FRONTEND_DIR, 'data', 'academia');
const LANGS = ['ca', 'es', 'en'];

let passed = 0;
let errors = 0;

function check(name, fn) {
  try {
    fn();
    console.log(`✅ [PASS] ${name}`);
    passed++;
  } catch (error) {
    console.error(`❌ [FAIL] ${name}: ${error.message}`);
    errors++;
  }
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function isLocalized(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    LANGS.every((lang) => typeof value[lang] === 'string' && value[lang].trim().length > 0)
  );
}

console.log('\n🔍 Iniciando Test Harness #03: Academia IFCD0210...\n');

// ---------------------------------------------------------------------------
// 1. Contenido: syllabus y UF1841
// ---------------------------------------------------------------------------
const syllabus = readJson(path.join(DATA_DIR, 'syllabus.json'));
const uf1841 = readJson(path.join(DATA_DIR, 'uf1841.json'));

check('Syllabus: certificado IFCD0210 y referencia BOE-A-2011-19503', () => {
  assert.equal(syllabus.certificado.codigo, 'IFCD0210');
  assert.equal(syllabus.certificado.referenciaBoe, 'BOE-A-2011-19503');
  assert.ok(isLocalized(syllabus.certificado.nombre));
});

check('Syllabus: 4 regiones oficiales (MF0491_3, MF0492_3, MF0493_3, MP0391)', () => {
  assert.deepEqual(
    syllabus.regiones.map((region) => region.codigo),
    ['MF0491_3', 'MF0492_3', 'MF0493_3', 'MP0391']
  );
});

check('Syllabus: regiones con nombre, región de campaña y zonas localizadas CA/ES/EN', () => {
  for (const region of syllabus.regiones) {
    assert.ok(isLocalized(region.region), `región ${region.id} sin nombre de campaña trilingüe`);
    assert.ok(isLocalized(region.nombre), `región ${region.id} sin nombre oficial trilingüe`);
    assert.ok(Array.isArray(region.zonas) && region.zonas.length > 0, `región ${region.id} sin zonas`);
    for (const zone of region.zonas) {
      assert.ok(typeof zone.codigo === 'string' && zone.codigo.length > 0);
      assert.ok(isLocalized(zone.nombre), `zona ${zone.codigo} sin nombre trilingüe`);
      assert.ok(isLocalized(zone.insignia), `zona ${zone.codigo} sin insignia trilingüe`);
      assert.ok(['disponible', 'proximamente'].includes(zone.estado));
    }
  }
});

check('Syllabus: UF1841 disponible y apunta a uf1841.json', () => {
  const zones = syllabus.regiones.flatMap((region) => region.zonas);
  const uf1841Zone = zones.find((zone) => zone.codigo === 'UF1841');
  assert.ok(uf1841Zone);
  assert.equal(uf1841Zone.estado, 'disponible');
  assert.equal(uf1841Zone.archivo, 'uf1841.json');
  const available = zones.filter((zone) => zone.estado === 'disponible');
  assert.equal(available.length, 1, 'Solo UF1841 debe estar disponible en este corte');
});

check('Syllabus y UF1841 no convierten horas ni fechas en progreso de juego', () => {
  const forbidden = ['horas', 'duracion', 'duración', 'fechas', 'calendario'];
  for (const key of forbidden) {
    assert.equal(Object.prototype.hasOwnProperty.call(syllabus, key), false);
    assert.equal(Object.prototype.hasOwnProperty.call(uf1841, key), false);
  }
});

check('UF1841: metadatos oficiales y 4 lecciones', () => {
  assert.equal(uf1841.uf, 'UF1841');
  assert.equal(uf1841.modulo, 'MF0491_3');
  assert.equal(uf1841.boe, 'BOE-A-2011-19503');
  assert.equal(uf1841.lecciones.length, 4);
});

check('UF1841: lecciones con referencia oficial, explicación trilingüe, código y puntos clave', () => {
  const lessonIds = new Set();
  for (const lesson of uf1841.lecciones) {
    assert.ok(/^uf1841-l\d+$/.test(lesson.id), `id de lección inválido: ${lesson.id}`);
    assert.equal(lessonIds.has(lesson.id), false, `id duplicado: ${lesson.id}`);
    lessonIds.add(lesson.id);
    assert.ok(typeof lesson.refOficial === 'string' && lesson.refOficial.includes('UF1841'));
    for (const field of ['titulo', 'oficial', 'explicacion', 'moderno']) {
      assert.ok(isLocalized(lesson[field]), `${lesson.id}.${field} incompleto en CA/ES/EN`);
    }
    assert.ok(Array.isArray(lesson.comparativa) && lesson.comparativa.length > 0);
    for (const item of lesson.comparativa) {
      assert.ok(isLocalized(item.etiqueta), `${lesson.id} comparativa sin etiqueta trilingüe`);
      assert.ok(typeof item.antiguo === 'string' && item.antiguo.trim().length > 0);
      assert.ok(typeof item.actual === 'string' && item.actual.trim().length > 0);
    }
    assert.ok(Array.isArray(lesson.puntosClave) && lesson.puntosClave.length >= 3);
    for (const point of lesson.puntosClave) assert.ok(isLocalized(point));
  }
});

check('UF1841: banco de preguntas válido (4 opciones, índice correcto, explicación trilingüe)', () => {
  const questionIds = new Set();
  for (const lesson of uf1841.lecciones) {
    assert.ok(Array.isArray(lesson.preguntas) && lesson.preguntas.length >= 3);
    for (const question of lesson.preguntas) {
      assert.ok(/^uf1841-l\d+-q\d+$/.test(question.id), `id de pregunta inválido: ${question.id}`);
      assert.equal(questionIds.has(question.id), false, `id duplicado: ${question.id}`);
      questionIds.add(question.id);
      assert.ok(isLocalized(question.enunciado));
      assert.ok(isLocalized(question.explicacion));
      assert.ok(Array.isArray(question.opciones) && question.opciones.length === 4);
      for (const option of question.opciones) assert.ok(isLocalized(option));
      assert.ok(Number.isInteger(question.correcta));
      assert.ok(question.correcta >= 0 && question.correcta < question.opciones.length);
    }
  }
});

check('UF1841: textos catalanes sin filtraciones en castellano detectadas', () => {
  const rawCa = JSON.stringify(uf1841, (key, value) => (key === 'ca' ? value : value));
  const caStrings = [];
  (function collect(value, key) {
    if (typeof value === 'string' && key === 'ca') caStrings.push(value);
    else if (value && typeof value === 'object') {
      for (const [childKey, childValue] of Object.entries(value)) collect(childValue, childKey);
    }
  })(uf1841, null);
  const leaks = ['La validez', 'cómo', 'propiedades', 'El diseño responsive', "d'fàcil"];
  for (const caText of caStrings) {
    for (const leak of leaks) {
      assert.equal(caText.includes(leak), false, `Posible castellano en CA: "${leak}" en "${caText}"`);
    }
  }
  assert.ok(caStrings.length > 0 && rawCa.length > 0);
});

// ---------------------------------------------------------------------------
// 2. Núcleo de progreso (puro, inmutable, tolerante a datos corruptos)
// ---------------------------------------------------------------------------
check('Progreso inicial: versión 1, sin lecciones y sin estado compartido', () => {
  const a = createInitialProgress();
  const b = createInitialProgress();
  assert.deepEqual(a, { version: PROGRESS_VERSION, lessons: {} });
  a.lessons['uf1841-l1'] = { read: true, bestPercent: 100, attempts: 1, passed: true };
  assert.deepEqual(b.lessons, {});
});

check('normalizeProgress: entradas nulas, corruptas o manipuladas caen a un estado limpio', () => {
  assert.deepEqual(normalizeProgress(null), createInitialProgress());
  assert.deepEqual(normalizeProgress('texto'), createInitialProgress());
  assert.deepEqual(normalizeProgress({ lessons: [] }), createInitialProgress());

  const malicious = JSON.parse(
    '{"version":99,"lessons":{"__proto__":{"read":true},"constructor":{"read":true},"bad id!":{"read":true},"uf1841-l2":"roto","uf1841-l3":null}}'
  );
  const normalized = normalizeProgress(malicious);
  assert.deepEqual(normalized, createInitialProgress());
  assert.equal({}.polluted, undefined);
});

check('normalizeProgress: límites numéricos y passed derivado del mejor porcentaje', () => {
  const raw = {
    version: 99,
    lessons: {
      'uf1841-l1': { read: true, bestPercent: 88.9, attempts: 3.7, passed: false },
      'uf1841-l2': { read: 'sí', bestPercent: 999, attempts: -5, passed: true },
      'uf1841-l3': { read: false, bestPercent: '80', attempts: '2', passed: true },
      'uf1841-l4': { read: true, bestPercent: 20, attempts: 1200, passed: true },
    },
  };
  const normalized = normalizeProgress(raw);
  assert.deepEqual(normalized.lessons['uf1841-l1'], {
    read: true,
    bestPercent: 89,
    attempts: 3,
    passed: true,
  });
  assert.deepEqual(normalized.lessons['uf1841-l2'], {
    read: false,
    bestPercent: 100,
    attempts: 0,
    passed: true,
  });
  assert.deepEqual(normalized.lessons['uf1841-l3'], {
    read: false,
    bestPercent: 0,
    attempts: 0,
    passed: false,
  });
  assert.deepEqual(normalized.lessons['uf1841-l4'], {
    read: true,
    bestPercent: 20,
    attempts: MAX_ATTEMPTS,
    passed: false,
  });
});

check('recordLessonRead: inmutable, marca lectura sin superar la misión e ignora ids inválidos', () => {
  const p0 = createInitialProgress();
  const p1 = recordLessonRead(p0, 'uf1841-l1');
  assert.deepEqual(p0.lessons, {});
  assert.equal(getLessonProgress(p1, 'uf1841-l1').read, true);
  assert.equal(getLessonProgress(p1, 'uf1841-l1').passed, false);
  assert.equal(getLessonProgress(p1, 'uf1841-l1').attempts, 0);

  const p2 = recordLessonRead(p1, 'id inválido!');
  assert.deepEqual(p2, p1);
  assert.equal(ACADEMIA_STORAGE_KEY, 'academia_progress_v1');
});

check('scoreQuiz: umbral 75 %, respuestas ausentes o fuera de rango cuentan como incorrectas', () => {
  assert.equal(PASS_THRESHOLD, 75);
  const questions = uf1841.lecciones[0].preguntas;
  const correctAnswers = questions.map((question) => question.correcta);

  const allOk = scoreQuiz(questions, correctAnswers);
  assert.equal(allOk.correctCount, 4);
  assert.equal(allOk.percent, 100);
  assert.equal(allOk.passed, true);

  const threeOfFour = scoreQuiz(questions, [correctAnswers[0], correctAnswers[1], correctAnswers[2], -1]);
  assert.equal(threeOfFour.correctCount, 3);
  assert.equal(threeOfFour.percent, 75);
  assert.equal(threeOfFour.passed, true);
  assert.equal(threeOfFour.answeredCount, 3);

  const twoOfFour = scoreQuiz(questions, [correctAnswers[0], correctAnswers[1], null, 99]);
  assert.equal(twoOfFour.correctCount, 2);
  assert.equal(twoOfFour.percent, 50);
  assert.equal(twoOfFour.passed, false);

  const strict = scoreQuiz(questions, [correctAnswers[0], correctAnswers[1], correctAnswers[2], -1], 80);
  assert.equal(strict.passed, false, 'umbral personalizado de 80 % no debe superarse con 75 %');

  const empty = scoreQuiz([], []);
  assert.equal(empty.total, 0);
  assert.equal(empty.passed, false);
  assert.equal(empty.percent, 0);
});

check('recordQuizResult: conserva el mejor resultado, acumula intentos y no pierde la superación', () => {
  const p0 = createInitialProgress();
  const r1 = recordQuizResult(p0, 'uf1841-l1', 2, 4);
  assert.equal(r1.valid, true);
  assert.equal(r1.percent, 50);
  assert.equal(r1.passed, false);
  assert.equal(r1.improved, true);
  assert.deepEqual(p0.lessons, {}, 'no debe mutar la entrada');

  assert.deepEqual(r1.progress.lessons['uf1841-l1'], {
    read: true,
    bestPercent: 50,
    attempts: 1,
    passed: false,
  });

  const r2 = recordQuizResult(r1.progress, 'uf1841-l1', 3, 4);
  assert.equal(r2.percent, 75);
  assert.equal(r2.passed, true);
  assert.equal(r2.improved, true);
  assert.deepEqual(r2.progress.lessons['uf1841-l1'], {
    read: true,
    bestPercent: 75,
    attempts: 2,
    passed: true,
  });

  const r3 = recordQuizResult(r2.progress, 'uf1841-l1', 1, 4);
  assert.equal(r3.percent, 25);
  assert.equal(r3.passed, false, 'el intento actual no supera el umbral');
  assert.equal(r3.improved, false);
  assert.deepEqual(r3.progress.lessons['uf1841-l1'], {
    read: true,
    bestPercent: 75,
    attempts: 3,
    passed: true,
  });

  const invalid = recordQuizResult(r3.progress, 'uf1841-l1', 99, 0);
  assert.equal(invalid.valid, false);
  assert.equal(invalid.percent, 0);
  assert.deepEqual(invalid.progress, r3.progress);

  const invalidId = recordQuizResult(r3.progress, '../otro', 4, 4);
  assert.equal(invalidId.valid, false);
  assert.deepEqual(invalidId.progress.lessons, r3.progress.lessons);
});

check('computeUfProgress: 4 lecciones, porcentaje por misiones superadas e insignia al completar', () => {
  let progressState = createInitialProgress();
  progressState = recordLessonRead(progressState, 'uf1841-l1');
  progressState = recordLessonRead(progressState, 'uf1841-l2');
  progressState = recordQuizResult(progressState, 'uf1841-l1', 3, 4).progress;
  progressState = recordQuizResult(progressState, 'uf1841-l2', 4, 4).progress;

  const partial = computeUfProgress(progressState, uf1841);
  assert.equal(partial.total, 4);
  assert.equal(partial.passedCount, 2);
  assert.equal(partial.readCount, 2);
  assert.equal(partial.percent, 50);
  assert.equal(partial.completed, false);
  assert.equal(partial.lessons.find((lesson) => lesson.id === 'uf1841-l1').bestPercent, 75);
  assert.equal(partial.lessons.find((lesson) => lesson.id === 'uf1841-l3').read, false);

  let completed = progressState;
  for (const lesson of uf1841.lecciones) completed = recordQuizResult(completed, lesson.id, 4, 4).progress;
  const full = computeUfProgress(completed, uf1841);
  assert.equal(full.passedCount, 4);
  assert.equal(full.percent, 100);
  assert.equal(full.completed, true);
});

check('computeCampaignProgress: solo cuenta zonas disponibles y calcula insignias', () => {
  const initial = computeCampaignProgress(createInitialProgress(), syllabus, { UF1841: uf1841 });
  assert.equal(initial.total, 4);
  assert.equal(initial.passed, 0);
  assert.equal(initial.availableZones, 1);
  assert.equal(initial.badges, 0);
  assert.equal(initial.zones.length, 1);

  let progressState = createInitialProgress();
  for (const lesson of uf1841.lecciones) {
    progressState = recordQuizResult(progressState, lesson.id, 4, 4).progress;
  }
  const done = computeCampaignProgress(progressState, syllabus, { UF1841: uf1841 });
  assert.equal(done.passed, 4);
  assert.equal(done.percent, 100);
  assert.equal(done.badges, 1);
  assert.equal(done.zones[0].completed, true);
});

// ---------------------------------------------------------------------------
// 3. Vista Academia, navegación e i18n
// ---------------------------------------------------------------------------
const academiaJs = fs.readFileSync(path.join(FRONTEND_DIR, 'js', 'modules', 'academia.js'), 'utf8');
const appJs = fs.readFileSync(path.join(FRONTEND_DIR, 'js', 'app.js'), 'utf8');
const indexHtml = fs.readFileSync(path.join(FRONTEND_DIR, 'index.html'), 'utf8');
const dictionaries = Object.fromEntries(
  LANGS.map((lang) => [lang, readJson(path.join(FRONTEND_DIR, 'i18n', `${lang}.json`))])
);

check('Integración: botón de navegación Academia, import en app.js y guarda de vista asíncrona', () => {
  assert.ok(indexHtml.includes('data-view="academia"'));
  assert.ok(indexHtml.includes('data-i18n="nav_academia"'));
  assert.ok(appJs.includes("from './modules/academia.js'"));
  assert.ok(appJs.includes("safeView === 'academia'"));
  assert.ok(appJs.includes('container.dataset.view = safeView'));
});

check('Seguridad: Academia no usa eval, new Function ni estilos inline', () => {
  assert.equal(/\beval\s*\(/.test(academiaJs), false);
  assert.equal(/new\s+Function\s*\(/.test(academiaJs), false);
  assert.equal(/\sstyle\s*=\s*["'`]/i.test(academiaJs), false);
});

check('i18n: todas las claves usadas por Academia existen en CA, ES y EN', () => {
  const usedKeys = new Set();
  for (const match of academiaJs.matchAll(/i18n\.t\('([^']+)'\)/g)) usedKeys.add(match[1]);
  assert.ok(usedKeys.size >= 40, `Solo se detectaron ${usedKeys.size} claves i18n en academia.js`);
  for (const lang of LANGS) {
    for (const key of usedKeys) {
      assert.ok(
        typeof dictionaries[lang][key] === 'string' && dictionaries[lang][key].length > 0,
        `Falta ${key} en ${lang}.json`
      );
    }
  }
  assert.ok(dictionaries.ca.nav_academia && dictionaries.es.nav_academia && dictionaries.en.nav_academia);
});

console.log(`\n📊 Resultado Academia: ${passed} pruebas superadas | ${errors} errores.\n`);
if (errors > 0) process.exit(1);
