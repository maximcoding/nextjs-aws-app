import { I18n } from 'i18n-js';
import React, { createContext, useCallback, useContext } from 'react';

import { TranslationId } from '../../types/translations';

type TranslationService = {
  translate: (
    translationId: TranslationId,
    interpolation?: Record<string, string | number>
  ) => string;
  dynamicTranslate: (
    message: string,
    fallbackTranslationId: TranslationId,
    interpolation?: Record<string, string | number>
  ) => string;
};
interface TranslationProviderProps {
  children: React.ReactNode;
  i18n: I18n;
}

const TranslationContext = createContext<TranslationService | undefined>(
  undefined
);

const TranslationProvider = ({ i18n, children }: TranslationProviderProps) => {
  const translate = useCallback(
    (translationId: string, interpolation?: Record<string, string | number>) =>
      i18n.t(translationId, interpolation),
    [i18n]
  );

  const dynamicTranslate = useCallback(
    (
      translationId: string,
      fallbackTranslationId: TranslationId,
      interpolation?: Record<string, string | number>
    ) =>
      i18n.t(translationId, {
        ...interpolation,
        defaults: [{ scope: fallbackTranslationId }],
      }),
    [i18n]
  );

  return (
    <TranslationContext.Provider
      value={{
        translate,
        dynamicTranslate,
      }}
    >
      {children}
    </TranslationContext.Provider>
  );
};

const useTranslation = () => {
  const context = useContext(TranslationContext);

  if (context === undefined) {
    throw new Error('useTranslation must be used within a TranslationProvider');
  }

  return context;
};

export { TranslationProvider, useTranslation };
