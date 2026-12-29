/**
 * Núcleo puro de la Academia (sin DOM, sin red, sin localStorage).
 *
 * Gestiona el progreso local Zero-PII de la campaña de aprendizaje:
 * - lecciones leídas;
 * - mejor resultado de test (porcentaje 0–100) y número de intentos;
 * - superación de misión según umbral (75 % por defecto);
 * - laboratorio autocorregible: ejercicios resueltos e intentos;
 * - cálculo agregado por UF y por campaña.
 *
 * Reglas de diseño (ADR-004):
 * - inmutable: ninguna función modifica la entrada;
 * - tolerante a datos corruptos o manipulados en localStorage;
 * - sin horas ni fechas: el progreso se mide por misiones superadas;
 * - sin datos personales: solo ids de lección/ejercicio y números.
 */

import { isValidLabId, listLessonLabs } from './academia-lab.js';

export const PROGRESS_VERSION = 1;
export const PASS_THRESHOLD = 75;
export const ACADEMIA_STORAGE_KEY = 'academia_progress_v1';
export const MAX_ATTEMPTS = 999;

const LESSON_ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,63}$/i;
const RESERVED_IDS = new Set(['__proto__', 'constructor', 'prototype']);

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function safeId(value) {
  if (typeof value !== 'string') return null;
  const id = value.trim();
  if (!LESSON_ID_PATTERN.test(id) || RESERVED_IDS.has(id)) return null;
  return id;
}

function clampInteger(value, min, max) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.trunc(value)));
}

function clampRounded(value, min, max) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

function safeThreshold(threshold) {
  if (typeof threshold !== 'number' || !Number.isFinite(threshold)) return PASS_THRESHOLD;
  return clampInteger(threshold, 0, 100);
}

function emptyEntry() {
  return { read: false, bestPercent: 0, attempts: 0, passed: false };
}

function emptyLabEntry() {
  return { completed: false, attempts: 0 };
}

function normalizeEntry(raw) {
  if (!isPlainObject(raw)) return null;
  const read = raw.read === true;
  const bestPercent = clampRounded(raw.bestPercent, 0, 100);
  const attempts = clampInteger(raw.attempts, 0, MAX_ATTEMPTS);
  // `passed` se deriva del mejor porcentaje para que no pueda quedar incoherente.
  const passed = bestPercent >= PASS_THRESHOLD;
  return { read, bestPercent, attempts, passed };
}

function normalizeLabEntry(raw) {
  if (!isPlainObject(raw)) return null;
  const completed = raw.completed === true;
  let attempts = clampInteger(raw.attempts, 0, MAX_ATTEMPTS);
  if (completed && attempts === 0) attempts = 1;
  return { completed, attempts };
}

function safeLabId(value) {
  return isValidLabId(value) ? value.trim() : null;
}

export function createInitialProgress() {
  return { version: PROGRESS_VERSION, lessons: {}, labs: {} };
}

/**
 * Devuelve una copia profunda normalizada. Si la entrada no es válida,
 * devuelve un progreso inicial limpio. Acepta progreso antiguo sin `labs`.
 */
export function normalizeProgress(raw) {
  const progress = createInitialProgress();
  if (!isPlainObject(raw)) return progress;

  const source = isPlainObject(raw.lessons) ? raw.lessons : {};
  for (const key of Object.keys(source)) {
    const id = safeId(key);
    if (!id) continue;
    const entry = normalizeEntry(source[key]);
    if (entry) progress.lessons[id] = entry;
  }

  const labSource = isPlainObject(raw.labs) ? raw.labs : {};
  for (const key of Object.keys(labSource)) {
    const id = safeLabId(key);
    if (!id) continue;
    const entry = normalizeLabEntry(labSource[key]);
    if (entry) progress.labs[id] = entry;
  }
  return progress;
}

export function getLessonProgress(progress, lessonId) {
  const id = safeId(lessonId);
  const normalized = normalizeProgress(progress);
  if (!id || !Object.prototype.hasOwnProperty.call(normalized.lessons, id)) {
    return emptyEntry();
  }
  return { ...normalized.lessons[id] };
}

/**
 * Marca una lección como leída. Devuelve un progreso nuevo (inmutable).
 */
