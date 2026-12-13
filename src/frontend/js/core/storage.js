/**
 * Capa de Abstracción de Persistencia (Repository Pattern)
 * En MVP 1 opera sobre localStorage con prefijo aislado.
 * En MVP 2 se sustituirá por llamadas fetch() al contrato OpenAPI.
 */

const STORAGE_PREFIX = 'ifcd0210_wb_';

export const StorageRepository = {
  get(key, defaultValue = null) {
    try {
      const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${key}`);
      return raw ? JSON.parse(raw) : defaultValue;
    } catch (error) {
      console.error(`[StorageRepository] Error leyendo clave "${key}":`, error);
      return defaultValue;
    }
  },

  set(key, value) {
    try {
      window.localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`[StorageRepository] Error guardando clave "${key}":`, error);
      return false;
    }
  },
};
