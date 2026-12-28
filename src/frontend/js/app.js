import { I18nEngine } from './core/i18n-engine.js';
import { getOrCreateAnonymousIdentity, updateActiveRole } from './modules/identity.js';
import { sanitizeText } from './core/sanitizer.js';
import { renderCloudWizard } from './modules/cloud-wizard.js';
import { renderChangeRequestModule } from './modules/change-request.js';
import { renderAtsRadarModule } from './modules/ats-radar.js';
import { renderScrumKanbanModule } from './modules/scrum-kanban.js';
import { renderAcademiaModule } from './modules/academia.js';

const i18n = new I18nEngine();
let currentView = 'wizard';

function renderCurrentView() {
  const container = document.getElementById('workspace-view-container');
  const safeView = sanitizeText(currentView);
  const identity = getOrCreateAnonymousIdentity();
  container.dataset.view = safeView;

  if (safeView === 'academia') {
    renderAcademiaModule(container, i18n, identity);
    return;
  }

  if (safeView === 'wizard') {
    renderCloudWizard(container, i18n, identity);
    return;
  }

  if (safeView === 'change-req') {
    renderChangeRequestModule(container, i18n, identity);
    return;
  }

  if (safeView === 'ats') {
    renderAtsRadarModule(container, i18n, identity);
    return;
  }

  renderScrumKanbanModule(container, i18n, identity);
}

async function initApp() {
  const identity = getOrCreateAnonymousIdentity();
  document.getElementById('active-alias-display').textContent = identity.alias;

  const roleSelector = document.getElementById('role-selector');
  roleSelector.value = identity.role;
  roleSelector.addEventListener('change', (e) => {
    updateActiveRole(e.target.value);
  });

  const langSelector = document.getElementById('lang-selector');
  langSelector.value = i18n.currentLang;
  await i18n.setLanguage(i18n.currentLang);

  langSelector.addEventListener('change', async (e) => {
    await i18n.setLanguage(e.target.value);
    renderCurrentView();
  });

  const navButtons = document.querySelectorAll('.nav-btn');
  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      navButtons.forEach((b) => b.removeAttribute('aria-current'));
      btn.setAttribute('aria-current', 'page');
      currentView = btn.dataset.view;
      renderCurrentView();
    });
  });

  document.getElementById('btn-print').addEventListener('click', () => {
    window.print();
  });

  renderCurrentView();
}

document.addEventListener('DOMContentLoaded', initApp);
