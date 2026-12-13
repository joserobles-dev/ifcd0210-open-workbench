import { I18nEngine } from './core/i18n-engine.js';
import { getOrCreateAnonymousIdentity, updateActiveRole } from './modules/identity.js';
import { sanitizeText } from './core/sanitizer.js';
import { renderCloudWizard } from './modules/cloud-wizard.js';
import { renderChangeRequestModule } from './modules/change-request.js';
import { renderAtsRadarModule } from './modules/ats-radar.js';



const i18n = new I18nEngine();
let currentView = 'wizard';

function renderCurrentView() {
  const container = document.getElementById('workspace-view-container');
  const safeView = sanitizeText(currentView);

  // Si estamos en la vista 01 (Wizard), renderizamos el módulo interactivo real
  if (safeView === 'wizard') {
    renderCloudWizard(container, i18n, getOrCreateAnonymousIdentity());
    return;
  }
  if (safeView === 'change-req') {
    renderChangeRequestModule(container, i18n, getOrCreateAnonymousIdentity());
    return;
  }
  if (safeView === 'ats') {
    renderAtsRadarModule(container, i18n, getOrCreateAnonymousIdentity());
    return;
  }

  // Vistas provisionales para los módulos pendientes (02, 03 y 04)
  const viewKeys = {
    kanban: { title: 'view_kanban_title', desc: 'view_kanban_desc' },
    'change-req': { title: 'view_cr_title', desc: 'view_cr_desc' },
    ats: { title: 'view_ats_title', desc: 'view_ats_desc' },
  };

  const selected = viewKeys[safeView] || viewKeys.kanban;

  container.innerHTML = `
    <section class="panel-card" aria-labelledby="view-title">
      <h2 id="view-title">${sanitizeText(i18n.t(selected.title))}</h2>
      <p>${sanitizeText(i18n.t(selected.desc))}</p>
    </section>
  `;
}

async function initApp() {
  // 1. Inicializar identidad Zero-PII
  const identity = getOrCreateAnonymousIdentity();
  document.getElementById('active-alias-display').textContent = identity.alias;

  const roleSelector = document.getElementById('role-selector');
  roleSelector.value = identity.role;
  roleSelector.addEventListener('change', (e) => {
    updateActiveRole(e.target.value);
  });

  // 2. Inicializar motor multi-idioma (Catalán por defecto)
  const langSelector = document.getElementById('lang-selector');
  langSelector.value = i18n.currentLang;
  await i18n.setLanguage(i18n.currentLang);

  langSelector.addEventListener('change', async (e) => {
    await i18n.setLanguage(e.target.value);
    renderCurrentView(); // Re-renderiza el bloque central en el nuevo idioma al instante
  });

  // 3. Configurar navegación lateral accesible
  const navButtons = document.querySelectorAll('.nav-btn');
  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      navButtons.forEach((b) => b.removeAttribute('aria-current'));
      btn.setAttribute('aria-current', 'page');
      currentView = btn.dataset.view;
      renderCurrentView();
    });
  });

  // 4. Botón de impresión (@media print)
  document.getElementById('btn-print').addEventListener('click', () => {
    window.print();
  });

  // Renderizar vista inicial
  renderCurrentView();
}

document.addEventListener('DOMContentLoaded', initApp);
