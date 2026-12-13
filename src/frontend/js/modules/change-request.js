import { StorageRepository } from '../core/storage.js';
import { sanitizeText } from '../core/sanitizer.js';

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function downloadChangeRequestXml(cr) {
  const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<ChangeRequest id="${escapeXml(cr.id)}" xmlns="https://ifcd0210-open-workbench.org">
  <RequestedByRole>${escapeXml(cr.requestedByRole)}</RequestedByRole>
  <EvaluatorAlias>${escapeXml(cr.evaluatorAlias)}</EvaluatorAlias>
  <Title>${escapeXml(cr.title)}</Title>
  <Description>${escapeXml(cr.description)}</Description>
  <Status>${escapeXml(cr.status)}</Status>
  <ImpactEvaluation>
    <EstimatedHours>${escapeXml(cr.impactEvaluation.estimatedHours)}</EstimatedHours>
    <TechnicalRationale>${escapeXml(cr.impactEvaluation.technicalRationale)}</TechnicalRationale>
  </ImpactEvaluation>
  <CreatedAt>${escapeXml(cr.createdAt)}</CreatedAt>
</ChangeRequest>`;

  const blob = new Blob([xmlContent], { type: 'application/xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${cr.id}.xml`;
  a.click();
  URL.revokeObjectURL(url);
}

export function renderChangeRequestModule(container, i18n, identity) {
  const crList = StorageRepository.get('change_requests', []);

  const statusLabels = {
    approved_current_sprint: i18n.t('cr_status_approved'),
    moved_to_backlog: i18n.t('cr_status_backlog'),
    rejected_with_rationale: i18n.t('cr_status_rejected'),
  };

  container.innerHTML = `
    <section class="panel-card" aria-labelledby="cr-heading">
      <div class="wizard-step-header">
        <h2 id="cr-heading">${sanitizeText(i18n.t('cr_form_title'))}</h2>
        <span class="step-pill">${sanitizeText(i18n.t('cr_badge'))}</span>
      </div>

      <form id="cr-form" class="form-grid">
        <div class="form-group">
          <label for="cr-origin" class="form-label">${sanitizeText(i18n.t('cr_role_origin'))}</label>
          <select id="cr-origin" class="control-select">
            <option value="teacher_client">${sanitizeText(i18n.t('role_teacher'))}</option>
            <option value="recruiter">${sanitizeText(i18n.t('role_recruiter'))}</option>
          </select>
        </div>

        <div class="form-group">
          <label for="cr-title" class="form-label">${sanitizeText(i18n.t('cr_req_title'))}</label>
          <input
            type="text"
            id="cr-title"
            class="form-input"
            required
            placeholder="${sanitizeText(i18n.t('cr_req_placeholder'))}"
          />
        </div>

        <div class="form-group">
          <label for="cr-desc" class="form-label">${sanitizeText(i18n.t('cr_req_desc'))}</label>
          <textarea id="cr-desc" class="form-textarea" required></textarea>
        </div>

        <div class="form-group">
          <label for="cr-hours" class="form-label">${sanitizeText(i18n.t('cr_hours_label'))}</label>
          <input type="number" id="cr-hours" class="form-input" min="1" max="120" value="4" required />
        </div>

        <div class="form-group">
          <label for="cr-status" class="form-label">${sanitizeText(i18n.t('cr_decision_label'))}</label>
          <select id="cr-status" class="control-select">
            <option value="approved_current_sprint">${sanitizeText(i18n.t('cr_status_approved'))}</option>
            <option value="moved_to_backlog" selected>${sanitizeText(i18n.t('cr_status_backlog'))}</option>
            <option value="rejected_with_rationale">${sanitizeText(i18n.t('cr_status_rejected'))}</option>
          </select>
        </div>

        <div class="form-group">
          <label for="cr-rationale" class="form-label">${sanitizeText(i18n.t('cr_rationale_label'))}</label>
          <textarea
            id="cr-rationale"
            class="form-textarea"
            required
            placeholder="${sanitizeText(i18n.t('cr_rationale_placeholder'))}"
          ></textarea>
        </div>

        <div>
          <button type="submit" class="btn btn-primary">${sanitizeText(i18n.t('cr_btn_submit'))}</button>
        </div>
      </form>
    </section>

    <section class="panel-card" aria-labelledby="cr-history-heading">
      <h2 id="cr-history-heading">${sanitizeText(i18n.t('cr_list_title'))} (${crList.length})</h2>
      <div id="cr-list-container">
        ${crList.length === 0
      ? `<p>${sanitizeText(i18n.t('cr_empty_list'))}</p>`
      : crList
        .map(
          (item, index) => `
            <article class="checklist-item audit-card">
              <div class="audit-card-header">
                <strong>${sanitizeText(item.id)} · ${sanitizeText(item.title)}</strong>
                <span class="mono-data">${sanitizeText(String(item.impactEvaluation.estimatedHours))}h</span>
              </div>
              <p class="audit-card-text">${sanitizeText(item.description)}</p>
              <p class="audit-card-text mono-data">${sanitizeText(statusLabels[item.status] || item.status)}</p>
              <p class="audit-card-text"><em>${sanitizeText(item.impactEvaluation.technicalRationale)}</em></p>
              <div class="no-print audit-card-actions">
                <button type="button" class="btn btn-export-xml" data-cr-index="${index}">
                  ${sanitizeText(i18n.t('cr_btn_xml'))}
                </button>
              </div>
            </article>
            <aside class="realworld-callout" aria-labelledby="cr-realworld-heading">
              <h2 id="cr-realworld-heading" class="realworld-callout-title">
                ${sanitizeText(i18n.t('cr_realworld_title'))}
              </h2>
              <p class="realworld-callout-text">
                ${sanitizeText(i18n.t('cr_realworld_desc'))}
              </p>
            </aside>
          `
        )
        .join('')
    }
      </div>
    </section>
  `;

  // Guardar nuevo Change Request
  document.getElementById('cr-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const newCr = {
      id: `cr-${Date.now().toString().slice(-6)}`,
      requestedByRole: document.getElementById('cr-origin').value,
      evaluatorAlias: identity.alias,
      title: document.getElementById('cr-title').value.trim(),
      description: document.getElementById('cr-desc').value.trim(),
      status: document.getElementById('cr-status').value,
      impactEvaluation: {
        estimatedHours: Number(document.getElementById('cr-hours').value),
        technicalRationale: document.getElementById('cr-rationale').value.trim(),
      },
      createdAt: new Date().toISOString(),
    };

    const updatedList = [newCr, ...crList];
    StorageRepository.set('change_requests', updatedList);
    renderChangeRequestModule(container, i18n, identity);
  });

  // Botones de exportación XML (BOE UF1841)
  container.querySelectorAll('.btn-export-xml').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const idx = Number(e.target.dataset.crIndex);
      if (crList[idx]) {
        downloadChangeRequestXml(crList[idx]);
      }
    });
  });
}
