import { StorageRepository } from '../core/storage.js';
import { sanitizeText, isValidSafeUrl } from '../core/sanitizer.js';

const MOCK_CANDIDATES = [
  {
    alias: 'dev-violeta-4109#b7c2',
    verifiedSkills: ['HTML5-Semantic', 'WCAG-AAA', 'JS-ES6', 'OWASP-Top10'],
    qualityScore: 95,
    changeRequestsResolved: 4,
    videoPitch: {
      unlistedYoutubeUrl: 'https://youtube.com',
      language: 'ca',
    },
  },
  {
    alias: 'dev-violeta-7721#e19a',
    verifiedSkills: ['HTML5-Semantic', 'JS-ES6', 'Docker', 'OpenAPI-3.1'],
    qualityScore: 88,
    changeRequestsResolved: 2,
    videoPitch: {
      unlistedYoutubeUrl: 'https://youtube.com',
      language: 'es',
    },
  },
  {
    alias: 'dev-violeta-1984#90f4',
    verifiedSkills: ['WCAG-AAA', 'OWASP-Top10', 'OpenAPI-3.1', 'Docker'],
    qualityScore: 92,
    changeRequestsResolved: 3,
    videoPitch: {
      unlistedYoutubeUrl: 'https://youtube.com',
      language: 'en',
    },
  },
];

function buildCurrentUserCandidate(identity) {
  const wizardState = StorageRepository.get('wizard_state', { checks: {}, qualityScore: 0 });
  const crList = StorageRepository.get('change_requests', []);

  const skills = ['HTML5-Semantic', 'JS-ES6', 'OpenAPI-3.1'];
  if (wizardState.checks?.chk_wcag_contrast && wizardState.checks?.chk_wcag_aria) {
    skills.push('WCAG-AAA');
  }
  if (wizardState.checks?.chk_owasp_xss && wizardState.checks?.chk_owasp_secrets) {
    skills.push('OWASP-Top10');
  }

  const baseScore = Number(wizardState.qualityScore) || 0;
  const crBonus = Math.min(crList.length * 10, 20);
  const totalMatchScore = Math.min(Math.round(baseScore * 0.8 + crBonus), 100);

  return {
    alias: `${identity.alias} (Tú / Active)`,
    verifiedSkills: skills,
    qualityScore: totalMatchScore,
    changeRequestsResolved: crList.length,
    videoPitch: null,
  };
}

