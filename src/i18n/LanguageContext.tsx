// Shares the chosen language with every screen and remembers it.
import { useSQLiteContext } from 'expo-sqlite';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

import { getSetting, setSetting } from '../database/settingsRepository';
import { LANGUAGES, strings, type Key, type Language } from './strings';

type Value = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: Key, n?: number) => string; // "translate"
  info: (typeof LANGUAGES)[number];
};

const LanguageContext = createContext<Value | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const [language, setState] = useState<Language>('en');

  useEffect(() => {
    getSetting(db, 'language')
      .then((saved) => {
        if (saved && saved in strings) setState(saved as Language);
      })
      .catch((error) => console.error('Could not read the language', error));
  }, [db]);

  const setLanguage = useCallback(
    (next: Language) => {
      setState(next);
      setSetting(db, 'language', next).catch((error) => console.error('Could not save the language', error));
    },
    [db],
  );

  const t = (key: Key, n?: number) => strings[language][key].replace('{n}', String(n ?? ''));
  const info = LANGUAGES.find((item) => item.code === language) ?? LANGUAGES[0];

  return <LanguageContext.Provider value={{ language, setLanguage, t, info }}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): Value {
  const value = useContext(LanguageContext);
  if (!value) throw new Error('useLanguage must be used inside LanguageProvider');
  return value;
}
