import React from 'react';
import type { Locale, Messages } from '@/lib/i18n/I18nTypes';
import ptBR from '@/lib/i18n/locales/pt-BR.json';
import ptPT from '@/lib/i18n/locales/pt-PT.json';
import enUS from '@/lib/i18n/locales/en-US.json';
import enGB from '@/lib/i18n/locales/en-GB.json';
import esES from '@/lib/i18n/locales/es-ES.json';
import esMX from '@/lib/i18n/locales/es-MX.json';
import esUY from '@/lib/i18n/locales/es-UY.json';

type I18nContextValue = {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: string) => string;
  formatNumber: (n: number) => string;
};

const defaultLocale: Locale = 'pt-BR';

const LOCALES: Record<Locale, Messages> = {
  'pt-BR': ptBR as Messages,
  'pt-PT': ptPT as Messages,
  'en-US': enUS as Messages,
  'en-GB': enGB as Messages,
  'es-ES': esES as Messages,
  'es-MX': esMX as Messages,
  'es-UY': esUY as Messages,
};

const I18nContext = React.createContext<I18nContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = React.useState<Locale>(defaultLocale);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const stored = window.localStorage.getItem('locale') as Locale | null;
    if (stored && LOCALES[stored]) {
      setLocaleState(stored);
    }
  }, []);

  const setLocale = React.useCallback((l: Locale) => {
    setLocaleState(l);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('locale', l);
    }
  }, []);

  const t = React.useCallback(
    (key: string) => {
      const dict = LOCALES[locale] ?? {};
      return (dict[key] as string) ?? key;
    },
    [locale],
  );

  const formatNumber = React.useCallback(
    (n: number) => new Intl.NumberFormat(locale).format(n),
    [locale],
  );

  const value = React.useMemo<I18nContextValue>(
    () => ({ locale, setLocale, t, formatNumber }),
    [locale, setLocale, t, formatNumber],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = React.useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within LanguageProvider');
  return ctx;
}