export function renderAtsRadarModule(container, i18n, identity) {
  const userProfile = buildCurrentUserCandidate(identity);
  const allCandidates = [userProfile, ...MOCK_CANDIDATES];

  container.innerHTML = `
    <section class="panel-card" aria-labelledby="ats-student-heading">
      <div class="wizard-step-header">
        <h2 id="ats-student-heading">${sanitizeText(i18n.t('ats_student_title'))}</h2>
        <span class="step-pill">${sanitizeText(i18n.t('ats_badge'))}</span>
      </div>
      <p>${sanitizeText(i18n.t('ats_student_desc'))}</p>

      <div class="score-banner" role="region" aria-live="polite">
        <span>ATS Match Score (${sanitizeText(identity.alias)}):</span>
        <span class="score-value">${userProfile.qualityScore}%</span>
      </div>

      <p class="ats-tip-text">
        <strong>${sanitizeText(
    userProfile.qualityScore >= 90 ? i18n.t('ats_tip_complete') : i18n.t('ats_tip_missing')
  )}</strong>
      </p>
    </section>

    <section class="panel-card" aria-labelledby="ats-recruiter-heading">
      <h2 id="ats-recruiter-heading">${sanitizeText(i18n.t('ats_recruiter_title'))}</h2>

      <div class="form-grid ats-filters-grid no-print">
        <div class="form-group">
          <label for="ats-filter-skill" class="form-label">${sanitizeText(i18n.t('ats_filter_skill'))}</label>
          <select id="ats-filter-skill" class="control-select">
            <option value="ALL">${sanitizeText(i18n.t('ats_filter_all'))}</option>
            <option value="HTML5-Semantic">HTML5-Semantic</option>
            <option value="WCAG-AAA">WCAG-AAA</option>
            <option value="JS-ES6">JS-ES6</option>
            <option value="OWASP-Top10">OWASP-Top10</option>
            <option value="OpenAPI-3.1">OpenAPI-3.1</option>
            <option value="Docker">Docker</option>
          </select>
        </div>

        <div class="form-group">
          <label for="ats-filter-lang" class="form-label">${sanitizeText(i18n.t('ats_filter_lang'))}</label>
          <select id="ats-filter-lang" class="control-select">
            <option value="ALL">${sanitizeText(i18n.t('ats_filter_lang_all'))}</option>
            <option value="ca">Català (CA)</option>
            <option value="es">Castellano (ES)</option>
            <option value="en">English (EN)</option>
          </select>
        </div>

        <div class="form-group">
          <label for="ats-filter-score" class="form-label">
            ${sanitizeText(i18n.t('ats_filter_score'))} <span id="ats-score-val" class="mono-data">0%</span>
          </label>
          <input type="range" id="ats-filter-score" class="ats-range-input" min="0" max="100" step="5" value="0" />
        </div>
      </div>

      <div id="ats-results-list" aria-live="polite"></div>
    </section>
    <aside class="realworld-callout" aria-labelledby="ats-realworld-heading">
      <h2 id="ats-realworld-heading" class="realworld-callout-title">
        ${sanitizeText(i18n.t('ats_realworld_title'))}
      </h2>
      <p class="realworld-callout-text">
        ${sanitizeText(i18n.t('ats_realworld_desc'))}
      </p>
    </aside>

  `;

  const skillSelect = document.getElementById('ats-filter-skill');
  const langSelect = document.getElementById('ats-filter-lang');
  const scoreRange = document.getElementById('ats-filter-score');
  const scoreValLabel = document.getElementById('ats-score-val');
  const resultsContainer = document.getElementById('ats-results-list');

  function renderFilteredCandidates() {
    const selectedSkill = skillSelect.value;
    const selectedLang = langSelect.value;
    const minScore = Number(scoreRange.value);
    scoreValLabel.textContent = `${minScore}%`;

    const filtered = allCandidates.filter((cand) => {
      const matchesSkill =
        selectedSkill === 'ALL' || cand.verifiedSkills.includes(selectedSkill);
      const matchesLang =
        selectedLang === 'ALL' || cand.videoPitch?.language === selectedLang;
      const matchesScore = cand.qualityScore >= minScore;
      return matchesSkill && matchesLang && matchesScore;
    });

    if (filtered.length === 0) {
      resultsContainer.innerHTML = `<p>${sanitizeText(i18n.t('ats_empty_results'))}</p>`;
      return;
    }

    resultsContainer.innerHTML = filtered
      .map((cand) => {
        const hasValidVideo =
          cand.videoPitch && isValidSafeUrl(cand.videoPitch.unlistedYoutubeUrl);

        return `
        <article class="checklist-item audit-card">
          <div class="audit-card-header">
            <strong>${sanitizeText(cand.alias)}</strong>
            <span class="score-value">${cand.qualityScore}%</span>
          </div>
          <div class="ats-skills-row">
            ${cand.verifiedSkills
            .map((sk) => `<span class="step-pill">${sanitizeText(sk)}</span>`)
            .join('')}
          </div>
          <p class="audit-card-text">
            ${sanitizeText(i18n.t('ats_cr_count'))} <strong>${cand.changeRequestsResolved}</strong>
          </p>
          <p class="audit-card-text">
            ${hasValidVideo
            ? `<a href="${sanitizeText(cand.videoPitch.unlistedYoutubeUrl)}" target="_blank" rel="noopener noreferrer">${sanitizeText(
              i18n.t('ats_pitch_link')
            )} [${sanitizeText(cand.videoPitch.language.toUpperCase())}]</a>`
            : `<span class="mono-data">${sanitizeText(i18n.t('ats_no_pitch'))}</span>`
          }
          </p>
        </article>
      `;
      })
      .join('');
  }

  skillSelect.addEventListener('change', renderFilteredCandidates);
  langSelect.addEventListener('change', renderFilteredCandidates);
  scoreRange.addEventListener('input', renderFilteredCandidates);

  renderFilteredCandidates();
}
