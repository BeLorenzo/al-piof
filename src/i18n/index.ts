import { it as dateIt, enUS, fr as dateFr, es as dateEs, de as dateDe, ru as dateRu, ja as dateJa, type Locale } from 'date-fns/locale';
import { useAppStore } from '../store/useAppStore';
import type { AppLanguage } from '../types/weather.types';
import type { TranslationDict } from './types';
import { it } from './locales/it';
import { en } from './locales/en';
import { fr } from './locales/fr';
import { es } from './locales/es';
import { de } from './locales/de';
import { ru } from './locales/ru';
import { ja } from './locales/ja';

export { SUPPORTED_LANGUAGES } from './types';
export type { TranslationDict, LanguageOption, PollenKey, ReliabilityKey } from './types';

const TRANSLATIONS: Record<AppLanguage, TranslationDict> = {
  it,
  en,
  fr,
  es,
  de,
  ru,
  ja,
};

const DATE_FNS_LOCALES: Record<AppLanguage, Locale> = {
  it: dateIt,
  en: enUS,
  fr: dateFr,
  es: dateEs,
  de: dateDe,
  ru: dateRu,
  ja: dateJa,
};

const SUPPORTED_CODES = new Set<AppLanguage>(['it', 'en', 'fr', 'es', 'de', 'ru', 'ja']);

export function isSupportedLanguage(value: unknown): value is AppLanguage {
  return typeof value === 'string' && SUPPORTED_CODES.has(value as AppLanguage);
}

export function detectSystemLanguage(rawLocale?: string): AppLanguage {
  const source =
    rawLocale ??
    (typeof navigator !== 'undefined'
      ? navigator.languages?.[0] || navigator.language || 'it'
      : 'it');
  const base = source.toLowerCase().split(/[-_]/)[0];
  return isSupportedLanguage(base) ? base : 'en';
}

export function getTranslations(lang: AppLanguage = 'it'): TranslationDict {
  return TRANSLATIONS[lang] ?? TRANSLATIONS.it;
}

export function getDateFnsLocale(lang: AppLanguage = 'it'): Locale {
  return DATE_FNS_LOCALES[lang] ?? DATE_FNS_LOCALES.it;
}

export function formatTemplate(
  template: string,
  vars: Record<string, string | number>
): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : `{${key}}`
  );
}

export function useTranslation() {
  const lang = useAppStore((state) => state.preferences.language);
  const safeLang: AppLanguage = isSupportedLanguage(lang) ? lang : 'it';
  return {
    lang: safeLang,
    t: getTranslations(safeLang),
    dateLocale: getDateFnsLocale(safeLang),
  };
}
