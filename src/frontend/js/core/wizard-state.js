/**
 * Estado del briefing del MVP 1.1 (`wizard_state_v2`).
 * Lógica pura: sin DOM, sin acceso a almacenamiento y sin dependencias.
 * Especificación: docs/05-diseno-mvp1.1/02-wizard-state-v2.md
 */

export const SCHEMA_VERSION = 2;
export const CONTRACT_VERSION = 'prompt-contract-v1';

export const PROJECT_TYPES = Object.freeze([
  'website',
  'catalog',
  'crud',
  'api',
  'game',
  'other',
  'unknown',
]);
export const EXPERIENCE_LEVELS = Object.freeze([
  'none',
  'html_css',
  'js',
  'backend',
  'unknown',
]);
export const DEADLINES = Object.freeze(['1w', '2w', '1m', '3m', 'flexible', 'unknown']);
export const USER_PRESETS = Object.freeze(['students', 'teachers', 'companies', 'public']);
export const QUALITY_PRESETS = Object.freeze([
  'a11y',
  'security',
  'privacy',
  'performance',
  'responsive',
]);
export const MANDATORY_QUALITY = Object.freeze(['a11y', 'security', 'privacy']);
export const EVIDENCES = Object.freeze(['commit', 'pr', 'screenshot', 'test', 'audit']);
export const TOOLS = Object.freeze(['claude', 'chatgpt', 'gemini', 'copilot', 'other']);
export const PHASES = Object.freeze(['explore', 'plan', 'implement', 'review']);
export const FORMATS = Object.freeze(['xml', 'markdown']);
export const LANGS = Object.freeze(['ca', 'es', 'en']);
export const MODES = Object.freeze(['persona', 'architect']);
export const LOG_EVENTS = Object.freeze(['copied', 'downloaded', 'saved']);
export const LOG_OUTCOMES = Object.freeze(['pending', 'accepted', 'changed', 'rejected']);

export const FORMAT_BY_TOOL = Object.freeze({
  claude: 'xml',
  chatgpt: 'markdown',
  gemini: 'markdown',
  copilot: 'markdown',
  other: 'markdown',
});

export const MAX_AI_LOG_ENTRIES = 200;
export const MAX_PHONE_DIGITS = 15;
export const MIN_PHONE_DIGITS = 9;

export const LIMITS = Object.freeze({
  name: 80,
  problem: 280,
  usersCustom: 120,
  action: 80,
  outOfScope: 280,
  stack: 120,
  qualityExtra: 280,
  criterion: 160,
  logNote: 200,
});

export const FIELD_LIMITS = Object.freeze({
  name: LIMITS.name,
  problem: LIMITS.problem,
  'users.custom': LIMITS.usersCustom,
  'actions.0': LIMITS.action,
  'actions.1': LIMITS.action,
  'actions.2': LIMITS.action,
  outOfScope: LIMITS.outOfScope,
  'quality.stack': LIMITS.stack,
  'quality.extra': LIMITS.qualityExtra,
  'quality.acceptanceCriteria.0': LIMITS.criterion,
  'quality.acceptanceCriteria.1': LIMITS.criterion,
  'quality.acceptanceCriteria.2': LIMITS.criterion,
  'aiLog.note': LIMITS.logNote,
});

export const LEGACY_CHECK_KEYS = Object.freeze([
  'chk_wcag_contrast',
  'chk_wcag_aria',
  'chk_owasp_xss',
  'chk_owasp_secrets',
  'chk_gdpr_zeropii',
]);

const CONTROL_CHARS = /[\u0000-\u001f\u007f]+/g;
const WHITESPACE = /\s+/g;

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function oneOf(allowed, value, fallback) {
  return allowed.includes(value) ? value : fallback;
}

function cleanText(value, max) {
  if (typeof value !== 'string') return '';
  const cleaned = value.replace(CONTROL_CHARS, ' ').replace(WHITESPACE, ' ').trim();
  return max ? cleaned.slice(0, max) : cleaned;
}

