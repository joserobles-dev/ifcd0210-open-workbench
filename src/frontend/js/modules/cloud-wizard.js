import { StorageRepository } from '../core/storage.js';
import { sanitizeText } from '../core/sanitizer.js';

const CHECKLIST_KEYS = [
  'chk_wcag_contrast',
  'chk_wcag_aria',
  'chk_owasp_xss',
  'chk_owasp_secrets',
  'chk_gdpr_zeropii',
];

function buildMasterPrompt(projectName, projectGoal, identityAlias) {
  const safeName = projectName.trim() || 'Proyecto IFCD0210';
  const safeGoal = projectGoal.trim() || 'Aplicación web modular accesible y segura.';

  return `Actúa como Arquitecto de Software Senior. Vamos a desarrollar "${safeName}".
Objetivo funcional: ${safeGoal}
Autor (Identidad Zero-PII): ${identityAlias}

REGLAS OBLIGATORIAS DE INGENIERÍA (Guardrails):
1. Arquitectura: Aplica principios SOLID, DRY y separación estricta de capas (Contrato OpenAPI 3.1).
2. Accesibilidad: Cumplimiento estricto WCAG 2.2 Nivel AAA (contraste >= 7:1, foco visible, HTML5 semántico, ARIA).
3. Seguridad: Protección OWASP Top 10 (sanitización anti-XSS, CSP estricta, cero secretos hardcodeados).
4. Privacidad: Cumplimiento RGPD/LOPDGDD bajo principio Zero-PII (cero datos personales reales).
5. Entregable: Genera primero los casos de uso, el diagrama de flujo y el código modular comentado.`;
}

export function renderCloudWizard(container, i18n, identity) {
  const savedState = StorageRepository.get('wizard_state', {
    projectName: '',
    projectGoal: '',
    checks: {},
  });

  const calculateScore = () => {
    const total = CHECKLIST_KEYS.length;
    const checkedCount = CHECKLIST_KEYS.filter((k) => Boolean(savedState.checks[k])).length;
    return Math.round((checkedCount / total) * 100);
  };

  const currentScore = calculateScore();
  const initialPrompt = buildMasterPrompt(
    savedState.projectName,
    savedState.projectGoal,
    identity.alias
  );

  container.innerHTML = `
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

    <!-- PASO 1: Checklist Interactivo OWASP + WCAG AAA -->
    <section class="panel-card" aria-labelledby="wiz-step1-heading">
      <div class="wizard-step-header">
        <h2 id="wiz-step1-heading">${sanitizeText(i18n.t('wiz_step1_title'))}</h2>
        <span class="step-pill">${sanitizeText(i18n.t('wiz_step1_badge'))}</span>
      </div>

      <ul class="checklist-group">
        ${CHECKLIST_KEYS.map(
    (key) => `
          <li class="checklist-item">
            <input
              type="checkbox"
              id="chk-${key}"
              class="checklist-checkbox"
              data-check-key="${key}"
              ${savedState.checks[key] ? 'checked' : ''}
            />
            <label for="chk-${key}">${sanitizeText(i18n.t(key))}</label>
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

  // Eventos del formulario de Prompt
  const form = document.getElementById('wizard-prompt-form');
  const nameInput = document.getElementById('wiz-proj-name');
  const goalInput = document.getElementById('wiz-proj-goal');
  const outputBox = document.getElementById('wiz-prompt-output');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    savedState.projectName = nameInput.value;
    savedState.projectGoal = goalInput.value;
    StorageRepository.set('wizard_state', savedState);

    const promptText = buildMasterPrompt(
      savedState.projectName,
      savedState.projectGoal,
      identity.alias
    );
    outputBox.textContent = promptText;
  });

  // Botón copiar al portapapeles accesible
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

  // Eventos del Checklist en vivo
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
