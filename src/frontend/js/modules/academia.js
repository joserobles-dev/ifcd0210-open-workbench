/**
 * Vista Academia (capa de estudio, ADR-004).
 *
 * - Mapa de campaña por regiones (módulos) y zonas (UF/módulos).
 * - Misión: explicación oficial en lenguaje claro, puente moderno, código
 *   comparado, puntos clave y test autocorregible.
 * - Modo Ficha oficial sobrio e imprimible.
 * - Progreso local Zero-PII en `academia_progress_v1` vía StorageRepository.
 *
 * Sin estilos inline (CSP estricta) y sin ejecutar código del usuario.
 */

import { StorageRepository } from '../core/storage.js';
import { sanitizeText, isValidSafeUrl } from '../core/sanitizer.js';
import {
  ACADEMIA_STORAGE_KEY,
  createInitialProgress,
  normalizeProgress,
  recordLessonRead,
  recordQuizResult,
  scoreQuiz,
  computeUfProgress,
  computeCampaignProgress,
  PASS_THRESHOLD,
} from '../core/academia-progress.js';
import { applyDocumentTheme, getThemePreference } from '../core/theme.js';

const esc = sanitizeText;

let progress = null;
let route = { view: 'map', uf: null, lessonId: null, quizAnswers: null, quizResult: null };
let contentPromise = null;
let renderToken = 0;

function localized(value, lang) {
  if (typeof value === 'string') return value;
  if (!value || typeof value !== 'object') return '';
  const candidate = value[lang] ?? value.ca ?? value.es ?? value.en;
  return typeof candidate === 'string' ? candidate : '';
}

function ensureProgress() {
  if (!progress) {
    progress = normalizeProgress(StorageRepository.get(ACADEMIA_STORAGE_KEY, createInitialProgress()));
  }
  return progress;
}