function normalizeEnumArray(value, allowed) {
  if (!Array.isArray(value)) return [];
  const selected = new Set(value);
  return allowed.filter((item) => selected.has(item));
}

function normalizeFixedList(value, length, max) {
  const source = Array.isArray(value) ? value : [];
  return Array.from({ length }, (_, index) => cleanText(source[index], max));
}

export function defaultFormatForTool(tool) {
  return FORMAT_BY_TOOL[tool] || 'markdown';
}

/**
 * Estado inicial con defaults. No se escribe hasta que la persona interactúa.
 */
export function createInitialState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    updatedAt: null,
    step: 0,
    mode: 'persona',
    profile: { projectType: 'unknown', experience: 'unknown' },
    brief: {
      name: '',
      problem: '',
      users: { presets: [], custom: '' },
      actions: ['', '', ''],
      outOfScope: '',
      outOfScopeSkipped: false,
      deadline: 'unknown',
    },
    quality: {
      stack: '',
      preset: [...QUALITY_PRESETS],
      extra: '',
      acceptanceCriteria: ['', '', ''],
      evidences: [...EVIDENCES],
    },
    prompt: {
      tool: 'claude',
      phase: 'explore',
      format: 'xml',
      language: 'ca',
      contractVersion: CONTRACT_VERSION,
      generatedAt: null,
      lastHash: null,
    },
    aiLog: [],
    migration: null,
  };
}

function normalizeLogEntry(entry) {
  const tool = oneOf(TOOLS, entry.tool, 'claude');
  const format = oneOf(FORMATS, entry.format, defaultFormatForTool(tool));
  return {
    id: typeof entry.id === 'string' ? entry.id.slice(0, 64) : '',
    ts: typeof entry.ts === 'string' ? entry.ts.slice(0, 40) : null,
    tool,
    phase: oneOf(PHASES, entry.phase, 'explore'),
    format,
    language: oneOf(LANGS, entry.language, 'ca'),
    contractVersion:
      typeof entry.contractVersion === 'string'
        ? entry.contractVersion.slice(0, 40)
        : CONTRACT_VERSION,
    event: oneOf(LOG_EVENTS, entry.event, 'copied'),
    outcome: oneOf(LOG_OUTCOMES, entry.outcome, 'pending'),
    note: cleanText(entry.note, LIMITS.logNote),
  };
}

function normalizeMigration(value) {
  if (!isPlainObject(value)) return null;
  const checks = isPlainObject(value.legacyChecks) ? value.legacyChecks : {};
  const legacyChecks = {};
  for (const key of LEGACY_CHECK_KEYS) {
    if (key in checks) legacyChecks[key] = Boolean(checks[key]);
  }
  const legacyScore =
    typeof value.legacyScore === 'number' && Number.isFinite(value.legacyScore)
      ? value.legacyScore
      : null;
  return {
    from: 1,
    at: typeof value.at === 'string' ? value.at : null,
    legacyChecks,
    legacyScore,
  };
}

/**
 * Normaliza cualquier entrada a un `wizard_state_v2` válido.
 * Trunca longitudes, corrige enums, fija arrays de 3 y repone calidad obligatoria.
 */
