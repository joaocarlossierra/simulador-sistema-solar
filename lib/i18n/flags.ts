import type { Locale } from '@/lib/i18n/I18nTypes';

const LOCALE_TO_FLAG: Record<Locale, string> = {
  'pt-BR': '🇧🇷',
  'pt-PT': '🇵🇹',
  'en-US': '🇺🇸',
  'en-GB': '🇬🇧',
  'es-ES': '🇪🇸',
  'es-MX': '🇲🇽',
  'es-UY': '🇺🇾',
};

export function getLocaleFlag(locale: Locale): string {
  return LOCALE_TO_FLAG[locale] ?? '🏳️';
}

