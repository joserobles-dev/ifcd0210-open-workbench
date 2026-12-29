/**
 * Tema visual opcional (ADR-004, A10): "classic" por defecto y "arcade"
 * como capa oscura opcional. La ficha oficial usa la superficie "ficha"
 * (sobria y clara) aunque el tema preferido sea arcade.
 *
 * Sin DOM directo salvo el helper `applyDocumentTheme`; sin red ni PII.
 */

import { StorageRepository } from './storage.js';

export const THEME_STORAGE_KEY = 'theme';
export const THEME_CLASSIC = 'classic';
export const THEME_ARCADE = 'arcade';
export const THEME_FICHA = 'ficha';
export const SUPPORTED_THEMES = [THEME_CLASSIC, THEME_ARCADE];

export function normalizeTheme(value) {
  return SUPPORTED_THEMES.includes(value) ? value : THEME_CLASSIC;
}

export function resolveTheme(preference, surface = 'app') {
  const normalized = normalizeTheme(preference);
  if (normalized === THEME_ARCADE && surface === 'official') return THEME_FICHA;
  return normalized;
}

export function getThemePreference() {
  return normalizeTheme(StorageRepository.get(THEME_STORAGE_KEY, THEME_CLASSIC));
}

export function saveThemePreference(value) {
  const theme = normalizeTheme(value);
  StorageRepository.set(THEME_STORAGE_KEY, theme);
  return theme;
}

export function applyDocumentTheme(doc, preference, surface = 'app') {
  const resolved = resolveTheme(preference, surface);
  if (doc && doc.documentElement && doc.documentElement.dataset) {
    doc.documentElement.dataset.theme = resolved;
  }
  return resolved;
}
