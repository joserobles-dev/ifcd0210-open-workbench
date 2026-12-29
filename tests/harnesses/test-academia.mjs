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
  getLabProgress,
  recordLabResult,
  computeUfLabProgress,
  computeCampaignLabProgress,
} from '../../src/frontend/js/core/academia-progress.js';
import {
  LAB_TYPES,
  isSupportedLabType,
  isValidLabId,
  listLessonLabs,
  parseFillTemplate,
  createOrderedLab,
  evaluateLabExercise,
} from '../../src/frontend/js/core/academia-lab.js';
import {
  THEME_ARCADE,
  THEME_CLASSIC,
  THEME_FICHA,
  THEME_STORAGE_KEY,
  normalizeTheme,
  resolveTheme,
  applyDocumentTheme,
} from '../../src/frontend/js/core/theme.js';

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
// 1. Contenido: syllabus y UF1841, UF1842, UF1843
// ---------------------------------------------------------------------------
const syllabus = readJson(path.join(DATA_DIR, 'syllabus.json'));
const uf1841 = readJson(path.join(DATA_DIR, 'uf1841.json'));
const uf1842 = readJson(path.join(DATA_DIR, 'uf1842.json'));
const uf1843 = readJson(path.join(DATA_DIR, 'uf1843.json'));
const ufByCode = { UF1841: uf1841, UF1842: uf1842, UF1843: uf1843 };
const availableUFs = Object.values(ufByCode);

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

check('Syllabus: UF1841, UF1842 y UF1843 disponibles con su archivo; el resto próximamente', () => {
  const zones = syllabus.regiones.flatMap((region) => region.zonas);
  const expected = { UF1841: 'uf1841.json', UF1842: 'uf1842.json', UF1843: 'uf1843.json' };
  for (const [code, file] of Object.entries(expected)) {
    const zone = zones.find((item) => item.codigo === code);
    assert.ok(zone, `falta la zona ${code}`);
    assert.equal(zone.estado, 'disponible');
    assert.equal(zone.archivo, file);
  }
  const available = zones.filter((zone) => zone.estado === 'disponible');
  assert.equal(available.length, 3, 'Solo UF1841, UF1842 y UF1843 deben estar disponibles en este corte');
  for (const zone of zones.filter((item) => item.estado === 'proximamente')) {
    assert.equal(zone.archivo, null, `${zone.codigo} aún no debe tener archivo`);
  }
});

check('Syllabus y contenidos no convierten horas ni fechas en progreso de juego', () => {
  const forbidden = ['horas', 'duracion', 'duración', 'fechas', 'calendario'];
  for (const doc of [syllabus, ...availableUFs]) {
    for (const key of forbidden) {
      assert.equal(Object.prototype.hasOwnProperty.call(doc, key), false);
    }
  }
});

check('UF1841, UF1842 y UF1843: metadatos oficiales de MF0491_3 y 4 lecciones cada una', () => {
  assert.deepEqual(
    availableUFs.map((uf) => uf.uf),
    ['UF1841', 'UF1842', 'UF1843']
  );
  for (const uf of availableUFs) {
    assert.equal(uf.modulo, 'MF0491_3');
    assert.equal(uf.boe, 'BOE-A-2011-19503');
    assert.equal(uf.lecciones.length, 4, `${uf.uf} debe tener 4 lecciones`);
  }
});