function saveProgress() {
  StorageRepository.set(ACADEMIA_STORAGE_KEY, progress);
}

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status} en ${url}`);
  return response.json();
}

function loadContent() {
  if (!contentPromise) {
    contentPromise = (async () => {
      const syllabus = await fetchJson('./data/academia/syllabus.json');
      const zones = [];
      for (const region of syllabus.regiones || []) {
        for (const zone of region.zonas || []) {
          if (zone.estado === 'disponible' && zone.archivo) zones.push(zone);
        }
      }
      const pairs = await Promise.all(
        zones.map(async (zone) => [
          zone.codigo,
          await fetchJson(`./data/academia/${encodeURIComponent(zone.archivo)}`),
        ])
      );
      return { syllabus, ufs: Object.fromEntries(pairs) };
    })().catch((error) => {
      contentPromise = null;
      throw error;
    });
  }
  return contentPromise;
}

function resolveLesson(content, ufCode, lessonId) {
  const ufData = content.ufs[ufCode];
  if (!ufData || !Array.isArray(ufData.lecciones)) return null;
  const lesson = ufData.lecciones.find((item) => item.id === lessonId);
  if (!lesson) return null;

  let zone = null;
  let region = null;
  for (const candidateRegion of content.syllabus.regiones || []) {
    for (const candidateZone of candidateRegion.zonas || []) {
      if (candidateZone.codigo === ufCode) {
        zone = candidateZone;
        region = candidateRegion;
      }
    }
  }
  if (!zone || !region) return null;
  return { zone, region, ufData, lesson };
}

function bindAction(container, action, handler) {
  container.querySelectorAll(`[data-ac-action="${action}"]`).forEach((element) => {
    element.addEventListener('click', handler);
  });
}

function focusHeading(container) {
  const heading = container.querySelector('#ac-title');
  if (heading) heading.focus();
}

function openLesson(container, i18n, content, ufCode, lessonId, focus = true) {
  const found = resolveLesson(content, ufCode, lessonId);
  if (!found) return;
  route = { view: 'lesson', uf: ufCode, lessonId, quizAnswers: null, quizResult: null };
  ensureProgress();
  progress = recordLessonRead(progress, lessonId);
  saveProgress();
  renderRoute(container, i18n, content, { focus });
}

function syncAcademiaTheme() {
  applyDocumentTheme(document, getThemePreference(), route.view === 'official' ? 'official' : 'app');
}

function renderRoute(container, i18n, content, options = {}) {
  syncAcademiaTheme();
  if (route.view === 'lesson') {
    const found = resolveLesson(content, route.uf, route.lessonId);
    if (found) {
      renderLesson(container, i18n, content, found);
      if (options.focus) focusHeading(container);
      return;
    }
    route = { view: 'map', uf: null, lessonId: null, quizAnswers: null, quizResult: null };
  }

  if (route.view === 'quiz') {
    const found = resolveLesson(content, route.uf, route.lessonId);
    if (found) {
      renderQuiz(container, i18n, content, found);
      if (options.focus) focusHeading(container);
      return;
    }
    route = { view: 'map', uf: null, lessonId: null, quizAnswers: null, quizResult: null };
  }

  if (route.view === 'official') {
    renderOfficial(container, i18n, content);
    if (options.focus) focusHeading(container);
    return;
  }

  renderMap(container, i18n, content);
  if (options.focus) focusHeading(container);
}

function renderMap(container, i18n, content) {
  const { syllabus, ufs } = content;
  const lang = i18n.currentLang;
  const cert = syllabus.certificado || {};
  const summary = computeCampaignProgress(progress, syllabus, ufs);

  const regionsHtml = (syllabus.regiones || [])
    .map((region) => {
      const regionId = esc(region.id);
      const zonesHtml = (region.zonas || [])
        .map((zone) => {
          const code = esc(zone.codigo);
          const zoneName = esc(localized(zone.nombre, lang));
          const badgeName = esc(localized(zone.insignia, lang));
          const ufData = zone.estado === 'disponible' ? ufs[zone.codigo] : null;

          if (!ufData) {
            return `
              <li class="ac-zone ac-zone-soon">
                <div class="ac-zone-head">
                  <span class="ac-code mono-data">${code}</span>
                  <span class="ac-tag">${esc(i18n.t('academia_region_coming'))}</span>
                </div>
                <h5 class="ac-zone-title">${zoneName}</h5>
                <p class="ac-badge-line">${esc(i18n.t('academia_zone_badge'))}: ${badgeName}</p>
              </li>`;
          }

          const ufProgress = computeUfProgress(progress, ufData);
          const missionsHtml = (ufData.lecciones || [])
            .map((lesson, index) => {
              const state = ufProgress.lessons[index] || { passed: false, read: false };
              const statusLabel = state.passed
                ? i18n.t('academia_mission_passed')
                : state.read
                  ? i18n.t('academia_mission_read')
                  : i18n.t('academia_mission_unread');
              const statusIcon = state.passed ? '✓' : state.read ? '◐' : '○';
              const actionLabel = state.passed
                ? i18n.t('academia_mission_review')
                : i18n.t('academia_mission_open');
              return `
                <li class="ac-mission">
                  <div class="ac-mission-text">
                    <span class="ac-mission-title">${esc(localized(lesson.titulo, lang))}</span>
                    <span class="ac-mission-status">${statusIcon} ${esc(statusLabel)}</span>
                  </div>
                  <button type="button" class="btn btn-sm" data-ac-action="open-lesson" data-uf="${code}" data-lesson="${esc(lesson.id)}">
                    ${esc(actionLabel)}
                  </button>
                </li>`;
            })
            .join('');

          const badgeLine = ufProgress.completed
            ? `${esc(i18n.t('academia_badge_unlocked'))}: ${badgeName}`
            : `${esc(i18n.t('academia_zone_badge'))}: ${badgeName}`;

          return `
            <li class="ac-zone${ufProgress.completed ? ' ac-zone-done' : ''}">
              <div class="ac-zone-head">
                <span class="ac-code mono-data">${code}</span>
                <span class="ac-tag${ufProgress.completed ? ' ac-tag-ok' : ''}">
                  ${ufProgress.completed ? '★ ' : ''}${esc(
                    ufProgress.completed ? i18n.t('academia_mission_passed') : i18n.t('academia_region_available')
                  )}
                </span>
              </div>
              <h5 class="ac-zone-title">${zoneName}</h5>
              <p class="ac-badge-line">${badgeLine}</p>
              <progress class="ac-progress" max="${ufProgress.total}" value="${ufProgress.passedCount}"
                aria-label="${esc(zoneName)} — ${esc(i18n.t('academia_progress_aria'))}"></progress>
              <p class="ac-mission-meta">${esc(i18n.t('academia_progress_missions'))}: ${ufProgress.passedCount}/${ufProgress.total}</p>
              <ol class="ac-mission-list">${missionsHtml}</ol>
            </li>`;
        })
        .join('');

      return `
        <article class="ac-region" aria-labelledby="ac-region-${regionId}">
          <p class="ac-code mono-data">${esc(region.codigo)}</p>
          <h4 id="ac-region-${regionId}" class="ac-region-title">${esc(localized(region.region, lang))}</h4>
          <p class="ac-region-name">${esc(localized(region.nombre, lang))}</p>
          <ul class="ac-zone-list">${zonesHtml}</ul>
        </article>`;
    })
    .join('');

  container.innerHTML = `
    <section class="panel-card ac-shell" aria-labelledby="ac-title">
      <div class="ac-head">
        <div class="ac-head-text">
          <p class="ac-eyebrow mono-data">${esc(cert.codigo || 'IFCD0210')} · ${esc(
            cert.referenciaBoe || 'BOE-A-2011-19503'
          )}</p>
          <h2 id="ac-title" class="s-screen-title" tabindex="-1">${esc(i18n.t('academia_title'))}</h2>
          <p class="s-screen-intro">${esc(i18n.t('academia_subtitle'))}</p>
        </div>
        <div class="s-action-group no-print ac-head-actions">
          <button type="button" class="btn" data-ac-action="official">${esc(i18n.t('academia_mode_official'))}</button>
          <button type="button" class="btn" data-ac-action="reset">${esc(i18n.t('academia_reset'))}</button>
        </div>
      </div>

      <div class="ac-progress-box">
        <h3 class="ac-progress-title">${esc(i18n.t('academia_progress_heading'))}</h3>
        <p class="ac-progress-row">
          <span>${esc(i18n.t('academia_progress_missions'))}:</span>
          <strong class="mono-data">${summary.passed}/${summary.total}</strong>
        </p>
        <progress class="ac-progress" max="${Math.max(1, summary.total)}" value="${summary.passed}"
          aria-label="${esc(i18n.t('academia_progress_aria'))}"></progress>
        <p class="ac-progress-row">
          <span>${esc(i18n.t('academia_progress_badges'))}:</span>
          <strong class="mono-data">${summary.badges}/${summary.availableZones}</strong>
        </p>
        <p class="s-field-help">${esc(i18n.t('academia_progress_help'))}</p>
      </div>
    </section>

    <section class="panel-card ac-map" aria-labelledby="ac-map-title">
      <h3 id="ac-map-title" class="s-subheading ac-map-title">${esc(i18n.t('academia_map_heading'))}</h3>
      <div class="ac-regions-grid">${regionsHtml}</div>
    </section>`;

  bindAction(container, 'official', () => {
    route = { view: 'official', uf: null, lessonId: null, quizAnswers: null, quizResult: null };
    renderRoute(container, i18n, content, { focus: true });
  });

  bindAction(container, 'reset', () => {
    if (!window.confirm(i18n.t('academia_reset_confirm'))) return;
    progress = createInitialProgress();
    saveProgress();
    route = { view: 'map', uf: null, lessonId: null, quizAnswers: null, quizResult: null };
    renderRoute(container, i18n, content, { focus: true });
  });

  bindAction(container, 'open-lesson', (event) => {
    const button = event.currentTarget;
    openLesson(container, i18n, content, button.dataset.uf, button.dataset.lesson);
  });
}

function renderLesson(container, i18n, content, found) {
  const { zone, region, ufData, lesson } = found;
  const lang = i18n.currentLang;
  const ufProgress = computeUfProgress(progress, ufData);
  const state = ufProgress.lessons.find((item) => item.id === lesson.id) || {
    read: false,
    passed: false,
    bestPercent: 0,
  };

  const statusLabel = state.passed
    ? i18n.t('academia_mission_passed')
    : state.read
      ? i18n.t('academia_mission_read')
      : i18n.t('academia_mission_unread');
  const statusIcon = state.passed ? '✓' : state.read ? '◐' : '○';

  const comparisons = (lesson.comparativa || [])
    .map(
      (item) => `
        <div class="ac-compare">
          <p class="ac-compare-label">${esc(localized(item.etiqueta, lang))}</p>
          <div class="ac-code-grid">
            <div class="ac-code-col">
              <h4 class="ac-code-heading">${esc(i18n.t('academia_lesson_before'))}</h4>
              <pre class="prompt-output-box ac-code-block"><code>${esc(item.antiguo)}</code></pre>
            </div>
            <div class="ac-code-col">
              <h4 class="ac-code-heading">${esc(i18n.t('academia_lesson_after'))}</h4>
              <pre class="prompt-output-box ac-code-block"><code>${esc(item.actual)}</code></pre>
            </div>
          </div>
        </div>`
    )
    .join('');

  const keyPoints = (lesson.puntosClave || [])
    .map((point) => `<li>${esc(localized(point, lang))}</li>`)
    .join('');

  container.innerHTML = `
    <section class="panel-card ac-shell" aria-labelledby="ac-title">
      <div class="s-action-bar no-print ac-top-actions">
        <button type="button" class="btn" data-ac-action="map">← ${esc(i18n.t('academia_back_map'))}</button>
      </div>

      <p class="ac-eyebrow mono-data">${esc(region.codigo)} · ${esc(zone.codigo)} · ${esc(lesson.refOficial || '')}</p>
      <h2 id="ac-title" class="s-screen-title" tabindex="-1">${esc(localized(lesson.titulo, lang))}</h2>
      <p class="ac-status-line"><span aria-hidden="true">${statusIcon}</span> ${esc(statusLabel)}</p>

      <div class="realworld-callout ac-official-box">
        <h3 class="realworld-callout-title">${esc(i18n.t('academia_lesson_official'))}</h3>
        <p class="realworld-callout-text">${esc(localized(lesson.oficial, lang))}</p>
      </div>

      <h3 class="s-subheading">${esc(i18n.t('academia_lesson_plain'))}</h3>
      <p>${esc(localized(lesson.explicacion, lang))}</p>

      <h3 class="s-subheading">${esc(i18n.t('academia_lesson_modern'))}</h3>
      <p>${esc(localized(lesson.moderno, lang))}</p>

      <h3 class="s-subheading">${esc(i18n.t('academia_lesson_compare'))}</h3>
      ${comparisons}

      <h3 class="s-subheading">${esc(i18n.t('academia_lesson_keys'))}</h3>
      <ul class="ac-key-list">${keyPoints}</ul>

      <div class="s-action-bar no-print">
        <div class="s-action-group">
          <button type="button" class="btn btn-primary" data-ac-action="start-quiz">${esc(
            i18n.t('academia_lesson_test')
          )}</button>
        </div>
        <button type="button" class="btn" data-ac-action="map">${esc(i18n.t('academia_back_map'))}</button>
      </div>
    </section>`;

  bindAction(container, 'map', () => {
    route = { view: 'map', uf: null, lessonId: null, quizAnswers: null, quizResult: null };
    renderRoute(container, i18n, content, { focus: true });
  });

  bindAction(container, 'start-quiz', () => {
    route = { view: 'quiz', uf: zone.codigo, lessonId: lesson.id, quizAnswers: null, quizResult: null };
    renderRoute(container, i18n, content, { focus: true });
  });
}

function renderQuiz(container, i18n, content, found) {
  if (route.quizResult) {
    renderQuizResult(container, i18n, content, found);
    return;
  }

  const { zone, lesson } = found;
  const lang = i18n.currentLang;
  const questions = Array.isArray(lesson.preguntas) ? lesson.preguntas : [];
  const answers = Array.isArray(route.quizAnswers) ? route.quizAnswers : [];

  const questionsHtml = questions
    .map((question, qIndex) => {
      const optionsHtml = (question.opciones || [])
        .map((option, oIndex) => {
          const inputId = `ac-q-${qIndex}-${oIndex}`;
          const checked = answers[qIndex] === oIndex ? ' checked' : '';
          return `
            <label class="s-option-card ac-radio-card" for="${inputId}">
              <input type="radio" id="${inputId}" name="ac-q-${qIndex}" value="${oIndex}"${checked} />
              <span class="s-option-text"><span>${esc(localized(option, lang))}</span></span>
            </label>`;
        })
        .join('');
      return `
        <fieldset class="ac-question">
          <legend class="ac-question-title">${qIndex + 1}. ${esc(localized(question.enunciado, lang))}</legend>
          <div class="ac-option-list">${optionsHtml}</div>
        </fieldset>`;
    })
    .join('');

  container.innerHTML = `
    <section class="panel-card ac-shell" aria-labelledby="ac-title">
      <div class="s-action-bar no-print ac-top-actions">
        <button type="button" class="btn" data-ac-action="open-lesson" data-uf="${esc(zone.codigo)}" data-lesson="${esc(
          lesson.id
        )}">← ${esc(i18n.t('academia_quiz_review_lesson'))}</button>
      </div>
      <p class="ac-eyebrow mono-data">${esc(zone.codigo)} · ${esc(lesson.id)}</p>
      <h2 id="ac-title" class="s-screen-title" tabindex="-1">${esc(i18n.t('academia_quiz_heading'))}: ${esc(
        localized(lesson.titulo, lang)
      )}</h2>
      <p class="s-screen-intro">${esc(i18n.t('academia_quiz_intro'))}</p>

      <form id="ac-quiz-form" class="ac-quiz-form" novalidate>
        ${questionsHtml}
        <p class="s-field-error" id="ac-quiz-error" role="alert" tabindex="-1" hidden>${esc(
          i18n.t('academia_quiz_incomplete')
        )}</p>
        <div class="s-action-bar no-print">
          <div class="s-action-group">
            <button type="submit" class="btn btn-primary">${esc(i18n.t('academia_quiz_submit'))}</button>
          </div>
          <button type="button" class="btn" data-ac-action="map">${esc(i18n.t('academia_back_map'))}</button>
        </div>
      </form>
    </section>`;

  bindAction(container, 'map', () => {
    route = { view: 'map', uf: null, lessonId: null, quizAnswers: null, quizResult: null };
    renderRoute(container, i18n, content, { focus: true });
  });

  bindAction(container, 'open-lesson', (event) => {
    const button = event.currentTarget;
    openLesson(container, i18n, content, button.dataset.uf, button.dataset.lesson);
  });

  const form = container.querySelector('#ac-quiz-form');
  if (!form) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const selected = questions.map((_, qIndex) => {
      const input = form.querySelector(`input[name="ac-q-${qIndex}"]:checked`);
      return input ? Number(input.value) : -1;
    });
    const errorBox = form.querySelector('#ac-quiz-error');
    if (selected.some((value) => !Number.isInteger(value) || value < 0)) {
      if (errorBox) {
        errorBox.hidden = false;
        errorBox.focus();
      }
      return;
    }
    if (errorBox) errorBox.hidden = true;

    const before = computeUfProgress(progress, found.ufData);
    const score = scoreQuiz(questions, selected, PASS_THRESHOLD);
    const recorded = recordQuizResult(progress, lesson.id, score.correctCount, score.total, PASS_THRESHOLD);
    progress = recorded.progress;
    saveProgress();
    const after = computeUfProgress(progress, found.ufData);

    route.quizAnswers = selected;
    route.quizResult = {
      score,
      recorded,
      badgeEarned: after.completed && !before.completed,
    };
    renderRoute(container, i18n, content, { focus: true });
  });
}

function renderQuizResult(container, i18n, content, found) {
  const { zone, lesson } = found;
  const lang = i18n.currentLang;
  const { score, badgeEarned } = route.quizResult;
  const questions = Array.isArray(lesson.preguntas) ? lesson.preguntas : [];

  const resultsHtml = questions
    .map((question, index) => {
      const result = score.results[index] || {
        isCorrect: false,
        selectedIndex: -1,
        correctIndex: -1,
      };
      const selectedText =
        result.selectedIndex >= 0 ? localized(question.opciones[result.selectedIndex], lang) : '';
      const correctText =
        result.correctIndex >= 0 ? localized(question.opciones[result.correctIndex], lang) : '';
      const statusText = result.isCorrect
        ? i18n.t('academia_quiz_correct')
        : i18n.t('academia_quiz_incorrect');
      const yourAnswerHtml = result.isCorrect
        ? ''
        : `<p><strong>${esc(i18n.t('academia_quiz_your_answer'))}:</strong> ${esc(selectedText || '—')}</p>`;

      return `
        <li class="ac-result-item ${result.isCorrect ? 'ac-result-ok' : 'ac-result-err'}">
          <p class="ac-result-status"><span aria-hidden="true">${result.isCorrect ? '✓' : '✗'}</span> ${esc(
            statusText
          )}</p>
          <p class="ac-result-question">${index + 1}. ${esc(localized(question.enunciado, lang))}</p>
          ${yourAnswerHtml}
          <p><strong>${esc(i18n.t('academia_quiz_correct_answer'))}:</strong> ${esc(correctText)}</p>
          <p><strong>${esc(i18n.t('academia_quiz_explanation'))}:</strong> ${esc(
            localized(question.explicacion, lang)
          )}</p>
        </li>`;
    })
    .join('');

  const badgeHtml = badgeEarned
    ? `<p class="ac-badge-banner">★ ${esc(i18n.t('academia_badge_earned'))}: ${esc(
        localized(zone.insignia, lang)
      )}</p>`
    : '';

  container.innerHTML = `
    <section class="panel-card ac-shell" aria-labelledby="ac-title">
      <div class="s-action-bar no-print ac-top-actions">
        <button type="button" class="btn" data-ac-action="map">← ${esc(i18n.t('academia_back_map'))}</button>
      </div>
      <p class="ac-eyebrow mono-data">${esc(zone.codigo)} · ${esc(lesson.id)}</p>
      <h2 id="ac-title" class="s-screen-title" tabindex="-1">${esc(i18n.t('academia_quiz_result'))}: ${esc(
        localized(lesson.titulo, lang)
      )}</h2>

      <div class="s-status-bar" data-status="${score.passed ? 'ok' : 'error'}" role="status">
        <p class="ac-result-summary"><strong>${esc(
          score.passed ? i18n.t('academia_quiz_passed') : i18n.t('academia_quiz_failed')
        )}</strong></p>
        <p class="ac-result-score">${esc(i18n.t('academia_quiz_score_label'))}: <span class="mono-data">${
          score.correctCount
        }/${score.total} (${score.percent}%)</span></p>
      </div>

      ${badgeHtml}

      <ol class="ac-result-list">${resultsHtml}</ol>

      <div class="s-action-bar no-print">
        <div class="s-action-group">
          <button type="button" class="btn btn-primary" data-ac-action="retry-quiz">${esc(
            i18n.t('academia_quiz_retry')
          )}</button>
          <button type="button" class="btn" data-ac-action="open-lesson" data-uf="${esc(zone.codigo)}" data-lesson="${esc(
            lesson.id
          )}">${esc(i18n.t('academia_quiz_review_lesson'))}</button>
        </div>
        <button type="button" class="btn" data-ac-action="map">${esc(i18n.t('academia_back_map'))}</button>
      </div>
    </section>`;

  bindAction(container, 'map', () => {
    route = { view: 'map', uf: null, lessonId: null, quizAnswers: null, quizResult: null };
    renderRoute(container, i18n, content, { focus: true });
  });

  bindAction(container, 'retry-quiz', () => {
    route = { view: 'quiz', uf: zone.codigo, lessonId: lesson.id, quizAnswers: null, quizResult: null };
    renderRoute(container, i18n, content, { focus: true });
  });

  bindAction(container, 'open-lesson', (event) => {
    const button = event.currentTarget;
    openLesson(container, i18n, content, button.dataset.uf, button.dataset.lesson);
  });
}

function renderOfficial(container, i18n, content) {
  const { syllabus } = content;
  const lang = i18n.currentLang;
  const cert = syllabus.certificado || {};
  const boeUrl = isValidSafeUrl(cert.urlBoe) ? cert.urlBoe : '';

  const regionsHtml = (syllabus.regiones || [])
    .map((region) => {
      const zonesHtml = (region.zonas || [])
        .map(
          (zone) => `
            <li class="ac-official-zone">
              <span class="ac-code mono-data">${esc(zone.codigo)}</span>
              <span class="ac-official-zone-name">${esc(localized(zone.nombre, lang))}</span>
              <span class="ac-tag">${esc(
                zone.estado === 'disponible' ? i18n.t('academia_region_available') : i18n.t('academia_region_coming')
              )}</span>
            </li>`
        )
        .join('');
      return `
        <section class="ac-official-region" aria-labelledby="ac-off-${esc(region.id)}">
          <p class="ac-eyebrow mono-data">${esc(region.codigo)}</p>
          <h3 id="ac-off-${esc(region.id)}" class="ac-official-region-title">${esc(
            localized(region.nombre, lang)
          )}</h3>
          <p class="ac-region-name">${esc(localized(region.region, lang))}</p>
          <ul class="ac-official-zone-list">${zonesHtml}</ul>
        </section>`;
    })
    .join('');

  const boeLinkHtml = boeUrl
    ? `<p class="no-print"><a class="ac-link" href="${esc(boeUrl)}" target="_blank" rel="noopener noreferrer">${esc(
        i18n.t('academia_official_boe')
      )}</a></p>`
    : '';

  container.innerHTML = `
    <section class="panel-card ac-shell ac-official" aria-labelledby="ac-title">
      <div class="s-action-bar no-print ac-top-actions">
        <button type="button" class="btn" data-ac-action="map">← ${esc(i18n.t('academia_mode_campaign'))}</button>
      </div>
      <p class="ac-eyebrow mono-data">${esc(cert.codigo || 'IFCD0210')} · ${esc(
        cert.referenciaBoe || 'BOE-A-2011-19503'
      )}</p>
      <h2 id="ac-title" class="s-screen-title" tabindex="-1">${esc(i18n.t('academia_official_title'))}</h2>
      <p class="s-screen-intro">${esc(i18n.t('academia_official_intro'))}</p>
      <p class="realworld-callout ac-official-note">${esc(i18n.t('academia_official_note'))}</p>
      <p class="ac-official-cert"><strong>${esc(localized(cert.nombre, lang))}</strong></p>
      ${boeLinkHtml}
      <h3 class="s-subheading">${esc(i18n.t('academia_official_zones'))}</h3>
      <div class="ac-official-regions">${regionsHtml}</div>
    </section>`;

  bindAction(container, 'map', () => {
    route = { view: 'map', uf: null, lessonId: null, quizAnswers: null, quizResult: null };
    renderRoute(container, i18n, content, { focus: true });
  });
}

export function renderAcademiaModule(container, i18n) {
  renderToken += 1;
  const token = renderToken;
  container.dataset.view = 'academia';
  syncAcademiaTheme();
  ensureProgress();

  container.innerHTML = `
    <section class="panel-card ac-shell" aria-labelledby="ac-title">
      <p class="ac-eyebrow mono-data">IFCD0210</p>
      <h2 id="ac-title" class="s-screen-title">${esc(i18n.t('academia_title'))}</h2>
      <p class="s-status-line" role="status">${esc(i18n.t('academia_loading'))}</p>
    </section>`;

  loadContent()
    .then((content) => {
      if (token !== renderToken || container.dataset.view !== 'academia') return;
      renderRoute(container, i18n, content, { focus: false });
    })
    .catch((error) => {
      console.error('[Academia] Error cargando contenido:', error);
      if (token !== renderToken || container.dataset.view !== 'academia') return;
      container.innerHTML = `
        <section class="panel-card ac-shell" aria-labelledby="ac-title">
          <p class="ac-eyebrow mono-data">IFCD0210</p>
          <h2 id="ac-title" class="s-screen-title">${esc(i18n.t('academia_title'))}</h2>
          <p class="s-field-error" role="alert">${esc(i18n.t('academia_load_error'))}</p>
          <div class="s-action-bar">
            <button type="button" class="btn btn-primary" data-ac-action="retry">${esc(
              i18n.t('academia_retry')
            )}</button>
          </div>
        </section>`;
      bindAction(container, 'retry', () => renderAcademiaModule(container, i18n));
    });
}
