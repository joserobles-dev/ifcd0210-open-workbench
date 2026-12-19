/**
 * Briefing guiado del MVP 1.1 (pantallas 0–3).
 * Lógica de presentación sin estilos inline (CSP estricta) y con textos solo desde i18n.
 * Especificaciones: docs/05-diseno-mvp1.1/04-wireframe-pantallas.md y 02-wizard-state-v2.md
 */

import { StorageRepository } from '../core/storage.js';
import {
  CONTRACT_VERSION,
  DEADLINES,
  EVIDENCES,
  EXPERIENCE_LEVELS,
  FIELD_LIMITS,
  FORMATS,
  LIMITS,
  MANDATORY_QUALITY,
  MAX_AI_LOG_ENTRIES,
  PHASES,
  PROJECT_TYPES,
  QUALITY_PRESETS,
  TOOLS,
  USER_PRESETS,
  defaultFormatForTool,
  detectPII,
  findPIIFields,
  normalizeState,
  resolveState,
  validateFieldValue,
} from '../core/wizard-state.js';
import { BLOCKS, buildPrompt } from '../core/prompt-contract-v1.js';

const STORAGE_KEY = 'wizard_state_v2';
const LEGACY_KEY = 'wizard_state';
const MAX_SERIALIZED_BYTES = 20 * 1024;
const LOG_OUTCOMES = ['pending', 'accepted', 'changed', 'rejected'];
const CHECKLIST_KEYS = [
  'brief_s3_chk_secrets',
  'brief_s3_chk_pii',
  'brief_s3_chk_scope',
  'brief_s3_chk_criteria',
];
const STEP_INFO = [
  { title: 'brief_s0_title', intro: 'brief_s0_intro' },
  { title: 'brief_s1_title', intro: 'brief_s1_intro' },
  { title: 'brief_s2_title', intro: 'brief_s2_intro' },
  { title: 'brief_s3_title', intro: 'brief_s3_intro' },
];
const QUALITY_HELP = {
  a11y: ['help_wcag_contrast', 'help_wcag_aria'],
  security: ['help_owasp_xss', 'help_owasp_secrets'],
  privacy: ['help_gdpr_zeropii'],
  performance: ['help_quality_perf'],
  responsive: ['help_quality_responsive'],
};
const FIELD_INPUT_IDS = {
  name: 'brief-name',
  problem: 'brief-problem',
  'users.custom': 'brief-users-custom',
  'actions.0': 'brief-action-0',
  'actions.1': 'brief-action-1',
  'actions.2': 'brief-action-2',
  outOfScope: 'brief-out-of-scope',
  'quality.stack': 'brief-stack',
  'quality.extra': 'brief-quality-extra',
  'quality.acceptanceCriteria.0': 'brief-criterion-0',
  'quality.acceptanceCriteria.1': 'brief-criterion-1',
  'quality.acceptanceCriteria.2': 'brief-criterion-2',
};

let activeCleanup = null;

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function interpolate(text, params = {}) {
  return String(text).replace(/\{\{(\w+)\}\}/g, (match, name) =>
    Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match
  );
}

function fieldSlug(field) {
  return field
    .replace(/\./g, '-')
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .toLowerCase();
}

function fieldErrorId(field) {
  return `brief-err-${fieldSlug(field)}`;
}

function makeLogId() {
  const bytes = new Uint8Array(2);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    bytes[0] = Math.floor(Math.random() * 256);
    bytes[1] = Math.floor(Math.random() * 256);
  }
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `log-${Date.now()}-${hex}`;
}

function slugifyName(value) {
  const slug = String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return slug || 'brief';
}

function formatLogDate(ts, lang) {
  if (!ts) return '';
  const date = new Date(ts);
  if (Number.isNaN(date.getTime())) return String(ts);
  try {
    return new Intl.DateTimeFormat(lang, { dateStyle: 'short', timeStyle: 'short' }).format(date);
  } catch {
    return date.toISOString().slice(0, 16).replace('T', ' ');
  }
}