export function normalizeState(raw) {
  const source = isPlainObject(raw) ? raw : {};
  const profile = isPlainObject(source.profile) ? source.profile : {};
  const brief = isPlainObject(source.brief) ? source.brief : {};
  const users = isPlainObject(brief.users) ? brief.users : {};
  const quality = isPlainObject(source.quality) ? source.quality : {};
  const prompt = isPlainObject(source.prompt) ? source.prompt : {};
  const base = createInitialState();

  const tool = oneOf(TOOLS, prompt.tool, base.prompt.tool);
  const format = oneOf(FORMATS, prompt.format, defaultFormatForTool(tool));

  const selectedPreset = Array.isArray(quality.preset)
    ? normalizeEnumArray(quality.preset, QUALITY_PRESETS)
    : [...QUALITY_PRESETS];
  const preset = QUALITY_PRESETS.filter(
    (item) => MANDATORY_QUALITY.includes(item) || selectedPreset.includes(item)
  );
  const evidences = Array.isArray(quality.evidences)
    ? normalizeEnumArray(quality.evidences, EVIDENCES)
    : [...EVIDENCES];
  const userPresets = normalizeEnumArray(users.presets, USER_PRESETS);

  const aiLogSource = Array.isArray(source.aiLog) ? source.aiLog : [];
  const aiLog = aiLogSource
    .filter(isPlainObject)
    .slice(0, MAX_AI_LOG_ENTRIES)
    .map(normalizeLogEntry);

  return {
    schemaVersion: SCHEMA_VERSION,
    updatedAt: typeof source.updatedAt === 'string' ? source.updatedAt : null,
    step: Number.isInteger(source.step) ? Math.min(3, Math.max(0, source.step)) : 0,
    mode: oneOf(MODES, source.mode, 'persona'),
    profile: {
      projectType: oneOf(PROJECT_TYPES, profile.projectType, 'unknown'),
      experience: oneOf(EXPERIENCE_LEVELS, profile.experience, 'unknown'),
    },
    brief: {
      name: cleanText(brief.name, LIMITS.name),
      problem: cleanText(brief.problem, LIMITS.problem),
      users: {
        presets: userPresets,
        custom: cleanText(users.custom, LIMITS.usersCustom),
      },
      actions: normalizeFixedList(brief.actions, 3, LIMITS.action),
      outOfScope: cleanText(brief.outOfScope, LIMITS.outOfScope),
      outOfScopeSkipped: Boolean(brief.outOfScopeSkipped),
      deadline: oneOf(DEADLINES, brief.deadline, 'unknown'),
    },
    quality: {
      stack: cleanText(quality.stack, LIMITS.stack),
      preset,
      extra: cleanText(quality.extra, LIMITS.qualityExtra),
      acceptanceCriteria: normalizeFixedList(
        quality.acceptanceCriteria,
        3,
        LIMITS.criterion
      ),
      evidences,
    },
    prompt: {
      tool,
      phase: oneOf(PHASES, prompt.phase, 'explore'),
      format,
      language: oneOf(LANGS, prompt.language, 'ca'),
      contractVersion: CONTRACT_VERSION,
      generatedAt: typeof prompt.generatedAt === 'string' ? prompt.generatedAt : null,
      lastHash: typeof prompt.lastHash === 'string' ? prompt.lastHash.slice(0, 32) : null,
    },
    aiLog,
    migration: normalizeMigration(source.migration),
  };
}

export function applyToolChoice(state, tool, formatTouched = false) {
  const normalized = normalizeState(state);
  const nextTool = oneOf(TOOLS, tool, normalized.prompt.tool);
  return {
    ...normalized,
    prompt: {
      ...normalized.prompt,
      tool: nextTool,
      format: formatTouched ? normalized.prompt.format : defaultFormatForTool(nextTool),
    },
  };
}

/**
 * Migración desde `wizard_state` v1. Devuelve `null` si la entrada no es un objeto.
 * v1 no se modifica ni se borra aquí: eso es responsabilidad de quien persiste.
 */
export function migrateV1State(v1, nowISO = null) {
  if (!isPlainObject(v1)) return null;
  const checks = isPlainObject(v1.checks) ? v1.checks : {};
  const legacyChecks = {};
  for (const key of LEGACY_CHECK_KEYS) {
    if (key in checks) legacyChecks[key] = Boolean(checks[key]);
  }
  const legacyScore =
    typeof v1.qualityScore === 'number' && Number.isFinite(v1.qualityScore)
      ? v1.qualityScore
      : null;

  return normalizeState({
    updatedAt: typeof nowISO === 'string' ? nowISO : null,
    brief: {
      name: v1.projectName,
      problem: v1.projectGoal,
    },
    migration: {
      from: 1,
      at: typeof nowISO === 'string' ? nowISO : null,
      legacyChecks,
      legacyScore,
    },
  });
}

/**
 * Resuelve qué estado usar: v2 válido > migración de v1 > defaults.
 */
