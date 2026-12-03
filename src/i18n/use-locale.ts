import { useCallback, useEffect, useState } from 'react';

import { getLocale, setLocale as setI18nLocale } from './index';

type Locale = 'en' | 'bn';

/**
 * React hook for managing app locale.
 *
 * Provides current locale and function to change it.
 * Triggers re-render when locale changes.
 *
 * @example
 * const { locale, setLocale } = useLocale();
 *
 * return (
 *   <Button onPress={() => setLocale('bn')}>
 *     Switch to Bengali
 *   </Button>
 * );
 */
export function useLocale() {
  const [locale, setLocaleState] = useState<Locale>(getLocale() as Locale);

  const setLocale = useCallback((newLocale: Locale) => {
    setI18nLocale(newLocale);
    setLocaleState(newLocale);
  }, []);

  useEffect(() => {
    // Update state if locale changes externally
    const currentLocale = getLocale() as Locale;
    if (currentLocale !== locale) {
      // Use queueMicrotask to defer state update
      queueMicrotask(() => setLocaleState(currentLocale));
    }
  }, [locale]);

  return {
    locale,
    setLocale,
    isEnglish: locale === 'en',
    isBengali: locale === 'bn',
  };
}
