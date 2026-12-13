import { StorageRepository } from '../core/storage.js';
import { sanitizeText } from '../core/sanitizer.js';

const CHECKLIST_ITEMS = [
  { key: 'chk_wcag_contrast', helpKey: 'help_wcag_contrast' },
  { key: 'chk_wcag_aria', helpKey: 'help_wcag_aria' },
  { key: 'chk_owasp_xss', helpKey: 'help_owasp_xss' },
  { key: 'chk_owasp_secrets', helpKey: 'help_owasp_secrets' },
  { key: 'chk_gdpr_zeropii', helpKey: 'help_gdpr_zeropii' },
];

function buildMasterPrompt(projectName, projectGoal, identityAlias, i18n) {
  const safeName = projectName.trim() || 'IFCD0210 Project';
  const safeGoal = projectGoal.trim() || 'Accessible & secure modular web app.';

  return i18n
    .t('wiz_prompt_template')
    .replace('{name}', safeName)
    .replace('{goal}', safeGoal)
    .replace('{alias}', identityAlias);
}

export function renderCloudWizard(container, i18n, identity) {
  const savedState = StorageRepository.get('wizard_state', {
    projectName: '',
    projectGoal: '',
    checks: {},
  });

  const calculateScore = () => {
    const total = CHECKLIST_ITEMS.length;
    const checkedCount = CHECKLIST_ITEMS.filter((item) => Boolean(savedState.checks[item.key])).length;
    return Math.round((checkedCount / total) * 100);
  };

  const currentScore = calculateScore();
  const initialPrompt = buildMasterPrompt(
    savedState.projectName,
    savedState.projectGoal,
    identity.alias,
    i18n
  );

  container.innerHTML = `
    <!-- BLOQUE EDUCATIVO: ¿Para qué sirve esto en la vida real? -->
    <aside class="realworld-callout" aria-labelledby="wiz-realworld-heading">
      <h2 id="wiz-realworld-heading" class="realworld-callout-title">
        ${sanitizeText(i18n.t('wiz_realworld_title'))}
      </h2>
      <p class="realworld-callout-text">
        ${sanitizeText(i18n.t('wiz_realworld_desc'))}
      </p>
    </aside>

    <!-- PASO 0: Generador de Prompt IA Controlado -->
    <section class="panel-card" aria-labelledby="wiz-step0-heading">
      <div class="wizard-step-header">
        <h2 id="wiz-step0-heading">${sanitizeText(i18n.t('wiz_step0_title'))}</h2>
        <span class="step-pill">${sanitizeText(i18n.t('wiz_step0_badge'))}</span>
      </div>

      <form id="wizard-prompt-form" class="form-grid">
        <div class="form-group">
          <label for="wiz-proj-name" class="form-label">${sanitizeText(i18n.t('wiz_proj_name'))}</label>
          <input
            type="text"
            id="wiz-proj-name"
            class="form-input"
            placeholder="${sanitizeText(i18n.t('wiz_proj_placeholder'))}"
            value="${sanitizeText(savedState.projectName)}"
          />
        </div>

        <div class="form-group">
          <label for="wiz-proj-goal" class="form-label">${sanitizeText(i18n.t('wiz_proj_goal'))}</label>
          <textarea
            id="wiz-proj-goal"
            class="form-textarea"
            placeholder="${sanitizeText(i18n.t('wiz_goal_placeholder'))}"
          >${sanitizeText(savedState.projectGoal)}</textarea>
        </div>

        <div class="topbar-controls no-print">
          <button type="submit" class="btn btn-primary">${sanitizeText(i18n.t('wiz_btn_generate'))}</button>
          <button type="button" id="wiz-copy-btn" class="btn">${sanitizeText(i18n.t('wiz_btn_copy'))}</button>
          <span id="wiz-copy-status" role="status" aria-live="polite" class="mono-data" hidden></span>
        </div>
      </form>

      <pre id="wiz-prompt-output" class="prompt-output-box" tabindex="0">${sanitizeText(initialPrompt)}</pre>
    </section>

    <!-- PASO 1: Checklist Interactivo OWASP + WCAG AAA con Ayuda Paso a Paso -->
    <section class="panel-card" aria-labelledby="wiz-step1-heading">
      <div class="wizard-step-header">
        <h2 id="wiz-step1-heading">${sanitizeText(i18n.t('wiz_step1_title'))}</h2>
        <span class="step-pill">${sanitizeText(i18n.t('wiz_step1_badge'))}</span>
      </div>

      <ul class="checklist-group">
        ${CHECKLIST_ITEMS.map(
    (item) => `
          <li class="checklist-item checklist-item-stacked">
            <div class="checklist-row-main">
              <input
                type="checkbox"
                id="chk-${item.key}"
                class="checklist-checkbox"
                data-check-key="${item.key}"
                ${savedState.checks[item.key] ? 'checked' : ''}
              />
              <label for="chk-${item.key}">${sanitizeText(i18n.t(item.key))}</label>
            </div>
            <details class="help-details no-print">
              <summary class="help-summary">${sanitizeText(i18n.t('wiz_help_toggle'))}</summary>
              <p class="help-content">${sanitizeText(i18n.t(item.helpKey))}</p>
            </details>
          </li>
        `
  ).join('')}
      </ul>

      <div class="score-banner" role="region" aria-live="polite">
        <span>${sanitizeText(i18n.t('wiz_score_label'))}</span>
        <span id="wiz-live-score" class="score-value">${currentScore}%</span>
      </div>
    </section>
  `;

  const form = document.getElementById('wizard-prompt-form');
  const nameInput = document.getElementById('wiz-proj-name');
  const goalInput = document.getElementById('wiz-proj-goal');
  const outputBox = document.getElementById('wiz-prompt-output');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    savedState.projectName = nameInput.value;
    savedState.projectGoal = goalInput.value;
    StorageRepository.set('wizard_state', savedState);

    outputBox.textContent = buildMasterPrompt(
      savedState.projectName,
      savedState.projectGoal,
      identity.alias,
      i18n
    );
  });

  const copyBtn = document.getElementById('wiz-copy-btn');
  const copyStatus = document.getElementById('wiz-copy-status');
  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(outputBox.textContent);
      copyStatus.textContent = i18n.t('wiz_copied_msg');
      copyStatus.hidden = false;
      setTimeout(() => {
        copyStatus.hidden = true;
      }, 2500);
    } catch (err) {
      console.error('Error copiando al portapapeles:', err);
    }
  });

  const checkboxes = container.querySelectorAll('.checklist-checkbox');
  const scoreDisplay = document.getElementById('wiz-live-score');

  checkboxes.forEach((cb) => {
    cb.addEventListener('change', (e) => {
      const key = e.target.dataset.checkKey;
      savedState.checks[key] = e.target.checked;
      savedState.qualityScore = calculateScore();
      StorageRepository.set('wizard_state', savedState);
      scoreDisplay.textContent = `${savedState.qualityScore}%`;
    });
  });
}
