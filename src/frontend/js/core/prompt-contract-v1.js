/**
 * Motor del contrato de prompt v1 (prompt-contract-v1).
 * Lógica pura y determinista: recibe el estado y una función de traducción `t(key)`.
 * Especificación congelada: docs/05-diseno-mvp1.1/01-contrato-prompt-v1.md
 */

import {
  CONTRACT_VERSION,
  FORMATS,
  PHASES,
  QUALITY_PRESETS,
  EVIDENCES,
  TOOLS,
  normalizeState,
  findPIIFields,
  defaultFormatForTool,
} from './wizard-state.js';

export { CONTRACT_VERSION, defaultFormatForTool };

export const MAX_PROMPT_LENGTH = 8000;

export class PromptContractError extends Error {
  constructor(code) {
    super(code);
    this.name = 'PromptContractError';
    this.code = code;
  }
}

/** Orden canónico de los 12 bloques. El orden es parte del contrato. */
export const BLOCKS = Object.freeze([
  Object.freeze({ id: 'rol', tag: 'rol' }),
  Object.freeze({ id: 'contexto', tag: 'contexto' }),
  Object.freeze({ id: 'usuarios', tag: 'usuarios' }),
  Object.freeze({ id: 'alcance', tag: 'alcance' }),
  Object.freeze({ id: 'requisitos', tag: 'requisitos' }),
  Object.freeze({ id: 'calidad', tag: 'calidad' }),
  Object.freeze({ id: 'restricciones', tag: 'restricciones' }),
  Object.freeze({ id: 'proceso', tag: 'proceso' }),
  Object.freeze({ id: 'formato', tag: 'formato' }),
  Object.freeze({ id: 'criterios', tag: 'criterios' }),
  Object.freeze({ id: 'verificacion', tag: 'verificacion' }),
  Object.freeze({ id: 'registro_ia', tag: 'registro_ia' }),
]);

const PHASE_IDS = ['explore', 'plan', 'implement', 'review'];
const PHASE_FIELDS = ['name', 'objetivo', 'proceso', 'formato', 'prohibicion'];
const FALLBACK_IDS = [
  'nombre',
  'problema',
  'usuarios',
  'acciones',
  'excluye',
  'plazo',
  'calidad',
  'criterios',
  'evidencias',
  'stack',
];
const DEADLINE_IDS = ['1w', '2w', '1m', '3m', 'flexible'];

/** Las 65 claves i18n que necesita este contrato (× 3 idiomas = 195). */
export const CONTRACT_I18N_KEYS = Object.freeze([
  'prompt_rol_body',
  'prompt_restricciones_reglas',
  'prompt_verificacion_base',
  'prompt_registro_ia_body',
  ...QUALITY_PRESETS.map((id) => `prompt_quality_${id}`),
  'prompt_ctx_proyecto',
  'prompt_ctx_tipo',
  'prompt_ctx_problema',
  'prompt_ctx_plazo',
  'prompt_ctx_fase',
  'prompt_alcance_incluye',
  'prompt_alcance_excluye',
  ...PHASE_IDS.flatMap((phase) =>
    PHASE_FIELDS.map((field) => `prompt_phase_${phase}_${field}`)
  ),
  ...FALLBACK_IDS.map((id) => `prompt_fallback_${id}`),
  ...DEADLINE_IDS.map((id) => `prompt_plazo_${id}`),
  'prompt_stack_crud',
  'prompt_stack_api',
  ...BLOCKS.map(({ id }) => `prompt_blk_${id}`),
]);

function translate(t, key) {
  const value = typeof t === 'function' ? t(key) : undefined;
  return typeof value === 'string' && value.length > 0 ? value : key;
}

