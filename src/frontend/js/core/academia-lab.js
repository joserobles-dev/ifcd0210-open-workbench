/**
 * Núcleo puro del laboratorio autocorregible de la Academia (ADR-004, A11).
 *
 * Sin DOM, sin red, sin localStorage y sin ejecutar código del alumnado:
 * - `order`: ordenar bloques de código;
 * - `fill`: completar huecos con un banco de fichas;
 * - `predict`: predecir la salida de un fragmento;
 * - `review`: revisar código y detectar el problema o la corrección.
 *
 * Todas las funciones son deterministas e inmutables: no dependen de
 * `Math.random`, no modifican la entrada y toleran respuestas incompletas
 * o ejercicios mal formados.
 */

export const LAB_TYPES = Object.freeze({
  ORDER: 'order',
  FILL: 'fill',
  PREDICT: 'predict',
  REVIEW: 'review',
});

const SUPPORTED_TYPES = new Set(Object.values(LAB_TYPES));
const LAB_ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,63}$/i;
const RESERVED_IDS = new Set(['__proto__', 'constructor', 'prototype']);
const BLANK_PATTERN = /\{\{(\d+)\}\}/g;

export function isSupportedLabType(tipo) {
  return typeof tipo === 'string' && SUPPORTED_TYPES.has(tipo);
}

export function isValidLabId(value) {
  if (typeof value !== 'string') return false;
  const id = value.trim();
  return LAB_ID_PATTERN.test(id) && !RESERVED_IDS.has(id);
}

/**
 * Devuelve una copia filtrada de los ejercicios válidos de una lección.
 * Tolera lecciones sin `laboratorio` o con entradas corruptas.
 */
export function listLessonLabs(lesson) {
  if (!lesson || !Array.isArray(lesson.laboratorio)) return [];
  return lesson.laboratorio.filter(
    (exercise) =>
      exercise !== null &&
      typeof exercise === 'object' &&
      !Array.isArray(exercise) &&
      isValidLabId(exercise.id) &&
      isSupportedLabType(exercise.tipo)
  );
}

/**
 * Divide una plantilla de completar huecos (`{{1}}`, `{{2}}`, …) en texto y
 * huecos. Los huecos deben numerarse de forma consecutiva desde 1.
 */
export function parseFillTemplate(template) {
  if (typeof template !== 'string' || template.length === 0) {
    return { parts: [], blanks: 0, valid: false };
  }

  const parts = [];
  let blanks = 0;
  let lastIndex = 0;
  let valid = true;
  let match;

  BLANK_PATTERN.lastIndex = 0;
  while ((match = BLANK_PATTERN.exec(template)) !== null) {
    const number = Number(match[1]);
    if (!Number.isInteger(number) || number !== blanks + 1) valid = false;
    if (match.index > lastIndex) {
      parts.push({ type: 'text', value: template.slice(lastIndex, match.index) });
    }
    parts.push({ type: 'blank', index: blanks });
    blanks += 1;
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < template.length) {
    parts.push({ type: 'text', value: template.slice(lastIndex) });
  }

  if (blanks === 0) valid = false;
  return { parts, blanks, valid };
}

