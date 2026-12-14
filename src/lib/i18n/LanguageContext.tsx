'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Lang } from './dictionaries';

interface LanguageContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
});

export function LanguageProvider({
  initialLang = 'en',
  children,
}: {
  initialLang?: Lang;
  children: React.ReactNode;
}) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  useEffect(() => {
    const saved = localStorage.getItem('lyra_lang') as Lang | null;
    if (saved && ['en', 'am', 'om'].includes(saved)) {
      setLangState(saved);
    }
  }, []);

  function setLang(newLang: Lang) {
    setLangState(newLang);
    localStorage.setItem('lyra_lang', newLang);
    document.cookie = `lyra_lang=${newLang}; path=/; max-age=31536000`;
    document.documentElement.lang = newLang;
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