/** Escapado mínimo XML/HTML: el texto del alumno nunca rompe la estructura. */
function escapeContent(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function numberedList(items) {
  return items.map((item, index) => `${index + 1}. ${item}`).join('\n');
}

function bulletList(items) {
  return items.map((item) => `- ${item}`).join('\n');
}

function resolveStack(projectType, qualityStack, t) {
  if (qualityStack) return qualityStack;
  if (projectType === 'crud') return t('prompt_stack_crud');
  if (projectType === 'api') return t('prompt_stack_api');
  return t('prompt_fallback_stack');
}

/**
 * Hash FNV-1a de 64 bits en hexadecimal (16 caracteres).
 * Sirve para detectar cambios del prompt, no como medida criptográfica.
 */
export function hashPrompt(text) {
  const bytes = new TextEncoder().encode(String(text));
  let hash = 0xcbf29ce484222325n;
  const prime = 0x100000001b3n;
  const mask = 0xffffffffffffffffn;
  for (const byte of bytes) {
    hash ^= BigInt(byte);
    hash = (hash * prime) & mask;
  }
  return hash.toString(16).padStart(16, '0');
}

/**
 * Construye el prompt final.
 *
 * @param {object} state Estado `wizard_state_v2` (se normaliza internamente).
 * @param {(key: string) => string} t Traductor del idioma de interfaz activo.
 * @param {{ tool?: string, phase?: string, format?: string }} [overrides]
 * @returns {{ text: string, format: string, tool: string, phase: string, language: string, contractVersion: string, hash: string }}
 */
export function buildPrompt(state, t, overrides = {}) {
  const normalized = normalizeState(state);

  if (findPIIFields(state).length > 0) {
    throw new PromptContractError('PII_DETECTED');
  }

  const tool = TOOLS.includes(overrides.tool) ? overrides.tool : normalized.prompt.tool;
  const phase = PHASES.includes(overrides.phase) ? overrides.phase : normalized.prompt.phase;
  const format = FORMATS.includes(overrides.format)
    ? overrides.format
    : normalized.prompt.format;
  const language = normalized.prompt.language;

  const tr = (key) => translate(t, key);
  const brief = normalized.brief;
  const quality = normalized.quality;
  const projectType = normalized.profile.projectType;

  const nombre = brief.name || tr('prompt_fallback_nombre');
  const tipo = tr(`brief_type_${projectType}`);
  const problema = brief.problem || tr('prompt_fallback_problema');
  const plazo =
    brief.deadline === 'unknown'
      ? tr('prompt_fallback_plazo')
      : tr(`prompt_plazo_${brief.deadline}`);
  const fase = tr(`prompt_phase_${phase}_name`);
  const objetivoFase = tr(`prompt_phase_${phase}_objetivo`);

  const userList = brief.users.presets.map((preset) => tr(`brief_users_${preset}`));
  if (brief.users.custom) userList.push(brief.users.custom);
  const usuarios =
    userList.length > 0 ? userList.join(', ') : tr('prompt_fallback_usuarios');

  const actions = brief.actions.filter((action) => action !== '');
  const incluye =
    actions.length > 0 ? actions.join(', ') : tr('prompt_fallback_acciones');
  const requisitos =
    actions.length > 0 ? numberedList(actions) : tr('prompt_fallback_acciones');
  const excluye = brief.outOfScope || tr('prompt_fallback_excluye');

  const calidadLines = quality.preset.map((id) => `- ${tr(`prompt_quality_${id}`)}`);
  calidadLines.push(
    quality.extra ? `- ${quality.extra}` : tr('prompt_fallback_calidad')
  );
  const calidad = calidadLines.join('\n');

  const stack = resolveStack(projectType, quality.stack, tr);
  const reglas = tr('prompt_restricciones_reglas');
  const proceso = `${tr(`prompt_phase_${phase}_proceso`)}\n${tr(
    `prompt_phase_${phase}_prohibicion`
  )}`;
  const formato = tr(`prompt_phase_${phase}_formato`);

  const criteria = quality.acceptanceCriteria.filter((criterion) => criterion !== '');
  const criterios =
    criteria.length > 0 ? numberedList(criteria) : tr('prompt_fallback_criterios');

  const evidencias =
    quality.evidences.length > 0
      ? bulletList(quality.evidences.map((id) => tr(`brief_evidence_${id}`)))
      : bulletList([tr('prompt_fallback_evidencias')]);
  const verificacion = `${tr('prompt_verificacion_base')}\n${evidencias}`;

  const registro = tr('prompt_registro_ia_body');

  const contextoLines = [
    `${tr('prompt_ctx_proyecto')}: ${nombre}`,
    `${tr('prompt_ctx_tipo')}: ${tipo}`,
    `${tr('prompt_ctx_problema')}: ${problema}`,
    `${tr('prompt_ctx_plazo')}: ${plazo}`,
    `${tr('prompt_ctx_fase')}: ${fase} — ${objetivoFase}`,
  ];

  const contentById = {
    rol: tr('prompt_rol_body'),
    contexto: contextoLines.join('\n'),
    usuarios,
    alcance: `- ${tr('prompt_alcance_incluye')} ${incluye}\n- ${tr(
      'prompt_alcance_excluye'
    )} ${excluye}`,
    requisitos,
    calidad,
    restricciones: `${stack}\n${reglas}`,
    proceso,
    formato,
    criterios,
    verificacion,
    registro_ia: registro,
  };

  const escaped = {};
  for (const { id } of BLOCKS) {
    escaped[id] = escapeContent(contentById[id]);
  }

  const text =
    format === 'xml'
      ? BLOCKS.map(({ id, tag }) => `<${tag}>\n${escaped[id]}\n</${tag}>`).join('\n\n')
      : BLOCKS.map(
          ({ id }) => `## ${escapeContent(tr(`prompt_blk_${id}`))}\n${escaped[id]}`
        ).join('\n\n');

  if (text.length > MAX_PROMPT_LENGTH) {
    throw new PromptContractError('PROMPT_TOO_LONG');
  }

  return {
    text,
    format,
    tool,
    phase,
    language,
    contractVersion: CONTRACT_VERSION,
    hash: hashPrompt(text),
  };
}