check('UF1841, UF1842 y UF1843: lecciones con referencia oficial, explicación trilingüe, código y puntos clave', () => {
  const lessonIds = new Set();
  for (const uf of availableUFs) {
    const prefix = uf.uf.toLowerCase();
    for (const lesson of uf.lecciones) {
      assert.ok(new RegExp(`^${prefix}-l\\d+$`).test(lesson.id), `id de lección inválido: ${lesson.id}`);
      assert.equal(lessonIds.has(lesson.id), false, `id duplicado: ${lesson.id}`);
      lessonIds.add(lesson.id);
      assert.ok(typeof lesson.refOficial === 'string' && lesson.refOficial.includes(uf.uf));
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
  }
  assert.equal(lessonIds.size, 12);
});

check('UF1841, UF1842 y UF1843: banco de preguntas válido (4 opciones, índice correcto, explicación trilingüe)', () => {
  const questionIds = new Set();
  for (const uf of availableUFs) {
    const prefix = uf.uf.toLowerCase();
    for (const lesson of uf.lecciones) {
      assert.ok(Array.isArray(lesson.preguntas) && lesson.preguntas.length >= 3);
      for (const question of lesson.preguntas) {
        assert.ok(
          new RegExp(`^${prefix}-l\\d+-q\\d+$`).test(question.id),
          `id de pregunta inválido: ${question.id}`
        );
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
  }
  assert.ok(questionIds.size >= 36, `Se esperaban al menos 36 preguntas y hay ${questionIds.size}`);
});

check('UF1841, UF1842 y UF1843: laboratorio determinista con los 4 tipos por UF y estructura válida', () => {
  const labIds = new Set();
  for (const uf of availableUFs) {
    const prefix = uf.uf.toLowerCase();
    const types = new Set();
    for (const lesson of uf.lecciones) {
      assert.ok(
        Array.isArray(lesson.laboratorio) && lesson.laboratorio.length >= 1,
        `${lesson.id} debe tener al menos un ejercicio de laboratorio`
      );
      for (const exercise of lesson.laboratorio) {
        assert.ok(
          new RegExp(`^${prefix}-l\\d+-lab\\d+$`).test(exercise.id),
          `id de laboratorio inválido: ${exercise.id}`
        );
        assert.equal(labIds.has(exercise.id), false, `id de laboratorio duplicado: ${exercise.id}`);
        labIds.add(exercise.id);
        assert.ok(isSupportedLabType(exercise.tipo), `tipo no soportado en ${exercise.id}`);
        types.add(exercise.tipo);
        assert.ok(isLocalized(exercise.enunciado), `${exercise.id}.enunciado incompleto`);
        assert.ok(isLocalized(exercise.explicacion), `${exercise.id}.explicacion incompleta`);
        const evaluation = evaluateLabExercise(exercise, null);
        assert.equal(evaluation.valid, true, `${exercise.id} no es estructuralmente válido`);

        if (exercise.tipo === LAB_TYPES.FILL) {
          assert.ok(Array.isArray(exercise.banco) && exercise.banco.length >= 2);
          assert.ok(Array.isArray(exercise.solucion) && exercise.solucion.length >= 1);
          for (const token of exercise.solucion) {
            assert.ok(typeof token === 'string' && exercise.banco.includes(token));
          }
          if (typeof exercise.plantilla === 'string') {
            assert.ok(exercise.plantilla.trim().length > 0, `${exercise.id}.plantilla vacía`);
            const parsed = parseFillTemplate(exercise.plantilla);
            assert.equal(parsed.valid, true, `${exercise.id} plantilla inválida`);
            assert.equal(parsed.blanks, exercise.solucion.length);
          } else {
            assert.ok(isLocalized(exercise.plantilla), `${exercise.id}.plantilla incompleta`);
            for (const lang of LANGS) {
              const parsed = parseFillTemplate(exercise.plantilla[lang]);
              assert.equal(parsed.valid, true, `${exercise.id} plantilla ${lang} inválida`);
              assert.equal(parsed.blanks, exercise.solucion.length);
            }
          }
        } else if (exercise.tipo === LAB_TYPES.ORDER) {
          assert.ok(Array.isArray(exercise.bloques) && exercise.bloques.length >= 2);
          for (const block of exercise.bloques) {
            assert.ok(typeof block === 'string' && block.trim().length > 0);
          }
        } else {
          assert.ok(Array.isArray(exercise.opciones) && exercise.opciones.length >= 2);
          for (const option of exercise.opciones) assert.ok(isLocalized(option));
          assert.ok(Number.isInteger(exercise.correcta));
          assert.ok(exercise.correcta >= 0 && exercise.correcta < exercise.opciones.length);
        }
      }
    }
    assert.deepEqual([...types].sort(), ['fill', 'order', 'predict', 'review']);
  }
  assert.equal(labIds.size, 12);
});

check('UF1841, UF1842 y UF1843: textos catalanes sin filtraciones en castellano detectadas', () => {
  const caStrings = [];
  for (const uf of availableUFs) {
    (function collect(value, key) {
      if (typeof value === 'string' && key === 'ca') caStrings.push(value);
      else if (value && typeof value === 'object') {
        for (const [childKey, childValue] of Object.entries(value)) collect(childValue, childKey);
      }
    })(uf, null);
  }
  const leaks = [
    'La validez',
    'cómo',
    'propiedades',
    'El diseño responsive',
    "d'fàcil",
    'sencill',
    'usuario',
    'formulario',
    'interfaz',
    'imagen',
    'botón',
    'enlace',
    'teclado',
    'archivo',
    'lenguaje',
    'código',
  ];
  for (const caText of caStrings) {
    for (const leak of leaks) {
      assert.equal(caText.includes(leak), false, `Posible castellano en CA: "${leak}" en "${caText}"`);
    }
  }
  assert.ok(caStrings.length >= 150, `Se esperaban textos CA y solo hay ${caStrings.length}`);
});

// ---------------------------------------------------------------------------
// 2. Núcleo de progreso (puro, inmutable, tolerante a datos corruptos)
// ---------------------------------------------------------------------------
check('Progreso inicial: versión 1, sin lecciones ni laboratorios y sin estado compartido', () => {
  const a = createInitialProgress();
  const b = createInitialProgress();
  assert.deepEqual(a, { version: PROGRESS_VERSION, lessons: {}, labs: {} });
  a.lessons['uf1841-l1'] = { read: true, bestPercent: 100, attempts: 1, passed: true };
  a.labs['uf1841-l1-lab1'] = { completed: true, attempts: 1 };
  assert.deepEqual(b.lessons, {});
  assert.deepEqual(b.labs, {});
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

check('normalizeProgress: progreso antiguo sin labs y laboratorios corruptos normalizados', () => {
  const legacy = normalizeProgress({
    version: PROGRESS_VERSION,
    lessons: {
      'uf1841-l1': { read: true, bestPercent: 100, attempts: 1, passed: true },
    },
  });
  assert.deepEqual(legacy.labs, {});
  assert.deepEqual(legacy.lessons['uf1841-l1'], {
    read: true,
    bestPercent: 100,
    attempts: 1,
    passed: true,
  });

  const raw = JSON.parse(
    '{"version":99,"labs":{"__proto__":{"completed":true,"attempts":1},"constructor":{"completed":true},"bad id!":{"completed":true},"uf1841-l1-lab1":{"completed":true,"attempts":0},"uf1841-l2-lab1":{"completed":false,"attempts":-4},"uf1841-l3-lab1":"roto"}}'
  );
  const normalized = normalizeProgress(raw);
  assert.deepEqual(normalized.labs, {
    'uf1841-l1-lab1': { completed: true, attempts: 1 },
    'uf1841-l2-lab1': { completed: false, attempts: 0 },
  });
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
  const initial = computeCampaignProgress(createInitialProgress(), syllabus, ufByCode);
  assert.equal(initial.total, 12);
  assert.equal(initial.passed, 0);
  assert.equal(initial.availableZones, 3);
  assert.equal(initial.badges, 0);
  assert.equal(initial.zones.length, 3);
  assert.deepEqual(
    initial.zones.map((zone) => zone.codigo),
    ['UF1841', 'UF1842', 'UF1843']
  );

  let oneUf = createInitialProgress();
  for (const lesson of uf1841.lecciones) {
    oneUf = recordQuizResult(oneUf, lesson.id, 4, 4).progress;
  }
  const partial = computeCampaignProgress(oneUf, syllabus, ufByCode);
  assert.equal(partial.passed, 4);
  assert.equal(partial.percent, 33);
  assert.equal(partial.badges, 1);
  assert.equal(partial.zones[0].completed, true);
  assert.equal(partial.zones[1].completed, false);
  assert.equal(partial.zones[2].completed, false);

  let progressState = oneUf;
  for (const uf of [uf1842, uf1843]) {
    for (const lesson of uf.lecciones) {
      progressState = recordQuizResult(progressState, lesson.id, 4, 4).progress;
    }
  }
  const done = computeCampaignProgress(progressState, syllabus, ufByCode);
  assert.equal(done.passed, 12);
  assert.equal(done.percent, 100);
  assert.equal(done.badges, 3);
  assert.ok(done.zones.every((zone) => zone.completed));
});

// ---------------------------------------------------------------------------
// 2b. Laboratorio autocorregible determinista (sin ejecutar código alumnado)
// ---------------------------------------------------------------------------
check('Laboratorio: plantilla de huecos, ids y tipos soportados', () => {
  assert.deepEqual(LAB_TYPES, { ORDER: 'order', FILL: 'fill', PREDICT: 'predict', REVIEW: 'review' });
  assert.equal(isSupportedLabType('order'), true);
  assert.equal(isSupportedLabType('exec'), false);
  assert.equal(isSupportedLabType(null), false);
  assert.equal(isValidLabId('uf1841-l1-lab1'), true);
  assert.equal(isValidLabId('__proto__'), false);
  assert.equal(isValidLabId('../otro'), false);
  assert.equal(isValidLabId(''), false);

  const parsed = parseFillTemplate('a {{1}} b {{2}}');
  assert.equal(parsed.valid, true);
  assert.equal(parsed.blanks, 2);
  assert.deepEqual(parsed.parts, [
    { type: 'text', value: 'a ' },
    { type: 'blank', index: 0 },
    { type: 'text', value: ' b ' },
    { type: 'blank', index: 1 },
  ]);
  assert.equal(parseFillTemplate('sin huecos').valid, false);
  assert.equal(parseFillTemplate('{{2}}').valid, false);
  assert.equal(parseFillTemplate('{{1}} {{3}}').valid, false);
  assert.equal(parseFillTemplate('').valid, false);
  assert.equal(parseFillTemplate(null).valid, false);
});

check('Laboratorio: permutación inicial determinista y nunca resuelta de salida', () => {
  const blocks = ['a', 'b', 'c', 'd'];
  const first = createOrderedLab('uf1841-l3-lab1', blocks);
  const second = createOrderedLab('uf1841-l3-lab1', blocks);
  assert.deepEqual(first, second);
  assert.deepEqual([...first].sort(), [0, 1, 2, 3]);
  assert.notDeepEqual(first, [0, 1, 2, 3]);
  assert.deepEqual(createOrderedLab('x', []), []);
  assert.deepEqual(createOrderedLab('x', ['a']), [0]);
  const two = createOrderedLab('x', ['a', 'b']);
  assert.deepEqual(two, [1, 0]);
});

check('Laboratorio: evaluador order detecta incompletos, duplicados y solución', () => {
  const exercise = uf1841.lecciones[2].laboratorio[0];
  assert.equal(exercise.tipo, 'order');
  const solution = exercise.bloques.map((_, index) => index);
  const solved = evaluateLabExercise(exercise, solution);
  assert.equal(solved.valid, true);
  assert.equal(solved.answered, true);
  assert.equal(solved.correct, true);

  const shuffled = createOrderedLab(exercise.id, exercise.bloques);
  const wrong = evaluateLabExercise(exercise, shuffled);
  assert.equal(wrong.answered, true);
  assert.equal(wrong.correct, false);

  const incomplete = evaluateLabExercise(exercise, [0, 1]);
  assert.equal(incomplete.valid, true);
  assert.equal(incomplete.answered, false);
  assert.equal(incomplete.correct, false);

  const duplicated = evaluateLabExercise(exercise, [0, 0, 1, 2, 3, 4, 5]);
  assert.equal(duplicated.answered, false);

  const malformed = evaluateLabExercise(exercise, '0,1,2,3,4,5,6');
  assert.equal(malformed.answered, false);

  const response = [...solution];
  evaluateLabExercise(exercise, response);
  assert.deepEqual(response, solution);
});

check('Laboratorio: evaluador fill exige todos los huecos y tolera ejercicios mal formados', () => {
  const exercise = uf1843.lecciones[0].laboratorio[0];
  assert.equal(exercise.tipo, 'fill');
  const correct = evaluateLabExercise(exercise, exercise.solucion);
  assert.equal(correct.valid, true);
  assert.equal(correct.answered, true);
  assert.equal(correct.correct, true);

  const wrong = evaluateLabExercise(exercise, [exercise.solucion[0], 'A', 'manual']);
  assert.equal(wrong.answered, true);
  assert.equal(wrong.correct, false);

  const incomplete = evaluateLabExercise(exercise, [exercise.solucion[0], '', 'manual']);
  assert.equal(incomplete.answered, false);
  assert.equal(incomplete.correct, false);

  const missing = evaluateLabExercise(exercise, [exercise.solucion[0]]);
  assert.equal(missing.answered, false);

  const notArray = evaluateLabExercise(exercise, 'AAA');
  assert.equal(notArray.answered, false);

  const badTemplate = evaluateLabExercise(
    { id: 'uf1841-l1-lab9', tipo: 'fill', plantilla: '{{2}}', banco: ['a'], solucion: ['a'] },
    ['a']
  );
  assert.equal(badTemplate.valid, false);
  assert.equal(badTemplate.answered, false);

  const badToken = evaluateLabExercise(
    { id: 'uf1841-l1-lab9', tipo: 'fill', plantilla: '{{1}}', banco: ['a'], solucion: ['b'] },
    ['b']
  );
  assert.equal(badToken.valid, false);
});

check('Laboratorio: evaluador predict/review valida índice, opciones y ejercicio', () => {
  const predict = uf1842.lecciones[1].laboratorio[0];
  assert.equal(predict.tipo, 'predict');
  const ok = evaluateLabExercise(predict, predict.correcta);
  assert.equal(ok.valid, true);
  assert.equal(ok.answered, true);
  assert.equal(ok.correct, true);

  const wrong = evaluateLabExercise(predict, (predict.correcta + 1) % predict.opciones.length);
  assert.equal(wrong.answered, true);
  assert.equal(wrong.correct, false);

  for (const response of [-1, 99, '1', null, undefined, 1.5]) {
    const result = evaluateLabExercise(predict, response);
    assert.equal(result.valid, true);
    assert.equal(result.answered, false, `respuesta inválida ${String(response)}`);
    assert.equal(result.correct, false);
  }

  const badCorrect = evaluateLabExercise(
    { id: 'x-lab1', tipo: 'review', opciones: ['a', 'b'], correcta: 5 },
    0
  );
  assert.equal(badCorrect.valid, false);

  for (const invalid of [null, 'texto', { id: 'x-lab1', tipo: 'exec' }, { id: 'mal id', tipo: 'order' }]) {
    const result = evaluateLabExercise(invalid, 0);
    assert.equal(result.valid, false);
    assert.equal(result.answered, false);
    assert.equal(result.correct, false);
  }
  assert.deepEqual(listLessonLabs({ laboratorio: [null, { id: 'x-lab1', tipo: 'exec' }] }), []);
});

check('Laboratorio: progreso inmutable, conserva resuelto y calcula UF y campaña', () => {
  const p0 = createInitialProgress();
  const failed = recordLabResult(p0, 'uf1841-l1-lab1', false);
  assert.equal(failed.valid, true);
  assert.equal(failed.completed, false);
  assert.equal(failed.firstCompletion, false);
  assert.equal(failed.attempts, 1);
  assert.deepEqual(p0.labs, {});

  const truthyString = recordLabResult(failed.progress, 'uf1841-l1-lab1', 'sí');
  assert.equal(truthyString.completed, false);
  assert.equal(truthyString.attempts, 2);

  const solved = recordLabResult(truthyString.progress, 'uf1841-l1-lab1', true);
  assert.equal(solved.completed, true);
  assert.equal(solved.firstCompletion, true);
  assert.equal(solved.attempts, 3);
  assert.deepEqual(getLabProgress(solved.progress, 'uf1841-l1-lab1'), {
    completed: true,
    attempts: 3,
  });

  const repeated = recordLabResult(solved.progress, 'uf1841-l1-lab1', false);
  assert.equal(repeated.completed, true, 'un acierto no se pierde al fallar después');
  assert.equal(repeated.firstCompletion, false);
  assert.equal(getLabProgress(repeated.progress, 'uf1841-l1-lab1').attempts, 4);

  const copy = getLabProgress(repeated.progress, 'uf1841-l1-lab1');
  copy.completed = false;
  assert.equal(getLabProgress(repeated.progress, 'uf1841-l1-lab1').completed, true);

  const invalid = recordLabResult(repeated.progress, '../otro', true);
  assert.equal(invalid.valid, false);
  assert.deepEqual(invalid.progress, repeated.progress);
  assert.deepEqual(getLabProgress(repeated.progress, 'inexistente'), {
    completed: false,
    attempts: 0,
  });

  const ufInitial = computeUfLabProgress(createInitialProgress(), uf1841);
  assert.equal(ufInitial.total, 4);
  assert.equal(ufInitial.completed, 0);
  assert.equal(ufInitial.percent, 0);
  const ufOne = computeUfLabProgress(solved.progress, uf1841);
  assert.equal(ufOne.completed, 1);
  assert.equal(ufOne.percent, 25);
  assert.equal(ufOne.exercises.find((item) => item.id === 'uf1841-l1-lab1').completed, true);

  const campaignInitial = computeCampaignLabProgress(createInitialProgress(), syllabus, ufByCode);
  assert.equal(campaignInitial.total, 12);
  assert.equal(campaignInitial.completed, 0);
  assert.equal(campaignInitial.zones.length, 3);

  let allUf1 = createInitialProgress();
  for (const lesson of uf1841.lecciones) {
    for (const exercise of lesson.laboratorio) {
      allUf1 = recordLabResult(allUf1, exercise.id, true).progress;
    }
  }
  const campaignPartial = computeCampaignLabProgress(allUf1, syllabus, ufByCode);
  assert.equal(campaignPartial.completed, 4);
  assert.equal(campaignPartial.percent, 33);
  assert.equal(campaignPartial.zones[0].completed, 4);
  assert.equal(campaignPartial.zones[1].completed, 0);

  const missionsUnaffected = computeCampaignProgress(allUf1, syllabus, ufByCode);
  assert.equal(missionsUnaffected.passed, 0, 'los laboratorios no alteran las misiones superadas');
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

check('Seguridad: Academia y laboratorio no usan eval, new Function ni estilos inline', () => {
  const labJs = fs.readFileSync(path.join(FRONTEND_DIR, 'js', 'core', 'academia-lab.js'), 'utf8');
  assert.equal(/\beval\s*\(/.test(academiaJs), false);
  assert.equal(/new\s+Function\s*\(/.test(academiaJs), false);
  assert.equal(/\sstyle\s*=\s*["'`]/i.test(academiaJs), false);
  assert.equal(/\beval\s*\(/.test(labJs), false);
  assert.equal(/new\s+Function\s*\(/.test(labJs), false);
  assert.equal(/\sstyle\s*=\s*["'`]/i.test(labJs), false);
  assert.equal(/Math\.random\s*\(/.test(labJs), false, 'el laboratorio debe ser determinista');
  assert.ok(academiaJs.includes('renderLab('));
  assert.ok(academiaJs.includes('evaluateLabExercise('));
  assert.ok(academiaJs.includes('data-lab-blank'));
  assert.ok(academiaJs.includes('data-lab-move'));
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
  const labKeys = [
    'academia_lesson_lab',
    'academia_lab_heading',
    'academia_lab_intro',
    'academia_lab_type_order',
    'academia_lab_type_fill',
    'academia_lab_type_predict',
    'academia_lab_type_review',
    'academia_lab_move_up',
    'academia_lab_move_down',
    'academia_lab_check',
    'academia_lab_incomplete',
    'academia_lab_correct',
    'academia_lab_incorrect',
    'academia_lab_retry',
    'academia_lab_status_done',
    'academia_lab_status_pending',
    'academia_lab_progress',
    'academia_lab_progress_aria',
  ];
  for (const lang of LANGS) {
    for (const key of labKeys) {
      assert.ok(
        typeof dictionaries[lang][key] === 'string' && dictionaries[lang][key].length > 0,
        `Falta ${key} en ${lang}.json`
      );
    }
  }
});

// ---------------------------------------------------------------------------
// 4. Tema arcade opcional (ADR-004, A10) y contraste AAA
// ---------------------------------------------------------------------------
const tokensCss = fs.readFileSync(path.join(FRONTEND_DIR, 'css', 'tokens.css'), 'utf8');
const printCss = fs.readFileSync(path.join(FRONTEND_DIR, 'css', 'print.css'), 'utf8');

function parseThemeTokens(css, theme) {
  const start = css.indexOf(`:root[data-theme="${theme}"]`);
  assert.notEqual(start, -1, `No se encontró el bloque :root[data-theme="${theme}"]`);
  const open = css.indexOf('{', start);
  const close = css.indexOf('}', open);
  const block = css.slice(open + 1, close);
  const tokens = {};
  for (const match of block.matchAll(/--([a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6})\s*;/g)) {
    tokens[match[1]] = match[2].toLowerCase();
  }
  return { block, tokens };
}

function relativeLuminance(hex) {
  const raw = hex.replace('#', '');
  const channels = [0, 2, 4]
    .map((i) => parseInt(raw.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(a, b) {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

check('Tema arcade: normalización y resolución de superficie (app / ficha oficial)', () => {
  assert.equal(THEME_STORAGE_KEY, 'theme');
  assert.equal(normalizeTheme('arcade'), THEME_ARCADE);
  assert.equal(normalizeTheme('classic'), THEME_CLASSIC);
  for (const invalid of [null, undefined, '', 'oscuro', '__proto__', 'ficha']) {
    assert.equal(normalizeTheme(invalid), THEME_CLASSIC);
  }
  assert.equal(resolveTheme(THEME_ARCADE, 'app'), THEME_ARCADE);
  assert.equal(resolveTheme(THEME_ARCADE, 'official'), THEME_FICHA);
  assert.equal(resolveTheme(THEME_CLASSIC, 'app'), THEME_CLASSIC);
  assert.equal(resolveTheme(THEME_CLASSIC, 'official'), THEME_CLASSIC);

  const fakeDoc = { documentElement: { dataset: {} } };
  assert.equal(applyDocumentTheme(fakeDoc, THEME_ARCADE, 'app'), THEME_ARCADE);
  assert.equal(fakeDoc.documentElement.dataset.theme, THEME_ARCADE);
  assert.equal(applyDocumentTheme(fakeDoc, THEME_ARCADE, 'official'), THEME_FICHA);
  assert.equal(fakeDoc.documentElement.dataset.theme, THEME_FICHA);
});

check('Tema arcade: tokens oscuros AAA (>= 7:1) y prohibido #8B949E como texto', () => {
  const { block, tokens } = parseThemeTokens(tokensCss, 'arcade');
  assert.equal(block.toLowerCase().includes('#8b949e'), false, '#8B949E prohibido para texto normal');
  const required = [
    'bg-canvas',
    'bg-surface',
    'bg-surface-alt',
    'text-primary',
    'text-secondary',
    'text-muted',
    'text-inverse',
    'accent-primary',
    'accent-hover',
    'accent-tint',
    'status-ok-bg',
    'status-ok-text',
    'status-warn-bg',
    'status-warn-text',
    'status-err-bg',
    'status-err-text',
    'border-subtle',
    'border-strong',
    'focus-ring',
  ];
  for (const name of required) assert.ok(tokens[name], `Falta el token --${name} en el tema arcade`);
  const pairs = [
    ['text-primary', 'bg-canvas'],
    ['text-primary', 'bg-surface'],
    ['text-primary', 'bg-surface-alt'],
    ['text-secondary', 'bg-surface'],
    ['text-secondary', 'bg-surface-alt'],
    ['text-muted', 'bg-canvas'],
    ['text-muted', 'bg-surface'],
    ['text-muted', 'bg-surface-alt'],
    ['accent-primary', 'bg-canvas'],
    ['accent-primary', 'bg-surface'],
    ['accent-primary', 'bg-surface-alt'],
    ['accent-primary', 'accent-tint'],
    ['text-inverse', 'accent-primary'],
    ['text-inverse', 'accent-hover'],
    ['status-ok-text', 'status-ok-bg'],
    ['status-warn-text', 'status-warn-bg'],
    ['status-err-text', 'status-err-bg'],
    ['focus-ring', 'bg-surface'],
    ['focus-ring', 'bg-canvas'],
  ];
  for (const [fg, bg] of pairs) {
    const ratio = contrastRatio(tokens[fg], tokens[bg]);
    assert.ok(ratio >= 7, `Contraste insuficiente ${fg} sobre ${bg}: ${ratio.toFixed(2)}:1`);
  }
  assert.ok(
    contrastRatio(tokens['text-primary'], tokens['bg-canvas']) >= 16,
    'El texto principal del tema arcade debe superar 16:1'
  );
});

check('Tema arcade: selector, persistencia, prefers-reduced-motion y claves i18n en CA/ES/EN', () => {
  assert.ok(indexHtml.includes('id="theme-selector"'));
  assert.ok(indexHtml.includes('value="classic"'));
  assert.ok(indexHtml.includes('value="arcade"'));
  assert.equal(indexHtml.includes('data-theme="arcade"'), false, 'El tema arcade no debe activarse por defecto');
  assert.ok(appJs.includes("from './core/theme.js'"));
  assert.ok(appJs.includes("getElementById('theme-selector')"));
  assert.ok(appJs.includes('saveThemePreference'));
  assert.ok(academiaJs.includes('syncAcademiaTheme'));
  assert.ok(tokensCss.includes('@media (prefers-reduced-motion: reduce)'));
  assert.ok(printCss.includes(':root[data-theme]'), 'La impresión debe resetear los tokens de cualquier tema');
  assert.ok(printCss.includes('--text-primary: #0f172a'), 'La impresión desde arcade debe usar texto oscuro legible');
  assert.ok(printCss.includes('.prompt-output-box'), 'Los bloques de código deben imprimirse en negro sobre blanco');
  for (const lang of LANGS) {
    for (const key of ['theme_label', 'theme_classic', 'theme_arcade']) {
      assert.ok(
        typeof dictionaries[lang][key] === 'string' && dictionaries[lang][key].length > 0,
        `Falta ${key} en ${lang}.json`
      );
    }
  }
});

console.log(`\n📊 Resultado Academia: ${passed} pruebas superadas | ${errors} errores.\n`);
if (errors > 0) process.exit(1);