function hashString(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function createSeededRandom(seed) {
  let state = seed || 1;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/**
 * Genera una permutación inicial determinista de los bloques a partir del id
 * del ejercicio. Nunca devuelve la solución ya ordenada para 2+ bloques.
 */
export function createOrderedLab(exerciseId, blocks) {
  const list = Array.isArray(blocks) ? blocks : [];
  const order = list.map((_, index) => index);
  if (order.length < 2) return order;

  const random = createSeededRandom(hashString(String(exerciseId || 'lab')));
  for (let index = order.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [order[index], order[swapIndex]] = [order[swapIndex], order[index]];
  }
  if (order.every((value, index) => value === index)) {
    order.push(order.shift());
  }
  return order;
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function localizedTemplateFallback(plantilla) {
  if (typeof plantilla === 'string') return plantilla;
  if (!isPlainObject(plantilla)) return '';
  for (const lang of ['ca', 'es', 'en']) {
    if (typeof plantilla[lang] === 'string') return plantilla[lang];
  }
  return '';
}

function evaluateOrder(exercise, response, base) {
  const blocks = Array.isArray(exercise.bloques) ? exercise.bloques : [];
  const total = blocks.length;
  const exerciseValid =
    total >= 2 &&
    blocks.every((block) => typeof block === 'string' && block.trim().length > 0) &&
    new Set(blocks).size === total;

  if (!exerciseValid) {
    return { ...base, valid: false, answered: false, correct: false };
  }

  const responseList = Array.isArray(response) ? response : [];
  const isPermutation =
    responseList.length === total &&
    responseList.every((value) => Number.isInteger(value) && value >= 0 && value < total) &&
    new Set(responseList).size === total;

  if (!isPermutation) return { ...base, answered: false, correct: false };

  const correct = responseList.every((value, index) => value === index);
  return { ...base, answered: true, correct };
}

function evaluateFill(exercise, response, base) {
  const template = localizedTemplateFallback(exercise.plantilla);
  const parsed = parseFillTemplate(template);
  const solution = Array.isArray(exercise.solucion) ? exercise.solucion : [];
  const bank = Array.isArray(exercise.banco) ? exercise.banco : [];

  const structurallyValid =
    parsed.valid &&
    parsed.blanks > 0 &&
    parsed.blanks === solution.length &&
    solution.every((token) => typeof token === 'string' && token.trim().length > 0) &&
    solution.every((token) => bank.includes(token));

  if (!structurallyValid) {
    return { ...base, valid: false, answered: false, correct: false };
  }

  const responseList = Array.isArray(response) ? response : [];
  const answered =
    responseList.length === solution.length &&
    responseList.every((value) => typeof value === 'string' && value.trim().length > 0);

  if (!answered) return { ...base, answered: false, correct: false };

  const correct = solution.every(
    (expected, index) => responseList[index].trim() === expected.trim()
  );
  return { ...base, answered: true, correct };
}

function evaluateChoice(exercise, response, base) {
  const options = Array.isArray(exercise.opciones) ? exercise.opciones : [];
  const correctIndex =
    Number.isInteger(exercise.correcta) &&
    exercise.correcta >= 0 &&
    exercise.correcta < options.length
      ? exercise.correcta
      : -1;

  if (options.length < 2 || correctIndex === -1) {
    return { ...base, valid: false, answered: false, correct: false };
  }

  const selectedIndex =
    Number.isInteger(response) && response >= 0 && response < options.length ? response : -1;
  const answered = selectedIndex !== -1;
  return {
    ...base,
    answered,
    correct: answered && selectedIndex === correctIndex,
    selectedIndex,
    correctIndex,
  };
}

/**
 * Corrige un ejercicio determinista. Devuelve:
 * - `valid`: el ejercicio es estructuralmente correcto;
 * - `answered`: la respuesta está completa y bien formada;
 * - `correct`: la respuesta es correcta (implica `answered`).
 */
export function evaluateLabExercise(exercise, response) {
  const base = {
    exerciseId: exercise && typeof exercise.id === 'string' ? exercise.id : null,
    tipo: exercise && typeof exercise.tipo === 'string' ? exercise.tipo : null,
    valid: false,
    answered: false,
    correct: false,
  };
  if (!isPlainObject(exercise) || !isValidLabId(exercise.id) || !isSupportedLabType(exercise.tipo)) {
    return base;
  }
  base.valid = true;

  if (exercise.tipo === LAB_TYPES.ORDER) return evaluateOrder(exercise, response, base);
  if (exercise.tipo === LAB_TYPES.FILL) return evaluateFill(exercise, response, base);
  return evaluateChoice(exercise, response, base);
}