export function resolveState({ v2 = null, v1 = null, now = null } = {}) {
  if (isPlainObject(v2)) {
    return { state: normalizeState(v2), source: 'v2', migrated: false };
  }
  const migrated = migrateV1State(v1, now);
  if (migrated) {
    return { state: migrated, source: 'v1', migrated: true };
  }
  return { state: createInitialState(), source: 'default', migrated: false };
}

const PII_EMAIL = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i;
const PII_DNI = /\b(?:\d{8}|[xyz]\d{7})[a-z]\b/i;
const PII_KEYWORD =
  /\b(?:mi|my|meu|meva)\s+(?:dni|nie|nif|correo|email|phone|m[oóò][bv]il|tel[eéè]fon[oa]?)\b/i;
const PII_PHONE_CANDIDATE = /\+?\d[\d\s().-]{7,}\d/g;

/**
 * Heurística Zero-PII. Devuelve true si el texto parece contener un dato personal.
 * No expone ni registra el valor detectado.
 */
export function detectPII(text) {
  if (typeof text !== 'string' || !text.trim()) return false;
  if (PII_EMAIL.test(text) || PII_DNI.test(text) || PII_KEYWORD.test(text)) return true;
  const candidates = text.match(PII_PHONE_CANDIDATE) || [];
  return candidates.some((candidate) => {
    const digits = candidate.replace(/\D/g, '');
    return digits.length >= MIN_PHONE_DIGITS && digits.length <= MAX_PHONE_DIGITS;
  });
}

function collectTextFields(state) {
  const source = isPlainObject(state) ? state : {};
  const brief = isPlainObject(source.brief) ? source.brief : {};
  const users = isPlainObject(brief.users) ? brief.users : {};
  const quality = isPlainObject(source.quality) ? source.quality : {};
  const actions = Array.isArray(brief.actions) ? brief.actions : [];
  const criteria = Array.isArray(quality.acceptanceCriteria)
    ? quality.acceptanceCriteria
    : [];
  const clean = (value) =>
    typeof value === 'string'
      ? value.replace(CONTROL_CHARS, ' ').replace(WHITESPACE, ' ').trim()
      : '';

  return [
    ['name', clean(brief.name)],
    ['problem', clean(brief.problem)],
    ['users.custom', clean(users.custom)],
    ['actions.0', clean(actions[0])],
    ['actions.1', clean(actions[1])],
    ['actions.2', clean(actions[2])],
    ['outOfScope', clean(brief.outOfScope)],
    ['quality.stack', clean(quality.stack)],
    ['quality.extra', clean(quality.extra)],
    ['quality.acceptanceCriteria.0', clean(criteria[0])],
    ['quality.acceptanceCriteria.1', clean(criteria[1])],
    ['quality.acceptanceCriteria.2', clean(criteria[2])],
  ];
}

export function findPIIFields(state) {
  return collectTextFields(state)
    .filter(([, value]) => detectPII(value))
    .map(([field]) => field);
}

/**
 * Valida los requisitos de avance/generación del brief.
 * Devuelve claves i18n, no textos: el módulo las traduce.
 */
export function validateBrief(state) {
  const normalized = normalizeState(state);
  const errors = [];
  if (!normalized.brief.name && !normalized.brief.problem) {
    errors.push({ field: 'name', key: 'brief_err_name_or_problem', params: {} });
  }
  if (!normalized.brief.outOfScope && !normalized.brief.outOfScopeSkipped) {
    errors.push({ field: 'outOfScope', key: 'brief_err_out_of_scope', params: {} });
  }
  for (const field of findPIIFields(state)) {
    errors.push({ field, key: 'brief_err_pii', params: {} });
  }
  return { ok: errors.length === 0, errors };
}

/**
 * Validación de un campo suelto para usar al salir del campo (blur).
 * Devuelve null si es válido o { key, params }.
 */
export function validateFieldValue(field, value) {
  const max = FIELD_LIMITS[field];
  const text = typeof value === 'string' ? value : '';
  if (max && text.length > max) {
    return { key: 'brief_err_too_long', params: { max } };
  }
  if (detectPII(text)) {
    return { key: 'brief_err_pii', params: {} };
  }
  return null;
}
