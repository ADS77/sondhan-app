import { I18n } from 'i18n-js';
import * as Localization from 'expo-localization';

import en from './locales/en.json';
import bn from './locales/bn.json';

/**
 * i18n instance for internationalization support.
 *
 * Supports English (en) and Bengali (bn).
 * Falls back to English if translation key is missing.
 */
export const i18n = new I18n({
  en,
  bn,
});

// Set the locale once at the beginning of your app
i18n.locale = Localization.getLocales()[0]?.languageCode ?? 'en';

// Enable fallback to English
i18n.enableFallback = true;
i18n.defaultLocale = 'en';

/**
 * Translation helper function.
 *
 * @example
 * t('home.welcome', { name: 'John' })
 * t('common.loading')
 */
export function t(key: string, options?: Record<string, string | number>): string {
  return i18n.t(key, options);
}

/**
 * Get available locales.
 */
export function getLocales() {
  return Localization.getLocales();
}

/**
 * Change current locale.
 */
export function setLocale(locale: 'en' | 'bn') {
  i18n.locale = locale;
}

/**
 * Get current locale.
 */
export function getLocale(): string {
  return i18n.locale;
}

export type { Translations } from './types';
