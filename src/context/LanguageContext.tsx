import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SupportedLanguage } from '../types';
import { getTranslation } from '../i18n';

interface LanguageContextType {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => Promise<void>;
  t: (key: string) => string;
}

const STORAGE_KEY_LANG = '@naam_dnya_preferred_language';

const LanguageContext = createContext<LanguageContextType>({
  language: 'mr',
  setLanguage: async () => {},
  t: (key: string) => key,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<SupportedLanguage>('mr'); // Marathi default

  useEffect(() => {
    // Load saved language from storage
    AsyncStorage.getItem(STORAGE_KEY_LANG).then((savedLang) => {
      if (savedLang && (savedLang === 'mr' || savedLang === 'hi' || savedLang === 'en')) {
        setLanguageState(savedLang as SupportedLanguage);
      }
    });
  }, []);

  const setLanguage = async (lang: SupportedLanguage) => {
    setLanguageState(lang);
    await AsyncStorage.setItem(STORAGE_KEY_LANG, lang);
  };

  const t = (key: string): string => {
    return getTranslation(key, language);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