export function recordLessonRead(progress, lessonId) {
  const next = normalizeProgress(progress);
  const id = safeId(lessonId);
  if (!id) return next;

  const previous = next.lessons[id] || emptyEntry();
  next.lessons[id] = { ...previous, read: true };
  return next;
}

/**
 * Corrige un test de misión.
 * `answers` es un array de índices elegidos (0-based) alineado con `questions`.
 * Las respuestas ausentes o fuera de rango cuentan como incorrectas.
 */
export function scoreQuiz(questions, answers, threshold = PASS_THRESHOLD) {
  const list = Array.isArray(questions) ? questions : [];
  const answerList = Array.isArray(answers) ? answers : [];
  const safe = safeThreshold(threshold);

  let correctCount = 0;
  let answeredCount = 0;
  const results = [];

  list.forEach((question, index) => {
    const options = question && Array.isArray(question.opciones) ? question.opciones : [];
    const correctIndex =
      question && Number.isInteger(question.correcta) && question.correcta >= 0 && question.correcta < options.length
        ? question.correcta
        : -1;
    const selectedRaw = answerList[index];
    const selectedIndex =
      Number.isInteger(selectedRaw) && selectedRaw >= 0 && selectedRaw < options.length ? selectedRaw : -1;

    if (selectedIndex !== -1) answeredCount += 1;
    const isCorrect = selectedIndex !== -1 && selectedIndex === correctIndex;
    if (isCorrect) correctCount += 1;

    results.push({
      questionIndex: index,
      selectedIndex,
      correctIndex,
      isCorrect,
    });
  });

  const total = list.length;
  const percent = total > 0 ? Math.round((correctCount / total) * 100) : 0;
  return {
    total,
    correctCount,
    answeredCount,
    percent,
    threshold: safe,
    passed: total > 0 && percent >= safe,
    results,
  };
}

/**
 * Registra el resultado de un test. Nunca baja el mejor porcentaje ni pierde
 * una superación anterior. Devuelve el resultado del intento y el progreso nuevo.
 */
export function recordQuizResult(progress, lessonId, correctCount, totalCount, threshold = PASS_THRESHOLD) {
  const next = normalizeProgress(progress);
  const id = safeId(lessonId);
  const safe = safeThreshold(threshold);
  const total = clampInteger(totalCount, 0, 1000);
  const correct = total > 0 ? clampInteger(correctCount, 0, total) : 0;

  if (!id || total === 0) {
    return { progress: next, valid: false, percent: 0, passed: false, improved: false, threshold: safe };
  }

  const percent = Math.round((correct / total) * 100);
  const passed = percent >= safe;
  const previous = next.lessons[id] || emptyEntry();

  next.lessons[id] = {
    read: true,
    bestPercent: Math.max(previous.bestPercent, percent),
    attempts: Math.min(MAX_ATTEMPTS, previous.attempts + 1),
    passed: previous.passed || passed,
  };

  return {
    progress: next,
    valid: true,
    percent,
    passed,
    improved: percent > previous.bestPercent,
    threshold: safe,
  };
}

/**
 * Estado de un ejercicio de laboratorio. Devuelve una copia.
 */
export function getLabProgress(progress, labId) {
  const id = safeLabId(labId);
  const normalized = normalizeProgress(progress);
  if (!id || !Object.prototype.hasOwnProperty.call(normalized.labs, id)) {
    return emptyLabEntry();
  }
  return { ...normalized.labs[id] };
}

/**
 * Registra un intento de laboratorio. Un acierto marca el ejercicio como
 * resuelto para siempre (no se pierde si se repite y se falla después).
 * `isCorrect` debe ser booleano; cualquier otro valor cuenta como fallo.
 */
export function recordLabResult(progress, labId, isCorrect) {
  const next = normalizeProgress(progress);
  const id = safeLabId(labId);
  if (!id) {
    return { progress: next, valid: false, completed: false, firstCompletion: false, attempts: 0 };
  }

  const previous = next.labs[id] || emptyLabEntry();
  const attempts = Math.min(MAX_ATTEMPTS, previous.attempts + 1);
  const solved = previous.completed || isCorrect === true;
  next.labs[id] = { completed: solved, attempts };

  return {
    progress: next,
    valid: true,
    completed: solved,
    firstCompletion: solved && !previous.completed,
    attempts,
  };
}

