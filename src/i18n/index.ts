import { SupportedLanguage } from '../types';
import mr from './translations/mr.json';
import hi from './translations/hi.json';
import en from './translations/en.json';

const translations: Record<SupportedLanguage, Record<string, string>> = {
  mr,
  hi,
  en,
};

export const getTranslation = (key: string, lang: SupportedLanguage): string => {
  if (translations[lang] && translations[lang][key]) {
    return translations[lang][key];
  }
  // Fallback to Marathi if key missing in current language, then English
  if (translations.mr && translations.mr[key]) {
    return translations.mr[key];
  }
  if (translations.en && translations.en[key]) {
    return translations.en[key];
  }
  return key;
};
