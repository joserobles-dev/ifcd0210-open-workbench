import { StorageRepository } from './storage.js';

const SUPPORTED_LANGS = ['ca', 'es', 'en'];
const DEFAULT_LANG = 'ca'; // Catalán como idioma principal por defecto

export class I18nEngine {
  constructor() {
    this.currentLang = StorageRepository.get('lang', DEFAULT_LANG);
    if (!SUPPORTED_LANGS.includes(this.currentLang)) {
      this.currentLang = DEFAULT_LANG;
    }
    this.translations = {};
  }

  async setLanguage(lang) {
    const targetLang = SUPPORTED_LANGS.includes(lang) ? lang : DEFAULT_LANG;
    try {
      const response = await fetch(`./i18n/${targetLang}.json`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      this.translations = await response.json();
      this.currentLang = targetLang;

      // Actualiza el atributo lang del documento para lectores de pantalla (WCAG AAA)
      document.documentElement.setAttribute('lang', targetLang);
      StorageRepository.set('lang', targetLang);
      this.applyTranslations();
    } catch (error) {
      console.error('[I18nEngine] Error cargando diccionario:', error);
    }
  }

  t(key) {
    return this.translations[key] || key;
  }

  applyTranslations() {
    const elements = document.querySelectorAll('[data-i18n]');
    elements.forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (this.translations[key]) {
        el.textContent = this.translations[key];
      }
    });
  }
}