/**
 * Calcula el progreso de una UF a partir de su archivo de contenido.
 */
export function computeUfProgress(progress, ufData) {
  const normalized = normalizeProgress(progress);
  const lessons = ufData && Array.isArray(ufData.lecciones) ? ufData.lecciones : [];

  let readCount = 0;
  let passedCount = 0;
  const lessonStates = [];

  for (const lesson of lessons) {
    const id = safeId(lesson && lesson.id);
    const entry = id && normalized.lessons[id] ? { ...normalized.lessons[id] } : emptyEntry();
    if (entry.read) readCount += 1;
    if (entry.passed) passedCount += 1;
    lessonStates.push({ id: lesson && lesson.id, ...entry });
  }

  const total = lessons.length;
  const percent = total > 0 ? Math.round((passedCount / total) * 100) : 0;
  return {
    total,
    readCount,
    passedCount,
    percent,
    completed: total > 0 && passedCount === total,
    lessons: lessonStates,
  };
}

/**
 * Resume la campaña completa: solo cuentan las zonas con contenido disponible.
 * `contentByCode` es un mapa `{ UF1841: ufData, ... }`.
 */
export function computeCampaignProgress(progress, syllabus, contentByCode = {}) {
  const regions = syllabus && Array.isArray(syllabus.regiones) ? syllabus.regiones : [];
  const zones = [];

  let total = 0;
  let passed = 0;
  let readCount = 0;
  let badges = 0;
  let availableZones = 0;

  for (const region of regions) {
    const list = region && Array.isArray(region.zonas) ? region.zonas : [];
    for (const zone of list) {
      if (!zone || zone.estado !== 'disponible') continue;
      const ufData = contentByCode[zone.codigo];
      if (!ufData) continue;
      availableZones += 1;
      const summary = computeUfProgress(progress, ufData);
      total += summary.total;
      passed += summary.passedCount;
      readCount += summary.readCount;
      if (summary.completed) badges += 1;
      zones.push({ codigo: zone.codigo, ...summary });
    }
  }

  return {
    total,
    passed,
    readCount,
    badges,
    availableZones,
    percent: total > 0 ? Math.round((passed / total) * 100) : 0,
    zones,
  };
}

/**
 * Calcula el progreso del laboratorio de una UF (ejercicios de sus lecciones).
 */
export function computeUfLabProgress(progress, ufData) {
  const normalized = normalizeProgress(progress);
  const lessons = ufData && Array.isArray(ufData.lecciones) ? ufData.lecciones : [];

  let total = 0;
  let completed = 0;
  const exercises = [];

  for (const lesson of lessons) {
    const lessonId = safeId(lesson && lesson.id);
    for (const exercise of listLessonLabs(lesson)) {
      const entry = normalized.labs[exercise.id]
        ? { ...normalized.labs[exercise.id] }
        : emptyLabEntry();
      total += 1;
      if (entry.completed) completed += 1;
      exercises.push({
        id: exercise.id,
        lessonId: lessonId || null,
        completed: entry.completed,
        attempts: entry.attempts,
      });
    }
  }

  return {
    total,
    completed,
    percent: total > 0 ? Math.round((completed / total) * 100) : 0,
    exercises,
  };
}

/**
 * Resume el laboratorio de la campaña: solo cuentan las zonas disponibles.
 */
export function computeCampaignLabProgress(progress, syllabus, contentByCode = {}) {
  const normalized = normalizeProgress(progress);
  const regions = syllabus && Array.isArray(syllabus.regiones) ? syllabus.regiones : [];
  const zones = [];

  let total = 0;
  let completed = 0;

  for (const region of regions) {
    const list = region && Array.isArray(region.zonas) ? region.zonas : [];
    for (const zone of list) {
      if (!zone || zone.estado !== 'disponible') continue;
      const ufData = contentByCode[zone.codigo];
      if (!ufData) continue;
      const summary = computeUfLabProgress(normalized, ufData);
      total += summary.total;
      completed += summary.completed;
      zones.push({
        codigo: zone.codigo,
        total: summary.total,
        completed: summary.completed,
        percent: summary.percent,
      });
    }
  }

  return {
    total,
    completed,
    percent: total > 0 ? Math.round((completed / total) * 100) : 0,
    zones,
  };
}
