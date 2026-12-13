import { StorageRepository } from '../core/storage.js';
import { sanitizeText } from '../core/sanitizer.js';

const COLUMNS = ['todo', 'doing', 'review', 'done'];

const DEFAULT_TASKS = [
  { id: 'tsk-101', title: 'Definir arquitectura HTML5 semántica (UF1841)', status: 'done' },
  { id: 'tsk-102', title: 'Configurar paleta de contraste WCAG AAA >= 7:1', status: 'review' },
  { id: 'tsk-103', title: 'Validar formularios con sanitización anti-XSS', status: 'doing' },
  { id: 'tsk-104', title: 'Preparar hoja de estilos @media print', status: 'todo' },
];

export function renderScrumKanbanModule(container, i18n, identity) {
  const tasks = StorageRepository.get('kanban_tasks', DEFAULT_TASKS);
  const releases = StorageRepository.get('project_releases', []);

  const colTitles = {
    todo: i18n.t('kb_col_todo'),
    doing: i18n.t('kb_col_doing'),
    review: i18n.t('kb_col_review'),
    done: i18n.t('kb_col_done'),
  };

  container.innerHTML = `
    <!-- BLOQUE EDUCATIVO: ¿Para qué sirve esto en la vida real? -->
    <aside class="realworld-callout" aria-labelledby="kb-realworld-heading">
      <h2 id="kb-realworld-heading" class="realworld-callout-title">
        ${sanitizeText(i18n.t('kb_realworld_title'))}
      </h2>
      <p class="realworld-callout-text">
        ${sanitizeText(i18n.t('kb_realworld_desc'))}
      </p>
    </aside>

    <!-- TABLERO KANBAN -->
    <section class="panel-card" aria-labelledby="kb-heading">
      <div class="wizard-step-header">
        <h2 id="kb-heading">${sanitizeText(i18n.t('view_kanban_title'))}</h2>
        <span class="step-pill">${sanitizeText(i18n.t('kb_badge'))}</span>
      </div>

      <form id="kb-add-form" class="topbar-controls no-print">
        <label for="kb-new-task" class="form-label">${sanitizeText(i18n.t('kb_add_title'))}:</label>
        <input
          type="text"
          id="kb-new-task"
          class="form-input"
          required
          placeholder="${sanitizeText(i18n.t('kb_task_placeholder'))}"
        />
        <button type="submit" class="btn btn-primary">${sanitizeText(i18n.t('kb_btn_add'))}</button>
      </form>

      <div class="kanban-board">
        ${COLUMNS.map((colKey) => {
    const colTasks = tasks.filter((t) => t.status === colKey);
    const colIndex = COLUMNS.indexOf(colKey);

    return `
            <div class="kanban-column" aria-label="${sanitizeText(colTitles[colKey])}">
              <h3 class="kanban-col-header">
                <span>${sanitizeText(colTitles[colKey])}</span>
                <span class="mono-data">${colTasks.length}</span>
              </h3>
              ${colTasks
        .map(
          (task) => `
                <article class="kanban-card">
                  <strong>${sanitizeText(task.title)}</strong>
                  <span class="mono-data">${sanitizeText(task.id)}</span>
                  <div class="kanban-card-actions no-print">
                    ${colIndex > 0
              ? `<button type="button" class="btn btn-sm btn-move-task" data-id="${sanitizeText(
                task.id
              )}" data-dir="-1">${sanitizeText(i18n.t('kb_btn_prev'))}</button>`
              : '<span></span>'
            }
                    ${colIndex < COLUMNS.length - 1
              ? `<button type="button" class="btn btn-sm btn-move-task" data-id="${sanitizeText(
                task.id
              )}" data-dir="1">${sanitizeText(i18n.t('kb_btn_next'))}</button>`
              : '<span></span>'
            }
                  </div>
                </article>
              `
        )
        .join('')}
            </div>
          `;
  }).join('')}
      </div>
    </section>

    <!-- PUBLICACIÓN DE RELEASES -->
    <section class="panel-card" aria-labelledby="kb-rel-heading">
      <h2 id="kb-rel-heading">${sanitizeText(i18n.t('kb_rel_title'))}</h2>
      <form id="kb-rel-form" class="form-grid no-print">
        <div class="form-group">
          <input
            type="text"
            id="kb-rel-version"
            class="form-input"
            required
            placeholder="${sanitizeText(i18n.t('kb_rel_ver_placeholder'))}"
          />
        </div>
        <div class="form-group">
          <textarea
            id="kb-rel-notes"
            class="form-textarea"
            required
            placeholder="${sanitizeText(i18n.t('kb_rel_notes_placeholder'))}"
          ></textarea>
        </div>
        <div>
          <button type="submit" class="btn btn-primary">${sanitizeText(i18n.t('kb_btn_publish_rel'))}</button>
        </div>
      </form>

      <h3>${sanitizeText(i18n.t('kb_rel_history'))} (${releases.length})</h3>
      <div>
        ${releases
      .map(
        (rel) => `
          <article class="checklist-item audit-card">
            <div class="audit-card-header">
              <strong>${sanitizeText(rel.version)} · ${sanitizeText(rel.authorAlias)}</strong>
              <span class="mono-data">${sanitizeText(rel.date)}</span>
            </div>
            <p class="audit-card-text">${sanitizeText(rel.notes)}</p>
          </article>
        `
      )
      .join('')}
      </div>
    </section>
  `;

  // Añadir nueva tarea
  document.getElementById('kb-add-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('kb-new-task');
    const newTask = {
      id: `tsk-${Date.now().toString().slice(-4)}`,
      title: input.value.trim(),
      status: 'todo',
    };
    StorageRepository.set('kanban_tasks', [newTask, ...tasks]);
    renderScrumKanbanModule(container, i18n, identity);
  });

  // Mover tarjetas entre columnas con botones accesibles
  container.querySelectorAll('.btn-move-task').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const taskId = e.target.dataset.id;
      const direction = Number(e.target.dataset.dir);
      const updated = tasks.map((t) => {
        if (t.id === taskId) {
          const nextIdx = Math.max(0, Math.min(COLUMNS.length - 1, COLUMNS.indexOf(t.status) + direction));
          return { ...t, status: COLUMNS[nextIdx] };
        }
        return t;
      });
      StorageRepository.set('kanban_tasks', updated);
      renderScrumKanbanModule(container, i18n, identity);
    });
  });

  // Publicar nueva Release
  document.getElementById('kb-rel-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const newRelease = {
      version: document.getElementById('kb-rel-version').value.trim(),
      notes: document.getElementById('kb-rel-notes').value.trim(),
      authorAlias: identity.alias,
      date: new Date().toLocaleDateString(),
    };
    StorageRepository.set('project_releases', [newRelease, ...releases]);
    renderScrumKanbanModule(container, i18n, identity);
  });
}
