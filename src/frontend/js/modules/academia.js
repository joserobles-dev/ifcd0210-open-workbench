/**
 * Vista Academia (capa de estudio, ADR-004).
 *
 * - Mapa de campaña por regiones (módulos) y zonas (UF/módulos).
 * - Misión: explicación oficial en lenguaje claro, puente moderno, código
 *   comparado, puntos clave, test autocorregible y laboratorio determinista.
 * - Laboratorio: ordenar bloques, completar huecos, predecir salida y revisar
 *   código; evaluación inmediata sin ejecutar código del alumnado.
 * - Modo Ficha oficial sobrio e imprimible.
 * - Progreso local Zero-PII en `academia_progress_v1` vía StorageRepository.
 *
 * Sin estilos inline (CSP estricta), sin eval ni ejecución de código.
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
  getLabProgress,
  recordLabResult,
  computeUfLabProgress,
  computeCampaignLabProgress,
} from '../core/academia-progress.js';
import {
  LAB_TYPES,
  createOrderedLab,
  evaluateLabExercise,
  listLessonLabs,
  parseFillTemplate,
} from '../core/academia-lab.js';
import { applyDocumentTheme, getThemePreference } from '../core/theme.js';

const esc = sanitizeText;

function emptyRoute(view = 'map', extra = {}) {
  return {
    view,
    uf: null,
    lessonId: null,
    quizAnswers: null,
    quizResult: null,
    labIndex: 0,
    labResponse: null,
    labResult: null,
    ...extra,
  };
}

let progress = null;
let route = emptyRoute();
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
  route = emptyRoute('lesson', { uf: ufCode, lessonId });
  ensureProgress();
  progress = recordLessonRead(progress, lessonId);
  saveProgress();
  renderRoute(container, i18n, content, { focus });
}

function openLab(container, i18n, content, ufCode, lessonId, labIndex = 0) {
  const found = resolveLesson(content, ufCode, lessonId);
  const labs = found ? listLessonLabs(found.lesson) : [];
  if (!found || !Number.isInteger(labIndex) || labIndex < 0 || labIndex >= labs.length) return;
  route = emptyRoute('lab', { uf: ufCode, lessonId, labIndex });
  renderRoute(container, i18n, content, { focus: true });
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
    route = emptyRoute();
  }

  if (route.view === 'quiz') {
    const found = resolveLesson(content, route.uf, route.lessonId);
    if (found) {
      renderQuiz(container, i18n, content, found);
      if (options.focus) focusHeading(container);
      return;
    }
    route = emptyRoute();
  }

  if (route.view === 'lab') {
    const found = resolveLesson(content, route.uf, route.lessonId);
    const labs = found ? listLessonLabs(found.lesson) : [];
    const labIndex = Number.isInteger(route.labIndex) ? route.labIndex : 0;
    const exercise = labs[labIndex];
    if (found && exercise) {
      route.labIndex = labIndex;
      renderLab(container, i18n, content, found, exercise);
      if (options.focus) focusHeading(container);
      return;
    }
    route = emptyRoute();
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
  const labSummary = computeCampaignLabProgress(progress, syllabus, ufs);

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
          const ufLabProgress = computeUfLabProgress(progress, ufData);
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
              const lessonLabs = listLessonLabs(lesson);
              const completedLabs = lessonLabs.filter(
                (exercise) => getLabProgress(progress, exercise.id).completed
              ).length;
              const labDone = lessonLabs.length > 0 && completedLabs === lessonLabs.length;
              const labStatusHtml =
                lessonLabs.length > 0
                  ? `<span class="ac-mission-status ac-mission-lab"><span aria-hidden="true">${
                      labDone ? '✓' : '○'
                    }</span> ${esc(
                      labDone
                        ? i18n.t('academia_lab_status_done')
                        : i18n.t('academia_lab_status_pending')
                    )}</span>`
                  : '';
              return `
                <li class="ac-mission">
                  <div class="ac-mission-text">
                    <span class="ac-mission-title">${esc(localized(lesson.titulo, lang))}</span>
                    <span class="ac-mission-status">${statusIcon} ${esc(statusLabel)}</span>
                    ${labStatusHtml}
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
              ${
                ufLabProgress.total > 0
                  ? `<p class="ac-mission-meta">${esc(i18n.t('academia_lab_progress'))}: ${ufLabProgress.completed}/${ufLabProgress.total}</p>`
                  : ''
              }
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
        <p class="ac-progress-row">
          <span>${esc(i18n.t('academia_lab_progress'))}:</span>
          <strong class="mono-data">${labSummary.completed}/${labSummary.total}</strong>
        </p>
        <progress class="ac-progress" max="${Math.max(1, labSummary.total)}" value="${labSummary.completed}"
          aria-label="${esc(i18n.t('academia_lab_progress_aria'))}"></progress>
        <p class="s-field-help">${esc(i18n.t('academia_progress_help'))}</p>
      </div>
    </section>

    <section class="panel-card ac-map" aria-labelledby="ac-map-title">
      <h3 id="ac-map-title" class="s-subheading ac-map-title">${esc(i18n.t('academia_map_heading'))}</h3>
      <div class="ac-regions-grid">${regionsHtml}</div>
    </section>`;

  bindAction(container, 'official', () => {
    route = emptyRoute('official');
    renderRoute(container, i18n, content, { focus: true });
  });

  bindAction(container, 'reset', () => {
    if (!window.confirm(i18n.t('academia_reset_confirm'))) return;
    progress = createInitialProgress();
    saveProgress();
    route = emptyRoute();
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

  const labs = listLessonLabs(lesson);
  const labState = labs.length > 0 ? getLabProgress(progress, labs[0].id) : null;
  const labStatusHtml =
    labs.length > 0
      ? `<p class="ac-status-line ac-lab-status-line"><span aria-hidden="true">${
          labState.completed ? '✓' : '○'
        }</span> ${esc(
          labState.completed ? i18n.t('academia_lab_status_done') : i18n.t('academia_lab_status_pending')
        )}</p>`
      : '';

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

      ${labStatusHtml}

      <div class="s-action-bar no-print">
        <div class="s-action-group">
          <button type="button" class="btn btn-primary" data-ac-action="start-quiz">${esc(
            i18n.t('academia_lesson_test')
          )}</button>
          ${
            labs.length > 0
              ? `<button type="button" class="btn" data-ac-action="start-lab">${esc(
                  i18n.t('academia_lesson_lab')
                )}</button>`
              : ''
          }
        </div>
        <button type="button" class="btn" data-ac-action="map">${esc(i18n.t('academia_back_map'))}</button>
      </div>
    </section>`;

  bindAction(container, 'map', () => {
    route = emptyRoute();
    renderRoute(container, i18n, content, { focus: true });
  });

  bindAction(container, 'start-quiz', () => {
    route = emptyRoute('quiz', { uf: zone.codigo, lessonId: lesson.id });
    renderRoute(container, i18n, content, { focus: true });
  });

  bindAction(container, 'start-lab', () => {
    openLab(container, i18n, content, zone.codigo, lesson.id, 0);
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
    route = emptyRoute();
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
    route = emptyRoute();
    renderRoute(container, i18n, content, { focus: true });
  });

  bindAction(container, 'retry-quiz', () => {
    route = emptyRoute('quiz', { uf: zone.codigo, lessonId: lesson.id });
    renderRoute(container, i18n, content, { focus: true });
  });

  bindAction(container, 'open-lesson', (event) => {
    const button = event.currentTarget;
    openLesson(container, i18n, content, button.dataset.uf, button.dataset.lesson);
  });
}

function labTypeLabel(i18n, tipo) {
  if (tipo === LAB_TYPES.ORDER) return i18n.t('academia_lab_type_order');
  if (tipo === LAB_TYPES.FILL) return i18n.t('academia_lab_type_fill');
  if (tipo === LAB_TYPES.PREDICT) return i18n.t('academia_lab_type_predict');
  if (tipo === LAB_TYPES.REVIEW) return i18n.t('academia_lab_type_review');
  return i18n.t('academia_lab_heading');
}

function labHintLabel(i18n, tipo) {
  if (tipo === LAB_TYPES.ORDER) return i18n.t('academia_lab_hint_order');
  if (tipo === LAB_TYPES.FILL) return i18n.t('academia_lab_hint_fill');
  if (tipo === LAB_TYPES.PREDICT) return i18n.t('academia_lab_hint_predict');
  if (tipo === LAB_TYPES.REVIEW) return i18n.t('academia_lab_hint_review');
  return '';
}

function normalizeOrderResponse(response, exercise) {
  const blocks = Array.isArray(exercise.bloques) ? exercise.bloques : [];
  const valid =
    Array.isArray(response) &&
    response.length === blocks.length &&
    response.every((value) => Number.isInteger(value) && value >= 0 && value < blocks.length) &&
    new Set(response).size === blocks.length;
  return valid ? [...response] : createOrderedLab(exercise.id, blocks);
}

function fillTemplateWithSolution(template, solution) {
  return template.replace(/\{\{(\d+)\}\}/g, (match, number) => {
    const index = Number(number) - 1;
    return typeof solution[index] === 'string' ? solution[index] : match;
  });
}

function orderItemsHtml(order, blocks, i18n) {
  return order
    .map((blockIndex, position) => {
      const upLabel = `${i18n.t('academia_lab_move_up')}: ${i18n.t('academia_lab_block_label')} ${
        position + 1
      }`;
      const downLabel = `${i18n.t('academia_lab_move_down')}: ${i18n.t('academia_lab_block_label')} ${
        position + 1
      }`;
      return `
        <li class="ac-lab-block" data-block-index="${blockIndex}">
          <pre class="prompt-output-box ac-code-block ac-lab-block-code"><code>${esc(blocks[blockIndex])}</code></pre>
          <div class="ac-lab-block-actions">
            <button type="button" class="btn btn-sm" data-lab-move="up" data-lab-pos="${position}" aria-label="${esc(upLabel)}"${
              position === 0 ? ' disabled' : ''
            }><span aria-hidden="true">↑</span> ${esc(i18n.t('academia_lab_move_up'))}</button>
            <button type="button" class="btn btn-sm" data-lab-move="down" data-lab-pos="${position}" aria-label="${esc(downLabel)}"${
              position === order.length - 1 ? ' disabled' : ''
            }><span aria-hidden="true">↓</span> ${esc(i18n.t('academia_lab_move_down'))}</button>
          </div>
        </li>`;
    })
    .join('');
}

function renderLabResult(container, i18n, content, found, exercise) {
  const { zone, lesson } = found;
  const lang = i18n.currentLang;
  const result = route.labResult || { correct: false };
  const explanation = localized(exercise.explicacion, lang);
  const solution = Array.isArray(exercise.solucion) ? exercise.solucion : [];
  const template = localized(exercise.plantilla, lang);
  const code = typeof exercise.codigo === 'string' ? exercise.codigo : '';

  let solutionHtml = '';
  if (exercise.tipo === LAB_TYPES.ORDER) {
    const blocks = Array.isArray(exercise.bloques) ? exercise.bloques : [];
    solutionHtml = `<p><strong>${esc(i18n.t('academia_quiz_correct_answer'))}:</strong></p>
      <pre class="prompt-output-box ac-code-block ac-lab-solution"><code>${esc(blocks.join('\n'))}</code></pre>`;
  } else if (exercise.tipo === LAB_TYPES.FILL) {
    const filled = parseFillTemplate(template).valid
      ? fillTemplateWithSolution(template, solution)
      : solution.join(' · ');
    solutionHtml = `<p><strong>${esc(i18n.t('academia_quiz_correct_answer'))}:</strong></p>
      <pre class="prompt-output-box ac-code-block ac-lab-solution"><code>${esc(filled)}</code></pre>`;
  } else {
    const options = Array.isArray(exercise.opciones) ? exercise.opciones : [];
    const selectedIndex = Number.isInteger(route.labResponse) ? route.labResponse : -1;
    const correctIndex = Number.isInteger(exercise.correcta) ? exercise.correcta : -1;
    const correctText = correctIndex >= 0 ? localized(options[correctIndex], lang) : '';
    const selectedText = selectedIndex >= 0 ? localized(options[selectedIndex], lang) : '';
    const yourAnswerHtml =
      !result.correct && selectedText
        ? `<p><strong>${esc(i18n.t('academia_quiz_your_answer'))}:</strong> ${esc(selectedText)}</p>`
        : '';
    solutionHtml = `${yourAnswerHtml}<p><strong>${esc(
      i18n.t('academia_quiz_correct_answer')
    )}:</strong> ${esc(correctText)}</p>`;
  }

  container.innerHTML = `
    <section class="panel-card ac-shell" aria-labelledby="ac-title">
      <div class="s-action-bar no-print ac-top-actions">
        <button type="button" class="btn" data-ac-action="open-lesson" data-uf="${esc(zone.codigo)}" data-lesson="${esc(
          lesson.id
        )}">← ${esc(i18n.t('academia_lab_back_lesson'))}</button>
      </div>
      <p class="ac-eyebrow mono-data">${esc(zone.codigo)} · ${esc(lesson.id)} · ${esc(exercise.id)}</p>
      <h2 id="ac-title" class="s-screen-title" tabindex="-1">${esc(i18n.t('academia_lab_heading'))}: ${esc(
        localized(lesson.titulo, lang)
      )}</h2>
      <p class="ac-tag ac-lab-type">${esc(labTypeLabel(i18n, exercise.tipo))}</p>
      <p class="ac-lab-statement">${esc(localized(exercise.enunciado, lang))}</p>
      ${code ? `<pre class="prompt-output-box ac-code-block ac-lab-code-snippet"><code>${esc(code)}</code></pre>` : ''}

      <div class="s-status-bar" data-status="${result.correct ? 'ok' : 'error'}" role="status">
        <p class="ac-result-summary"><span aria-hidden="true">${result.correct ? '✓' : '✗'}</span> ${esc(
          result.correct ? i18n.t('academia_lab_correct') : i18n.t('academia_lab_incorrect')
        )}</p>
      </div>

      <div class="ac-lab-solution-box">${solutionHtml}</div>

      <h3 class="s-subheading">${esc(i18n.t('academia_quiz_explanation'))}</h3>
      <p>${esc(explanation)}</p>

      <div class="s-action-bar no-print">
        <div class="s-action-group">
          <button type="button" class="btn btn-primary" data-ac-action="lab-retry">${esc(
            i18n.t('academia_lab_retry')
          )}</button>
          <button type="button" class="btn" data-ac-action="open-lesson" data-uf="${esc(zone.codigo)}" data-lesson="${esc(
            lesson.id
          )}">${esc(i18n.t('academia_lab_back_lesson'))}</button>
        </div>
        <button type="button" class="btn" data-ac-action="map">${esc(i18n.t('academia_back_map'))}</button>
      </div>
    </section>`;

  bindAction(container, 'map', () => {
    route = emptyRoute();
    renderRoute(container, i18n, content, { focus: true });
  });

  bindAction(container, 'open-lesson', (event) => {
    const button = event.currentTarget;
    openLesson(container, i18n, content, button.dataset.uf, button.dataset.lesson);
  });

  bindAction(container, 'lab-retry', () => {
    route = emptyRoute('lab', {
      uf: zone.codigo,
      lessonId: lesson.id,
      labIndex: route.labIndex,
    });
    renderRoute(container, i18n, content, { focus: true });
  });
}

function renderLab(container, i18n, content, found, exercise) {
  if (route.labResult) {
    renderLabResult(container, i18n, content, found, exercise);
    return;
  }

  const { zone, lesson } = found;
  const lang = i18n.currentLang;
  const statement = localized(exercise.enunciado, lang);
  const hint = labHintLabel(i18n, exercise.tipo);
  let bodyHtml = '';
  let readResponse = () => null;

  if (exercise.tipo === LAB_TYPES.ORDER) {
    const blocks = Array.isArray(exercise.bloques) ? exercise.bloques : [];
    route.labResponse = normalizeOrderResponse(route.labResponse, exercise);
    bodyHtml = `<ol class="ac-lab-order" id="ac-lab-order">${orderItemsHtml(
      route.labResponse,
      blocks,
      i18n
    )}</ol>`;
    readResponse = () => [...route.labResponse];
  } else if (exercise.tipo === LAB_TYPES.FILL) {
    const template = localized(exercise.plantilla, lang);
    const parsed = parseFillTemplate(template);
    const bank = Array.isArray(exercise.banco) ? exercise.banco : [];
    const selected = Array.isArray(route.labResponse) ? route.labResponse : [];
    const templateHtml = parsed.parts
      .map((part) => {
        if (part.type === 'text') return esc(part.value);
        const index = part.index;
        const current = typeof selected[index] === 'string' ? selected[index] : '';
        const optionsHtml = bank
          .map((token) => {
            const tokenText = String(token);
            const isSelected = current === tokenText ? ' selected' : '';
            return `<option value="${esc(tokenText)}"${isSelected}>${esc(tokenText)}</option>`;
          })
          .join('');
        const label = `${i18n.t('academia_lab_blank_label')} ${index + 1}`;
        return `<select class="ac-lab-select" data-lab-blank="${index}" aria-label="${esc(
          label
        )}"><option value="">${esc(i18n.t('academia_lab_choose'))}</option>${optionsHtml}</select>`;
      })
      .join('');
    bodyHtml = `<pre class="prompt-output-box ac-code-block ac-lab-fill-code"><code>${templateHtml}</code></pre>`;
    readResponse = () =>
      Array.from(container.querySelectorAll('[data-lab-blank]')).map((select) => select.value);
  } else {
    const code = typeof exercise.codigo === 'string' ? exercise.codigo : '';
    const options = Array.isArray(exercise.opciones) ? exercise.opciones : [];
    const selectedIndex = Number.isInteger(route.labResponse) ? route.labResponse : -1;
    const optionsHtml = options
      .map((option, oIndex) => {
        const inputId = `ac-lab-option-${oIndex}`;
        const checked = selectedIndex === oIndex ? ' checked' : '';
        return `
          <label class="s-option-card ac-radio-card" for="${inputId}">
            <input type="radio" id="${inputId}" name="ac-lab-option" value="${oIndex}"${checked} />
            <span class="s-option-text"><span>${esc(localized(option, lang))}</span></span>
          </label>`;
      })
      .join('');
    bodyHtml = `
      ${code ? `<pre class="prompt-output-box ac-code-block ac-lab-code-snippet"><code>${esc(code)}</code></pre>` : ''}
      <fieldset class="ac-question ac-lab-question">
        <legend class="ac-question-title">${esc(i18n.t('academia_lab_choose_answer'))}</legend>
        <div class="ac-option-list">${optionsHtml}</div>
      </fieldset>`;
    readResponse = () => {
      const input = container.querySelector('input[name="ac-lab-option"]:checked');
      return input ? Number(input.value) : -1;
    };
  }

  container.innerHTML = `
    <section class="panel-card ac-shell" aria-labelledby="ac-title">
      <div class="s-action-bar no-print ac-top-actions">
        <button type="button" class="btn" data-ac-action="open-lesson" data-uf="${esc(zone.codigo)}" data-lesson="${esc(
          lesson.id
        )}">← ${esc(i18n.t('academia_lab_back_lesson'))}</button>
      </div>
      <p class="ac-eyebrow mono-data">${esc(zone.codigo)} · ${esc(lesson.id)} · ${esc(exercise.id)}</p>
      <h2 id="ac-title" class="s-screen-title" tabindex="-1">${esc(i18n.t('academia_lab_heading'))}: ${esc(
        localized(lesson.titulo, lang)
      )}</h2>
      <p class="s-screen-intro">${esc(i18n.t('academia_lab_intro'))}</p>
      <p class="ac-tag ac-lab-type">${esc(labTypeLabel(i18n, exercise.tipo))}</p>
      <p class="ac-lab-statement">${esc(statement)}</p>
      <p class="s-field-help" id="ac-lab-hint">${esc(hint)}</p>

      <form id="ac-lab-form" class="ac-lab-form" aria-describedby="ac-lab-hint" novalidate>
        ${bodyHtml}
        <p class="s-field-error" id="ac-lab-error" role="alert" tabindex="-1" hidden>${esc(
          i18n.t('academia_lab_incomplete')
        )}</p>
        <div class="s-action-bar no-print">
          <div class="s-action-group">
            <button type="submit" class="btn btn-primary">${esc(i18n.t('academia_lab_check'))}</button>
          </div>
          <button type="button" class="btn" data-ac-action="map">${esc(i18n.t('academia_back_map'))}</button>
        </div>
      </form>
    </section>`;

  bindAction(container, 'map', () => {
    route = emptyRoute();
    renderRoute(container, i18n, content, { focus: true });
  });

  bindAction(container, 'open-lesson', (event) => {
    const button = event.currentTarget;
    openLesson(container, i18n, content, button.dataset.uf, button.dataset.lesson);
  });

  const orderList = container.querySelector('#ac-lab-order');
  if (orderList && exercise.tipo === LAB_TYPES.ORDER) {
    const blocks = Array.isArray(exercise.bloques) ? exercise.bloques : [];
    orderList.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-lab-move]');
      if (!button || button.disabled) return;
      const position = Number(button.dataset.labPos);
      const direction = button.dataset.labMove;
      const target = direction === 'up' ? position - 1 : position + 1;
      if (
        !Number.isInteger(position) ||
        !Number.isInteger(target) ||
        target < 0 ||
        target >= route.labResponse.length
      ) {
        return;
      }
      [route.labResponse[position], route.labResponse[target]] = [
        route.labResponse[target],
        route.labResponse[position],
      ];
      orderList.innerHTML = orderItemsHtml(route.labResponse, blocks, i18n);
      const sameDirection = orderList.querySelector(
        `button[data-lab-move="${direction}"][data-lab-pos="${target}"]:not([disabled])`
      );
      const fallbackEnabled = orderList.querySelector(`button[data-lab-pos="${target}"]:not([disabled])`);
      const fallbackAny = orderList.querySelector(`button[data-lab-pos="${target}"]`);
      const nextFocus = sameDirection || fallbackEnabled || fallbackAny;
      if (nextFocus) nextFocus.focus();
    });
  }

  if (exercise.tipo === LAB_TYPES.FILL) {
    container.querySelectorAll('[data-lab-blank]').forEach((select) => {
      select.addEventListener('change', () => {
        route.labResponse = Array.from(container.querySelectorAll('[data-lab-blank]')).map(
          (element) => element.value
        );
      });
    });
  }

  const form = container.querySelector('#ac-lab-form');
  if (!form) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const response = readResponse();
    const evaluation = evaluateLabExercise(exercise, response);
    const errorBox = form.querySelector('#ac-lab-error');
    if (!evaluation.valid || !evaluation.answered) {
      if (errorBox) {
        errorBox.hidden = false;
        errorBox.focus();
      }
      return;
    }
    if (errorBox) errorBox.hidden = true;

    const recorded = recordLabResult(progress, exercise.id, evaluation.correct);
    progress = recorded.progress;
    saveProgress();
    route.labResponse = response;
    route.labResult = { correct: evaluation.correct };
    renderRoute(container, i18n, content, { focus: true });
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
    route = emptyRoute();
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
