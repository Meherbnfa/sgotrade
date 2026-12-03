import { ar } from './locales/ar';
import { en } from './locales/en';
import { de, el, es, it, nl, pl, pt, ro, sv, tr } from './locales/eu';
import { fr } from './locales/fr';
import { fa, hi, id, ja, ko, ru, th, uk, ur, vi, zh } from './locales/global';
import type { LanguageCode, LanguageOption, TranslationKeys } from './types';

export type { LanguageCode, LanguageOption, TranslationKeys };
export { translateBrandDescription, translateCategoryName } from './catalogTranslations';

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', nativeName: 'English', englishName: 'English' },
  { code: 'fr', nativeName: 'Français', englishName: 'French' },
  { code: 'ar', nativeName: 'العربية', englishName: 'Arabic', rtl: true },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish' },
  { code: 'de', nativeName: 'Deutsch', englishName: 'German' },
  { code: 'it', nativeName: 'Italiano', englishName: 'Italian' },
  { code: 'pt', nativeName: 'Português', englishName: 'Portuguese' },
  { code: 'tr', nativeName: 'Türkçe', englishName: 'Turkish' },
  { code: 'nl', nativeName: 'Nederlands', englishName: 'Dutch' },
  { code: 'ru', nativeName: 'Русский', englishName: 'Russian' },
  { code: 'zh', nativeName: '中文', englishName: 'Chinese' },
  { code: 'ja', nativeName: '日本語', englishName: 'Japanese' },
  { code: 'ko', nativeName: '한국어', englishName: 'Korean' },
  { code: 'pl', nativeName: 'Polski', englishName: 'Polish' },
  { code: 'el', nativeName: 'Ελληνικά', englishName: 'Greek' },
  { code: 'sv', nativeName: 'Svenska', englishName: 'Swedish' },
  { code: 'ro', nativeName: 'Română', englishName: 'Romanian' },
  { code: 'uk', nativeName: 'Українська', englishName: 'Ukrainian' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi' },
  { code: 'id', nativeName: 'Bahasa Indonesia', englishName: 'Indonesian' },
  { code: 'vi', nativeName: 'Tiếng Việt', englishName: 'Vietnamese' },
  { code: 'th', nativeName: 'ไทย', englishName: 'Thai' },
  { code: 'fa', nativeName: 'فارسی', englishName: 'Persian', rtl: true },
  { code: 'ur', nativeName: 'اردو', englishName: 'Urdu', rtl: true },
];

const TRANSLATIONS_BY_LANG: Record<LanguageCode, TranslationKeys> = {
  en,
  fr,
  ar,
  es,
  de,
  it,
  pt,
  tr,
  nl,
  ru,
  zh,
  ja,
  ko,
  pl,
  el,
  sv,
  ro,
  uk,
  hi,
  id,
  vi,
  th,
  fa,
  ur,
};

export function getTranslations(lang: LanguageCode): TranslationKeys {
  return TRANSLATIONS_BY_LANG[lang] || en;
}

export function isValidLanguageCode(value: string | null): value is LanguageCode {
  return Boolean(value && value in TRANSLATIONS_BY_LANG);
}

export function isRtlLanguage(lang: LanguageCode): boolean {
  return Boolean(SUPPORTED_LANGUAGES.find((item) => item.code === lang)?.rtl);
}