export function renderCloudWizard(container, i18n, identity) {
  void identity;
  if (typeof activeCleanup === 'function') {
    try {
      activeCleanup();
    } catch (error) {
      console.error('[CloudWizard] Error al limpiar la vista anterior:', error);
    }
    activeCleanup = null;
  }

  const t = (key, params) => interpolate(i18n.t(key), params);
  const esc = escapeHtml;

  let loadWarning = false;
  let loadedSource = null;
  let loadedLanguage = null;
  let state;
  try {
    const v2 = StorageRepository.get(STORAGE_KEY, null);
    const v1 = StorageRepository.get(LEGACY_KEY, null);
    const resolved = resolveState({ v2, v1, now: new Date().toISOString() });
    state = resolved.state;
    loadedSource = resolved.source;
    loadedLanguage = state.prompt.language;
    if (resolved.source === 'v1' && resolved.migrated) {
      if (!StorageRepository.set(STORAGE_KEY, normalizeState(state))) loadWarning = true;
    }
  } catch (error) {
    console.error('[CloudWizard] Error leyendo estado:', error);
    state = resolveState({}).state;
  }
  state.prompt.language = i18n.currentLang;
  if (loadedSource && loadedSource !== 'default' && loadedLanguage !== i18n.currentLang) {
    persistState({ showStatusMessage: false });
  }

  let formatTouched = false;
  let saveTimer = null;
  let announceTimer = null;
  let currentPrompt = null;

  const fieldAccessor = {
    name: { get: () => state.brief.name, set: (v) => { state.brief.name = v; } },
    problem: { get: () => state.brief.problem, set: (v) => { state.brief.problem = v; } },
    'users.custom': {
      get: () => state.brief.users.custom,
      set: (v) => { state.brief.users.custom = v; },
    },
    'actions.0': { get: () => state.brief.actions[0], set: (v) => { state.brief.actions[0] = v; } },
    'actions.1': { get: () => state.brief.actions[1], set: (v) => { state.brief.actions[1] = v; } },
    'actions.2': { get: () => state.brief.actions[2], set: (v) => { state.brief.actions[2] = v; } },
    outOfScope: {
      get: () => state.brief.outOfScope,
      set: (v) => {
        state.brief.outOfScope = v;
        state.brief.outOfScopeSkipped = false;
      },
    },
    'quality.stack': { get: () => state.quality.stack, set: (v) => { state.quality.stack = v; } },
    'quality.extra': { get: () => state.quality.extra, set: (v) => { state.quality.extra = v; } },
    'quality.acceptanceCriteria.0': {
      get: () => state.quality.acceptanceCriteria[0],
      set: (v) => { state.quality.acceptanceCriteria[0] = v; },
    },
    'quality.acceptanceCriteria.1': {
      get: () => state.quality.acceptanceCriteria[1],
      set: (v) => { state.quality.acceptanceCriteria[1] = v; },
    },
    'quality.acceptanceCriteria.2': {
      get: () => state.quality.acceptanceCriteria[2],
      set: (v) => { state.quality.acceptanceCriteria[2] = v; },
    },
  };

  function stateHasPII() {
    if (findPIIFields(state).length > 0) return true;
    return state.aiLog.some((entry) => detectPII(entry.note || ''));
  }

  function showStatus(message, statusKind = '') {
    const el = container.querySelector('#brief-status');
    if (!el) return;
    el.textContent = message || '';
    if (statusKind) el.setAttribute('data-status', statusKind);
    else el.removeAttribute('data-status');
  }

  function persistState({ showStatusMessage = true } = {}) {
    state.prompt.language = i18n.currentLang;
    if (stateHasPII()) {
      if (showStatusMessage) showStatus(t('brief_err_pii'), 'error');
      return false;
    }
    const candidate = normalizeState(state);
    candidate.updatedAt = new Date().toISOString();
    const serialized = JSON.stringify(candidate);
    if (serialized.length > MAX_SERIALIZED_BYTES) {
      console.error('[CloudWizard] Estado demasiado grande para guardarlo.');
      if (showStatusMessage) showStatus(t('brief_save_error'), 'error');
      return false;
    }
    state.updatedAt = candidate.updatedAt;
    const ok = StorageRepository.set(STORAGE_KEY, candidate);
    if (!ok) {
      if (showStatusMessage) showStatus(t('brief_save_error'), 'error');
      return false;
    }
    if (showStatusMessage) showStatus(t('brief_save_ok'), 'ok');
    return true;
  }

  function scheduleSave() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      saveTimer = null;
      persistState({ showStatusMessage: true });
    }, 300);
  }

  function saveNow({ showStatusMessage = true } = {}) {
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    return persistState({ showStatusMessage });
  }

  function fieldInputElement(field) {
    const id = FIELD_INPUT_IDS[field];
    return id ? container.querySelector(`#${id}`) : null;
  }

  function setInvalid(field, invalid) {
    const input = fieldInputElement(field);
    if (!input) return;
    if (invalid) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  function showFieldError(field, error) {
    const el = container.querySelector(`#${fieldErrorId(field)}`);
    if (el) {
      el.textContent = t(error.key, error.params || {});
      el.hidden = false;
    }
    setInvalid(field, true);
    if (error.key === 'brief_err_name_or_problem') {
      setInvalid('name', true);
      setInvalid('problem', true);
    }
  }

  function clearFieldError(field) {
    const el = container.querySelector(`#${fieldErrorId(field)}`);
    if (el) {
      el.textContent = '';
      el.hidden = true;
    }
    setInvalid(field, false);
  }

  function hideErrorSummary() {
    const box = container.querySelector('#brief-error-summary');
    if (!box) return;
    box.hidden = true;
    box.replaceChildren();
  }

  function focusErrorField(field, summaryBox) {
    const input = fieldInputElement(field);
    if (input && !input.closest('[hidden]')) {
      input.focus();
    } else if (summaryBox) {
      summaryBox.focus();
    }
  }

  function showErrorSummary(errors) {
    const box = container.querySelector('#brief-error-summary');
    if (!box || errors.length === 0) return;
    box.replaceChildren();
    const title = document.createElement('p');
    title.textContent = t('brief_err_summary');
    box.appendChild(title);
    const ul = document.createElement('ul');
    const seen = new Set();
    for (const error of errors) {
      const message = t(error.key, error.params || {});
      if (seen.has(message)) continue;
      seen.add(message);
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 's-link-btn';
      btn.textContent = message;
      btn.addEventListener('click', () => focusErrorField(error.field, box));
      li.appendChild(btn);
      ul.appendChild(li);
    }
    box.appendChild(ul);
    box.hidden = false;
    box.focus();
    focusErrorField(errors[0].field, box);
  }

  function updateCounter(field) {
    const max = FIELD_LIMITS[field];
    if (!max) return;
    const input = fieldInputElement(field);
    const counter = container.querySelector(`#brief-count-${fieldSlug(field)}`);
    if (!input || !counter) return;
    counter.textContent = t('brief_counter', { count: input.value.length, max });
  }

  function updateUsersWarning() {
    const warn = container.querySelector('#brief-users-warn');
    if (!warn) return;
    const hasUsers =
      state.brief.users.presets.length > 0 || state.brief.users.custom.trim() !== '';
    warn.hidden = hasUsers;
  }

  function updateOutOfScopeUi() {
    const chip = container.querySelector('#brief-oos-chip');
    const warn = container.querySelector('#brief-oos-warn');
    const skipped = Boolean(state.brief.outOfScopeSkipped);
    if (chip) chip.setAttribute('aria-pressed', skipped ? 'true' : 'false');
    if (warn) warn.hidden = !skipped;
  }

  function renderTextField({ field, labelKey, placeholderKey, helpKey = '' }) {
    const id = FIELD_INPUT_IDS[field];
    const max = FIELD_LIMITS[field];
    const helpId = helpKey ? `brief-help-${fieldSlug(field)}` : '';
    const errId = fieldErrorId(field);
    const describedBy = [helpId, errId].filter(Boolean).join(' ');
    const value = fieldAccessor[field] ? fieldAccessor[field].get() : '';
    return `
      <div class="form-group">
        <div class="s-field-meta">
          <label class="form-label" for="${id}">${esc(t(labelKey))}</label>
          <span class="s-counter" id="brief-count-${fieldSlug(field)}" aria-hidden="true">${esc(
            t('brief_counter', { count: value.length, max })
          )}</span>
        </div>
        <input type="text" id="${id}" class="form-input" maxlength="${max}"
          placeholder="${esc(t(placeholderKey))}" aria-describedby="${describedBy}" />
        ${helpKey ? `<p class="s-field-help" id="${helpId}">${esc(t(helpKey))}</p>` : ''}
        <p class="s-field-error" id="${errId}" hidden></p>
      </div>`;
  }

  function renderTextareaField({ field, labelKey, placeholderKey, helpKey = '' }) {
    const id = FIELD_INPUT_IDS[field];
    const max = FIELD_LIMITS[field];
    const helpId = helpKey ? `brief-help-${fieldSlug(field)}` : '';
    const errId = fieldErrorId(field);
    const describedBy = [helpId, errId].filter(Boolean).join(' ');
    const value = fieldAccessor[field] ? fieldAccessor[field].get() : '';
    return `
      <div class="form-group">
        <div class="s-field-meta">
          <label class="form-label" for="${id}">${esc(t(labelKey))}</label>
          <span class="s-counter" id="brief-count-${fieldSlug(field)}" aria-hidden="true">${esc(
            t('brief_counter', { count: value.length, max })
          )}</span>
        </div>
        <textarea id="${id}" class="form-textarea" maxlength="${max}"
          placeholder="${esc(t(placeholderKey))}" aria-describedby="${describedBy}"></textarea>
        ${helpKey ? `<p class="s-field-help" id="${helpId}">${esc(t(helpKey))}</p>` : ''}
        <p class="s-field-error" id="${errId}" hidden></p>
      </div>`;
  }

  function buildActionBar() {
    let left = '';
    let right = '';
    if (state.step === 0) {
      right = `<button type="submit" form="brief-form-0" class="btn btn-primary">${esc(
        t('brief_btn_start')
      )}</button>`;
    } else if (state.step === 1) {
      left = `<button type="button" class="btn" data-nav="0">${esc(t('brief_btn_back'))}</button>`;
      right = `<button type="submit" form="brief-form-1" class="btn btn-primary">${esc(
        t('brief_btn_next')
      )}</button>`;
    } else if (state.step === 2) {
      left = `<button type="button" class="btn" data-nav="1">${esc(t('brief_btn_back'))}</button>`;
      right = `<button type="submit" form="brief-form-2" class="btn btn-primary">${esc(
        t('brief_btn_to_deliver')
      )}</button>`;
    } else {
      left = `<button type="button" class="btn" data-nav="2">${esc(t('brief_btn_back'))}</button>`;
      right = `<button type="button" class="btn" data-nav="0">${esc(t('brief_btn_review'))}</button>`;
    }
    return `<div class="s-action-group">${left}</div><div class="s-action-group">${right}</div>`;
  }

  function buildShell() {
    const step = state.step;
    const mode = state.mode === 'architect' ? 'architect' : 'persona';
    const info = STEP_INFO[step] || STEP_INFO[0];
    const stepsHtml = [0, 1, 2, 3]
      .map((index) => {
        const current = index === step;
        const clickable = index < step;
        const cls = `s-brief-step${current ? ' s-brief-step-current' : ''}`;
        const attrs = [
          current ? 'aria-current="step"' : '',
          clickable || current ? '' : 'disabled',
        ]
          .filter(Boolean)
          .join(' ');
        return `<li><button type="button" class="${cls}" data-step-target="${index}" ${attrs}>${esc(
          t(`brief_step_${index}`)
        )}</button></li>`;
      })
      .join('');
    let body = '';
    if (step === 0) body = buildScreen0();
    else if (step === 1) body = buildScreen1();
    else if (step === 2) body = buildScreen2();
    else body = buildScreen3();

    return `
      <div class="s-brief" data-step="${step}" data-mode="${mode}">
        <section class="panel-card s-brief-hero" aria-labelledby="brief-title">
          <div class="s-brief-hero-text">
            <h2 id="brief-title">${esc(t('brief_title'))}</h2>
            <p>${esc(t('brief_subtitle'))}</p>
          </div>
          <fieldset class="s-mode-fieldset no-print">
            <legend>${esc(t('brief_mode_label'))}</legend>
            <div class="s-mode-options">
              <label class="s-mode-option">
                <input type="radio" name="brief-mode" value="persona" ${mode === 'persona' ? 'checked' : ''} />
                <span>${esc(t('brief_mode_persona'))}</span>
              </label>
              <label class="s-mode-option">
                <input type="radio" name="brief-mode" value="architect" ${mode === 'architect' ? 'checked' : ''} />
                <span>${esc(t('brief_mode_architect'))}</span>
              </label>
            </div>
            <details class="help-details s-mode-help">
              <summary class="help-summary">${esc(t('wiz_help_toggle'))}</summary>
              <p class="help-content">${esc(t('brief_mode_help'))}</p>
            </details>
          </fieldset>
        </section>

        <section class="panel-card s-brief-panel" aria-labelledby="brief-screen-heading">
          <aside class="realworld-callout" aria-labelledby="brief-realworld-heading">
            <h2 id="brief-realworld-heading" class="realworld-callout-title">${esc(
              t('wiz_realworld_title')
            )}</h2>
            <p class="realworld-callout-text">${esc(t(`brief_realworld_${step}_desc`))}</p>
          </aside>

          <div class="s-brief-stepper-wrap no-print">
            <p class="s-brief-progress">${esc(t('brief_progress', { n: step + 1 }))}</p>
            <ol class="s-brief-stepper" aria-label="${esc(t('brief_stepper_label'))}">
              ${stepsHtml}
            </ol>
          </div>

          <h2 id="brief-screen-heading" class="s-screen-title" tabindex="-1">${esc(
            t(info.title)
          )}</h2>
          <p class="s-screen-intro">${esc(t(info.intro))}</p>

          ${body}

          <div id="brief-status" class="s-status-bar" role="status" aria-live="polite"></div>
          <div class="s-action-bar no-print">${buildActionBar()}</div>
        </section>
      </div>`;
  }

  function buildScreen0() {
    const typeCards = PROJECT_TYPES.map(
      (type) => `
        <label class="s-option-card">
          <input type="radio" name="projectType" value="${type}" ${
            state.profile.projectType === type ? 'checked' : ''
          } />
          <span class="s-option-text">
            <span class="s-option-title">${esc(t(`brief_type_${type}`))}</span>
            <span class="s-option-hint">${esc(t(`brief_type_${type}_ex`))}</span>
          </span>
        </label>`
    ).join('');
    const expCards = EXPERIENCE_LEVELS.map(
      (exp) => `
        <label class="s-option-card">
          <input type="radio" name="experience" value="${exp}" ${
            state.profile.experience === exp ? 'checked' : ''
          } />
          <span class="s-option-text">
            <span class="s-option-title">${esc(t(`brief_exp_${exp}`))}</span>
          </span>
        </label>`
    ).join('');
    return `
      <form id="brief-form-0" novalidate>
        <fieldset class="s-fieldset">
          <legend class="form-label">${esc(t('brief_s0_q_type'))}</legend>
          <div class="s-option-grid">${typeCards}</div>
        </fieldset>
        <fieldset class="s-fieldset">
          <legend class="form-label">${esc(t('brief_s0_q_exp'))}</legend>
          <div class="s-option-grid s-option-grid-compact">${expCards}</div>
        </fieldset>
        <p class="s-field-help">${esc(t('brief_s0_prefill_note'))}</p>
      </form>`;
  }

  function buildScreen1() {
    const presetChecks = USER_PRESETS.map(
      (preset) => `
        <label class="s-checkbox-label">
          <input type="checkbox" name="userPreset" value="${preset}" ${
            state.brief.users.presets.includes(preset) ? 'checked' : ''
          } />
          <span>${esc(t(`brief_users_${preset}`))}</span>
        </label>`
    ).join('');
    const actionFields = [0, 1, 2]
      .map((index) => {
        const field = `actions.${index}`;
        const id = FIELD_INPUT_IDS[field];
        const errId = fieldErrorId(field);
        return `
          <div class="s-action-field">
            <label class="s-action-number" for="${id}">${index + 1}.</label>
            <input type="text" id="${id}" class="form-input" maxlength="${LIMITS.action}"
              placeholder="${esc(t(`brief_action_placeholder_${index + 1}`))}"
              aria-describedby="brief-actions-help ${errId}" />
            <p class="s-field-error" id="${errId}" hidden></p>
          </div>`;
      })
      .join('');
    const deadlineOptions = DEADLINES.map(
      (deadline) =>
        `<option value="${deadline}" ${
          state.brief.deadline === deadline ? 'selected' : ''
        }>${esc(t(`brief_deadline_${deadline}`))}</option>`
    ).join('');
    const skipped = Boolean(state.brief.outOfScopeSkipped);
    return `
      <form id="brief-form-1" novalidate>
        <div id="brief-error-summary" class="s-error-summary" role="alert" tabindex="-1" hidden></div>

        <div class="form-grid">
          ${renderTextField({
            field: 'name',
            labelKey: 'brief_field_name_label',
            placeholderKey: 'brief_field_name_placeholder',
            helpKey: 'brief_field_name_help',
          })}
          ${renderTextareaField({
            field: 'problem',
            labelKey: 'brief_field_problem_label',
            placeholderKey: 'brief_field_problem_placeholder',
            helpKey: 'brief_field_problem_help',
          })}
        </div>

        <fieldset class="s-fieldset">
          <legend class="form-label">${esc(t('brief_field_users_label'))}</legend>
          <div class="s-checkbox-grid">${presetChecks}</div>
          ${renderTextField({
            field: 'users.custom',
            labelKey: 'brief_users_custom_label',
            placeholderKey: 'brief_users_custom_placeholder',
          })}
          <p id="brief-users-warn" class="s-field-warn" role="status">${esc(
            t('brief_warn_unknown')
          )}</p>
        </fieldset>

        <fieldset class="s-fieldset">
          <legend class="form-label">${esc(t('brief_field_actions_label'))}</legend>
          <p class="s-field-help" id="brief-actions-help">${esc(t('brief_field_actions_help'))}</p>
          <div class="s-actions-grid">${actionFields}</div>
        </fieldset>

        <div class="form-group">
          <div class="s-field-meta">
            <label class="form-label" for="brief-out-of-scope">${esc(
              t('brief_field_out_of_scope_label')
            )}</label>
            <span class="s-counter" id="brief-count-out-of-scope" aria-hidden="true">${esc(
              t('brief_counter', { count: state.brief.outOfScope.length, max: LIMITS.outOfScope })
            )}</span>
          </div>
          <textarea id="brief-out-of-scope" class="form-textarea" maxlength="${LIMITS.outOfScope}"
            placeholder="${esc(t('brief_field_out_of_scope_placeholder'))}"
            aria-describedby="brief-help-out-of-scope brief-oos-warn brief-err-out-of-scope"></textarea>
          <p class="s-field-help" id="brief-help-out-of-scope">${esc(
            t('brief_field_out_of_scope_help')
          )}</p>
          <div>
            <button type="button" id="brief-oos-chip" class="s-chip" aria-pressed="${
              skipped ? 'true' : 'false'
            }">${esc(t('brief_field_out_of_scope_unknown'))}</button>
          </div>
          <p id="brief-oos-warn" class="s-field-warn" role="status" ${skipped ? '' : 'hidden'}>${esc(
            t('brief_warn_unknown')
          )}</p>
          <p class="s-field-error" id="${fieldErrorId('outOfScope')}" hidden></p>
        </div>

        <div class="form-group">
          <label class="form-label" for="brief-deadline">${esc(t('brief_field_deadline_label'))}</label>
          <select id="brief-deadline" class="form-input">${deadlineOptions}</select>
        </div>
      </form>`;
  }

  function buildScreen2() {
    const qualityItems = QUALITY_PRESETS.map((id) => {
      const locked = MANDATORY_QUALITY.includes(id);
      const checked = locked || state.quality.preset.includes(id);
      const inputId = `brief-quality-${id}`;
      const helpId = `brief-help-quality-${id}`;
      const describedBy = locked ? `${helpId} brief-quality-locked-hint` : helpId;
      const helpContent = (QUALITY_HELP[id] || [])
        .map((key) => `<p class="help-content">${esc(t(key))}</p>`)
        .join('');
      const inputAttrs = locked
        ? 'checked disabled'
        : `data-quality-preset="${id}" ${checked ? 'checked' : ''}`;
      return `
        <li class="checklist-item checklist-item-stacked">
          <div class="checklist-row-main">
            <input type="checkbox" id="${inputId}" class="checklist-checkbox" ${inputAttrs}
              aria-describedby="${describedBy}" />
            <label for="${inputId}">${esc(t(`brief_quality_${id}_label`))}</label>
            ${locked ? `<span class="step-pill">${esc(t('brief_quality_locked'))}</span>` : ''}
          </div>
          <details class="help-details no-print">
            <summary class="help-summary">${esc(t('wiz_help_toggle'))}</summary>
            <div id="${helpId}">${helpContent}</div>
          </details>
        </li>`;
    }).join('');

    const criteriaFields = [0, 1, 2]
      .map((index) => {
        const field = `quality.acceptanceCriteria.${index}`;
        const id = FIELD_INPUT_IDS[field];
        const max = FIELD_LIMITS[field];
        const errId = fieldErrorId(field);
        const value = state.quality.acceptanceCriteria[index] || '';
        return `
          <div class="s-action-field">
            <div class="s-field-meta">
              <label class="s-action-number" for="${id}">${index + 1}.</label>
              <span class="s-counter" id="brief-count-${fieldSlug(field)}" aria-hidden="true">${esc(
                t('brief_counter', { count: value.length, max })
              )}</span>
            </div>
            <input type="text" id="${id}" class="form-input" maxlength="${max}"
              placeholder="${esc(t(`brief_criteria_placeholder_${index + 1}`))}"
              aria-describedby="brief-criteria-help ${errId}" />
            <p class="s-field-error" id="${errId}" hidden></p>
          </div>`;
      })
      .join('');

    const evidenceChecks = EVIDENCES.map(
      (id) => `
        <label class="s-checkbox-label">
          <input type="checkbox" name="evidence" value="${id}" ${
            state.quality.evidences.includes(id) ? 'checked' : ''
          } />
          <span>${esc(t(`brief_evidence_${id}`))}</span>
        </label>`
    ).join('');

    return `
      <form id="brief-form-2" novalidate>
        <div id="brief-error-summary" class="s-error-summary" role="alert" tabindex="-1" hidden></div>

        <fieldset class="s-fieldset">
          <legend class="sr-only">${esc(t('brief_s2_title'))}</legend>
          <p class="s-field-help">${esc(t('brief_quality_locked'))}: <span id="brief-quality-locked-hint">${esc(
            t('brief_quality_locked_hint')
          )}</span></p>
          <ul class="checklist-group">${qualityItems}</ul>
        </fieldset>

        <div class="form-grid">
          ${renderTextField({
            field: 'quality.extra',
            labelKey: 'brief_quality_extra_label',
            placeholderKey: 'brief_quality_extra_placeholder',
            helpKey: 'brief_quality_extra_help',
          })}
          <div data-architect-only ${state.mode === 'architect' ? '' : 'hidden'}>
            ${renderTextField({
              field: 'quality.stack',
              labelKey: 'brief_stack_label',
              placeholderKey: 'brief_stack_placeholder',
              helpKey: 'brief_stack_help',
            })}
          </div>
        </div>

        <fieldset class="s-fieldset">
          <legend class="form-label">${esc(t('brief_criteria_label'))}</legend>
          <p class="s-field-help" id="brief-criteria-help">${esc(t('brief_criteria_help'))}</p>
          <div class="s-actions-grid">${criteriaFields}</div>
        </fieldset>

        <fieldset class="s-fieldset">
          <legend class="form-label">${esc(t('brief_evidences_label'))}</legend>
          <p class="s-field-help">${esc(t('brief_evidences_help'))}</p>
          <div class="s-checkbox-grid">${evidenceChecks}</div>
        </fieldset>
      </form>`;
  }

  function buildScreen3() {
    const hasBrief = Boolean(state.brief.name.trim() || state.brief.problem.trim());
    if (!hasBrief) {
      return `
        <div class="s-empty-state">
          <p class="s-empty-title">${esc(t('brief_empty_title'))}</p>
          <p>${esc(t('brief_empty_desc'))}</p>
          <button type="button" id="brief-empty-cta" class="btn btn-primary">${esc(
            t('brief_empty_cta')
          )}</button>
        </div>`;
    }

    const toolOptions = TOOLS.map(
      (tool) =>
        `<option value="${tool}" ${state.prompt.tool === tool ? 'selected' : ''}>${esc(
          t(`brief_tool_${tool}`)
        )}</option>`
    ).join('');
    const formatOptions = FORMATS.map(
      (format) =>
        `<option value="${format}" ${state.prompt.format === format ? 'selected' : ''}>${esc(
          t(`brief_format_${format}`)
        )}</option>`
    ).join('');
    const phaseOptions = PHASES.map(
      (phase) => `
        <label class="s-option-card">
          <input type="radio" name="phase" value="${phase}" ${
            state.prompt.phase === phase ? 'checked' : ''
          } />
          <span class="s-option-text">
            <span class="s-option-title">${esc(t(`brief_phase_${phase}`))}</span>
            <span class="s-option-hint">${esc(t(`brief_phase_${phase}_hint`))}</span>
          </span>
        </label>`
    ).join('');
    const checklistHtml = CHECKLIST_KEYS.map(
      (key, index) => `
        <li>
          <label class="s-checkbox-label">
            <input type="checkbox" id="brief-s3-chk-${index}" />
            <span>${esc(t(key))}</span>
          </label>
        </li>`
    ).join('');
    const blockNotes = BLOCKS.map(
      ({ id }) => `
        <details class="help-details s-block-note">
          <summary class="help-summary">${esc(t(`prompt_blk_${id}`))}</summary>
          <p class="help-content">${esc(t(`prompt_blk_${id}_hint`))}</p>
        </details>`
    ).join('');

    return `
      <div class="s-s3-controls">
        <div class="form-group">
          <label class="form-label" for="brief-tool">${esc(t('brief_s3_tool_label'))}</label>
          <select id="brief-tool" class="form-input">${toolOptions}</select>
        </div>
        <div class="form-group" data-architect-only ${state.mode === 'architect' ? '' : 'hidden'}>
          <label class="form-label" for="brief-format">${esc(t('brief_s3_format_label'))}</label>
          <select id="brief-format" class="form-input">${formatOptions}</select>
          <p class="s-field-help">${esc(t('brief_format_hint'))}</p>
        </div>
        <fieldset class="s-fieldset">
          <legend class="form-label">${esc(t('brief_s3_phase_label'))}</legend>
          <div class="s-option-grid s-option-grid-compact">${phaseOptions}</div>
        </fieldset>
      </div>

      <div class="s-preview-block">
        <div class="s-field-meta">
          <h3 id="brief-preview-heading" class="s-subheading">${esc(t('brief_s3_preview_title'))}</h3>
          <span id="brief-preview-updated" class="s-preview-updated" role="status" aria-live="polite"></span>
        </div>
        <p class="s-field-help" id="brief-preview-help">${esc(t('brief_s3_preview_help'))}</p>
        <p id="brief-preview-error" class="s-field-error" role="alert" hidden></p>
        <p id="brief-stale-note" class="s-field-warn" role="status" hidden>${esc(
          t('brief_s3_stale_note')
        )}</p>
        <pre id="brief-prompt-preview" class="prompt-output-box" role="region" tabindex="0"
          aria-labelledby="brief-preview-heading" aria-describedby="brief-preview-help"></pre>
        <div class="s-preview-notes">${blockNotes}</div>
      </div>

      <div class="s-s3-actions no-print">
        <button type="button" id="brief-copy" class="btn btn-primary">${esc(
          t('brief_s3_btn_copy')
        )}</button>
        <button type="button" id="brief-download" class="btn">${esc(
          t('brief_s3_btn_download')
        )}</button>
        <button type="button" id="brief-save-dossier" class="btn">${esc(
          t('brief_s3_btn_save')
        )}</button>
        <p id="brief-action-status" class="s-status-line" role="status" aria-live="polite"></p>
      </div>

      <section class="s-checklist no-print" aria-labelledby="brief-s3-checklist-title">
        <h3 id="brief-s3-checklist-title" class="s-subheading">${esc(
          t('brief_s3_checklist_title')
        )}</h3>
        <ul class="s-plain-checks">${checklistHtml}</ul>
      </section>

      <section class="s-next">
        <h3 class="s-subheading">${esc(t('brief_s3_next_title'))}</h3>
        <p>${esc(t('brief_s3_next_desc'))}</p>
      </section>

      <section class="s-ai-log no-print" aria-labelledby="brief-log-title">
        <h3 id="brief-log-title" class="s-subheading">${esc(t('brief_log_title'))}</h3>
        <p class="s-field-help">${esc(t('brief_log_desc'))}</p>
        <p id="brief-log-full" class="s-field-warn" ${state.aiLog.length >= MAX_AI_LOG_ENTRIES ? '' : 'hidden'}>${esc(
          t('brief_log_full')
        )}</p>
        <div id="brief-log-list" class="s-log-list"></div>
      </section>`;
  }

  function goToStep(target) {
    if (!Number.isInteger(target) || target < 0 || target > 3) return;
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    state.step = target;
    persistState({ showStatusMessage: false });
    render({ focusHeading: true });
  }

  function bindLiveField(field) {
    const input = fieldInputElement(field);
    const accessor = fieldAccessor[field];
    if (!input || !accessor) return null;
    input.value = accessor.get();
    updateCounter(field);
    input.addEventListener('input', () => {
      accessor.set(input.value);
      if (field === 'name' || field === 'problem') {
        clearFieldError('name');
        clearFieldError('problem');
      } else {
        clearFieldError(field);
      }
      if (field === 'outOfScope') updateOutOfScopeUi();
      hideErrorSummary();
      updateCounter(field);
      scheduleSave();
    });
    input.addEventListener('blur', () => {
      let error = validateFieldValue(field, input.value);
      if (
        !error &&
        field === 'outOfScope' &&
        !input.value.trim() &&
        !state.brief.outOfScopeSkipped
      ) {
        error = { key: 'brief_err_out_of_scope', params: {} };
      }
      if (error) {
        showFieldError(field, error);
        return;
      }
      if (field === 'name' || field === 'problem') {
        if (!state.brief.name.trim() && !state.brief.problem.trim()) {
          showFieldError('name', { key: 'brief_err_name_or_problem', params: {} });
        } else {
          clearFieldError('name');
          clearFieldError('problem');
        }
      } else if (field !== 'outOfScope' || input.value.trim() || state.brief.outOfScopeSkipped) {
        clearFieldError(field);
      }
    });
    return input;
  }

  const SCREEN1_FIELDS = [
    'name',
    'problem',
    'users.custom',
    'actions.0',
    'actions.1',
    'actions.2',
    'outOfScope',
  ];
  const SCREEN2_FIELDS = [
    'quality.stack',
    'quality.extra',
    'quality.acceptanceCriteria.0',
    'quality.acceptanceCriteria.1',
    'quality.acceptanceCriteria.2',
  ];

  function syncScreen1FromDom() {
    for (const field of SCREEN1_FIELDS) {
      const input = fieldInputElement(field);
      const accessor = fieldAccessor[field];
      if (!input || !accessor) continue;
      if (field === 'outOfScope') {
        state.brief.outOfScope = input.value;
        if (input.value.trim() !== '') state.brief.outOfScopeSkipped = false;
      } else {
        accessor.set(input.value);
      }
    }
  }

  function syncScreen2FromDom() {
    for (const field of SCREEN2_FIELDS) {
      const input = fieldInputElement(field);
      const accessor = fieldAccessor[field];
      if (input && accessor) accessor.set(input.value);
    }
  }

  function validateScreen1() {
    syncScreen1FromDom();
    hideErrorSummary();
    for (const field of SCREEN1_FIELDS) clearFieldError(field);
    clearFieldError('name');
    clearFieldError('problem');
    const errors = [];
    const pushError = (error) => {
      if (!errors.some((e) => e.field === error.field && e.key === error.key)) errors.push(error);
    };
    if (!state.brief.name.trim() && !state.brief.problem.trim()) {
      pushError({ field: 'name', key: 'brief_err_name_or_problem', params: {} });
    }
    for (const field of SCREEN1_FIELDS) {
      const input = fieldInputElement(field);
      const value = input ? input.value : '';
      const error = validateFieldValue(field, value);
      if (error) pushError({ field, ...error });
      if (
        field === 'outOfScope' &&
        !value.trim() &&
        !state.brief.outOfScopeSkipped
      ) {
        pushError({ field, key: 'brief_err_out_of_scope', params: {} });
      }
    }
    for (const error of errors) showFieldError(error.field, error);
    if (errors.length > 0) showErrorSummary(errors);
    return errors;
  }

  function validateScreen2() {
    syncScreen2FromDom();
    hideErrorSummary();
    for (const field of SCREEN2_FIELDS) clearFieldError(field);
    const errors = [];
    for (const field of SCREEN2_FIELDS) {
      const input = fieldInputElement(field);
      const error = validateFieldValue(field, input ? input.value : '');
      if (error) {
        errors.push({ field, ...error });
        showFieldError(field, error);
      }
    }
    if (errors.length > 0) showErrorSummary(errors);
    return errors;
  }

  function bindCommon() {
    container.querySelectorAll('input[name="brief-mode"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        if (!radio.checked) return;
        state.mode = radio.value === 'architect' ? 'architect' : 'persona';
        const root = container.querySelector('.s-brief');
        if (root) root.dataset.mode = state.mode;
        container.querySelectorAll('[data-architect-only]').forEach((el) => {
          el.hidden = state.mode !== 'architect';
        });
        scheduleSave();
      });
    });
    container.querySelectorAll('[data-step-target]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = Number(btn.dataset.stepTarget);
        if (
          Number.isInteger(target) &&
          target >= 0 &&
          target <= 3 &&
          target !== state.step &&
          target < state.step
        ) {
          goToStep(target);
        }
      });
    });
    container.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = Number(btn.dataset.nav);
        if (Number.isInteger(target) && target >= 0 && target <= 3) goToStep(target);
      });
    });
  }

  function bindScreen0() {
    const form = container.querySelector('#brief-form-0');
    if (form) {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        goToStep(1);
      });
    }
    container.querySelectorAll('input[name="projectType"]').forEach((input) => {
      input.checked = state.profile.projectType === input.value;
      input.addEventListener('change', () => {
        if (!input.checked) return;
        state.profile.projectType = PROJECT_TYPES.includes(input.value)
          ? input.value
          : 'unknown';
        scheduleSave();
      });
    });
    container.querySelectorAll('input[name="experience"]').forEach((input) => {
      input.checked = state.profile.experience === input.value;
      input.addEventListener('change', () => {
        if (!input.checked) return;
        state.profile.experience = EXPERIENCE_LEVELS.includes(input.value)
          ? input.value
          : 'unknown';
        scheduleSave();
      });
    });
  }

  function bindScreen1() {
    const form = container.querySelector('#brief-form-1');
    if (form) {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const errors = validateScreen1();
        if (errors.length === 0) {
          persistState({ showStatusMessage: false });
          state.step = 2;
          render({ focusHeading: true });
        }
      });
    }
    for (const field of SCREEN1_FIELDS) bindLiveField(field);

    const customInput = fieldInputElement('users.custom');
    if (customInput) customInput.addEventListener('input', updateUsersWarning);

    const presets = container.querySelectorAll('input[name="userPreset"]');
    presets.forEach((checkbox) => {
      checkbox.checked = state.brief.users.presets.includes(checkbox.value);
      checkbox.addEventListener('change', () => {
        const selected = new Set(
          Array.from(container.querySelectorAll('input[name="userPreset"]:checked')).map(
            (el) => el.value
          )
        );
        state.brief.users.presets = USER_PRESETS.filter((preset) => selected.has(preset));
        updateUsersWarning();
        hideErrorSummary();
        scheduleSave();
      });
    });

    const deadlineSelect = container.querySelector('#brief-deadline');
    if (deadlineSelect) {
      deadlineSelect.value = state.brief.deadline;
      deadlineSelect.addEventListener('change', () => {
        state.brief.deadline = DEADLINES.includes(deadlineSelect.value)
          ? deadlineSelect.value
          : 'unknown';
        scheduleSave();
      });
    }

    const chip = container.querySelector('#brief-oos-chip');
    const outOfScopeInput = fieldInputElement('outOfScope');
    if (chip) {
      chip.addEventListener('click', () => {
        if (!state.brief.outOfScopeSkipped) {
          state.brief.outOfScopeSkipped = true;
          state.brief.outOfScope = '';
          if (outOfScopeInput) outOfScopeInput.value = '';
          clearFieldError('outOfScope');
          hideErrorSummary();
          updateCounter('outOfScope');
        } else {
          state.brief.outOfScopeSkipped = false;
        }
        updateOutOfScopeUi();
        scheduleSave();
      });
    }
    updateUsersWarning();
    updateOutOfScopeUi();
  }

  function bindScreen2() {
    const form = container.querySelector('#brief-form-2');
    if (form) {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const errors = validateScreen2();
        if (errors.length === 0) {
          persistState({ showStatusMessage: false });
          state.step = 3;
          render({ focusHeading: true });
        }
      });
    }
    for (const field of SCREEN2_FIELDS) bindLiveField(field);

    container.querySelectorAll('input[data-quality-preset]').forEach((checkbox) => {
      const presetId = checkbox.dataset.qualityPreset;
      checkbox.checked = state.quality.preset.includes(presetId);
      checkbox.addEventListener('change', () => {
        const selected = new Set(
          Array.from(container.querySelectorAll('input[data-quality-preset]:checked')).map(
            (el) => el.dataset.qualityPreset
          )
        );
        state.quality.preset = QUALITY_PRESETS.filter(
          (id) => MANDATORY_QUALITY.includes(id) || selected.has(id)
        );
        scheduleSave();
      });
    });

    container.querySelectorAll('input[name="evidence"]').forEach((checkbox) => {
      checkbox.checked = state.quality.evidences.includes(checkbox.value);
      checkbox.addEventListener('change', () => {
        const selected = new Set(
          Array.from(container.querySelectorAll('input[name="evidence"]:checked')).map(
            (el) => el.value
          )
        );
        state.quality.evidences = EVIDENCES.filter((id) => selected.has(id));
        scheduleSave();
      });
    });
  }

  function setS3ActionsDisabled(disabled) {
    for (const selector of ['#brief-copy', '#brief-download', '#brief-save-dossier']) {
      const btn = container.querySelector(selector);
      if (btn) btn.disabled = disabled;
    }
  }

  function setActionStatus(message, isError = false) {
    const el = container.querySelector('#brief-action-status');
    if (!el) return;
    el.textContent = message;
    if (isError) el.setAttribute('data-status', 'error');
    else el.removeAttribute('data-status');
  }

  function markPromptUsed() {
    if (!currentPrompt) return;
    state.prompt.generatedAt = new Date().toISOString();
    state.prompt.lastHash = currentPrompt.hash;
    const stale = container.querySelector('#brief-stale-note');
    if (stale) stale.hidden = true;
  }

  function appendLog(eventName) {
    if (state.aiLog.length >= MAX_AI_LOG_ENTRIES) return false;
    state.aiLog.push({
      id: makeLogId(),
      ts: new Date().toISOString(),
      tool: state.prompt.tool,
      phase: state.prompt.phase,
      format: state.prompt.format,
      language: i18n.currentLang,
      contractVersion: CONTRACT_VERSION,
      event: eventName,
      outcome: 'pending',
      note: '',
    });
    renderLogList();
    return true;
  }

  function renderLogList() {
    const list = container.querySelector('#brief-log-list');
    if (!list) return;
    list.replaceChildren();
    const fullNote = container.querySelector('#brief-log-full');
    if (fullNote) fullNote.hidden = state.aiLog.length < MAX_AI_LOG_ENTRIES;
    if (state.aiLog.length === 0) {
      const p = document.createElement('p');
      p.className = 's-field-help';
      p.textContent = t('brief_log_empty');
      list.appendChild(p);
      return;
    }
    const ul = document.createElement('ul');
    ul.className = 's-log-list-items';
    state.aiLog
      .slice()
      .reverse()
      .forEach((entry, index) => {
        const li = document.createElement('li');
        li.className = 's-log-item';
        const meta = document.createElement('p');
        meta.className = 's-log-meta';
        meta.textContent = [
          formatLogDate(entry.ts, i18n.currentLang),
          t(`brief_log_event_${entry.event}`),
          t(`brief_tool_${entry.tool}`),
          t(`brief_phase_${entry.phase}`),
        ]
          .filter(Boolean)
          .join(' · ');
        li.appendChild(meta);

        const outcomeWrap = document.createElement('div');
        outcomeWrap.className = 's-log-field';
        const outcomeLabel = document.createElement('label');
        outcomeLabel.className = 'form-label';
        const outcomeId = `brief-log-outcome-${index}`;
        outcomeLabel.setAttribute('for', outcomeId);
        outcomeLabel.textContent = t('brief_log_outcome_label');
        const select = document.createElement('select');
        select.id = outcomeId;
        select.className = 'control-select';
        for (const outcome of LOG_OUTCOMES) {
          const option = document.createElement('option');
          option.value = outcome;
          option.textContent = t(`brief_log_outcome_${outcome}`);
          select.appendChild(option);
        }
        select.value = LOG_OUTCOMES.includes(entry.outcome) ? entry.outcome : 'pending';
        select.addEventListener('change', () => {
          entry.outcome = LOG_OUTCOMES.includes(select.value) ? select.value : 'pending';
          saveNow({ showStatusMessage: true });
        });
        outcomeWrap.appendChild(outcomeLabel);
        outcomeWrap.appendChild(select);
        li.appendChild(outcomeWrap);

        const noteWrap = document.createElement('div');
        noteWrap.className = 's-log-field';
        const noteLabel = document.createElement('label');
        noteLabel.className = 'form-label';
        const noteId = `brief-log-note-${index}`;
        const noteErrId = `brief-log-note-err-${index}`;
        noteLabel.setAttribute('for', noteId);
        noteLabel.textContent = t('brief_log_note_label');
        const noteInput = document.createElement('input');
        noteInput.type = 'text';
        noteInput.id = noteId;
        noteInput.className = 'form-input';
        noteInput.maxLength = LIMITS.logNote;
        noteInput.placeholder = t('brief_log_note_placeholder');
        noteInput.value = entry.note || '';
        noteInput.setAttribute('aria-describedby', noteErrId);
        const noteError = document.createElement('p');
        noteError.className = 's-field-error';
        noteError.id = noteErrId;
        noteError.hidden = true;
        noteInput.addEventListener('input', () => {
          const error = validateFieldValue('aiLog.note', noteInput.value);
          if (error) {
            noteError.textContent = t(error.key, error.params || {});
            noteError.hidden = false;
            noteInput.setAttribute('aria-invalid', 'true');
            entry.note = '';
          } else {
            noteError.textContent = '';
            noteError.hidden = true;
            noteInput.removeAttribute('aria-invalid');
            entry.note = noteInput.value;
            scheduleSave();
          }
        });
        noteWrap.appendChild(noteLabel);
        noteWrap.appendChild(noteInput);
        noteWrap.appendChild(noteError);
        li.appendChild(noteWrap);

        ul.appendChild(li);
      });
    list.appendChild(ul);
  }

  function updatePreview({ announce = false, initial = false } = {}) {
    const pre = container.querySelector('#brief-prompt-preview');
    if (!pre) return;
    const errorEl = container.querySelector('#brief-preview-error');
    const staleEl = container.querySelector('#brief-stale-note');
    let prompt;
    try {
      state.prompt.language = i18n.currentLang;
      prompt = buildPrompt(state, t, {
        tool: state.prompt.tool,
        phase: state.prompt.phase,
        format: state.prompt.format,
      });
    } catch (error) {
      currentPrompt = null;
      pre.textContent = '';
      pre.hidden = true;
      if (errorEl) {
        errorEl.textContent = t(
          error && error.code === 'PII_DETECTED' ? 'brief_err_pii' : 'brief_err_generic'
        );
        errorEl.hidden = false;
      }
      if (staleEl) staleEl.hidden = true;
      setS3ActionsDisabled(true);
      return;
    }
    currentPrompt = prompt;
    pre.hidden = false;
    pre.textContent = prompt.text;
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.hidden = true;
    }
    if (!state.prompt.lastHash) {
      state.prompt.lastHash = prompt.hash;
      state.prompt.generatedAt = new Date().toISOString();
      persistState({ showStatusMessage: true });
    } else if (initial && state.prompt.generatedAt == null) {
      state.prompt.generatedAt = new Date().toISOString();
      persistState({ showStatusMessage: false });
    }
    if (staleEl) {
      staleEl.hidden = !(state.prompt.lastHash && state.prompt.lastHash !== prompt.hash);
    }
    setS3ActionsDisabled(false);
    if (announce) {
      const updated = container.querySelector('#brief-preview-updated');
      if (updated) {
        updated.textContent = '';
        if (announceTimer) clearTimeout(announceTimer);
        announceTimer = setTimeout(() => {
          announceTimer = null;
          const live = container.querySelector('#brief-preview-updated');
          if (live) live.textContent = t('brief_s3_preview_updated');
        }, 40);
      }
    }
  }

  function buildFilename() {
    return `brief-${slugifyName(state.brief.name)}-${state.prompt.phase}-${i18n.currentLang}.md`;
  }

  async function handleCopy() {
    if (!currentPrompt) return;
    try {
      await navigator.clipboard.writeText(currentPrompt.text);
      const logged = appendLog('copied');
      markPromptUsed();
      saveNow({ showStatusMessage: true });
      const suffix = logged ? '' : ` ${t('brief_log_full')}`;
      setActionStatus(`${t('brief_s3_copied')}${suffix}`);
    } catch (error) {
      console.error('[CloudWizard] Error copiando al portapapeles:', error);
      setActionStatus(t('brief_s3_copy_error'), true);
    }
  }

  function handleDownload() {
    if (!currentPrompt) return;
    const filename = buildFilename();
    try {
      const blob = new Blob([currentPrompt.text], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.rel = 'noopener';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      const logged = appendLog('downloaded');
      markPromptUsed();
      saveNow({ showStatusMessage: true });
      const suffix = logged ? '' : ` ${t('brief_log_full')}`;
      setActionStatus(`${t('brief_s3_downloaded', { filename })}${suffix}`);
    } catch (error) {
      console.error('[CloudWizard] Error descargando:', error);
      setActionStatus(t('brief_save_error'), true);
    }
  }

  function handleSaveDossier() {
    if (!currentPrompt) return;
    const logged = appendLog('saved');
    markPromptUsed();
    const savedOk = saveNow({ showStatusMessage: true });
    if (!savedOk) {
      setActionStatus(t('brief_save_error'), true);
      return;
    }
    const suffix = logged ? '' : ` ${t('brief_log_full')}`;
    setActionStatus(`${t('brief_s3_saved')}${suffix}`);
  }

  function bindScreen3() {
    const emptyCta = container.querySelector('#brief-empty-cta');
    if (emptyCta) emptyCta.addEventListener('click', () => goToStep(1));
    const toolSelect = container.querySelector('#brief-tool');
    if (toolSelect) {
      toolSelect.value = TOOLS.includes(state.prompt.tool) ? state.prompt.tool : 'claude';
      toolSelect.addEventListener('change', () => {
        state.prompt.tool = TOOLS.includes(toolSelect.value)
          ? toolSelect.value
          : state.prompt.tool;
        if (!formatTouched) {
          state.prompt.format = defaultFormatForTool(state.prompt.tool);
          const formatSelect = container.querySelector('#brief-format');
          if (formatSelect) formatSelect.value = state.prompt.format;
        }
        scheduleSave();
        updatePreview({ announce: true });
      });
    }
    const formatSelect = container.querySelector('#brief-format');
    if (formatSelect) {
      formatSelect.value = FORMATS.includes(state.prompt.format)
        ? state.prompt.format
        : defaultFormatForTool(state.prompt.tool);
      formatSelect.addEventListener('change', () => {
        state.prompt.format = FORMATS.includes(formatSelect.value)
          ? formatSelect.value
          : state.prompt.format;
        formatTouched = true;
        scheduleSave();
        updatePreview({ announce: true });
      });
    }
    container.querySelectorAll('input[name="phase"]').forEach((radio) => {
      radio.checked = radio.value === state.prompt.phase;
      radio.addEventListener('change', () => {
        if (!radio.checked) return;
        state.prompt.phase = PHASES.includes(radio.value) ? radio.value : 'explore';
        scheduleSave();
        updatePreview({ announce: true });
      });
    });
    const copyBtn = container.querySelector('#brief-copy');
    if (copyBtn) copyBtn.addEventListener('click', handleCopy);
    const downloadBtn = container.querySelector('#brief-download');
    if (downloadBtn) downloadBtn.addEventListener('click', handleDownload);
    const saveBtn = container.querySelector('#brief-save-dossier');
    if (saveBtn) saveBtn.addEventListener('click', handleSaveDossier);

    if (container.querySelector('#brief-prompt-preview')) {
      renderLogList();
      updatePreview({ initial: true });
    }
  }

  function render({ focusHeading = false } = {}) {
    if (announceTimer) {
      clearTimeout(announceTimer);
      announceTimer = null;
    }
    container.innerHTML = buildShell();
    bindCommon();
    if (state.step === 0) bindScreen0();
    else if (state.step === 1) bindScreen1();
    else if (state.step === 2) bindScreen2();
    else bindScreen3();
    if (loadWarning) {
      showStatus(t('brief_save_error'), 'error');
      loadWarning = false;
    }
    if (focusHeading) {
      const heading = container.querySelector('#brief-screen-heading');
      if (heading) heading.focus();
    }
  }

  activeCleanup = () => {
    if (announceTimer) {
      clearTimeout(announceTimer);
      announceTimer = null;
    }
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
      persistState({ showStatusMessage: false });
    }
  };

  render();
}
