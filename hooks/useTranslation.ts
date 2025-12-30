import { i18n } from '@/i18n';
import { useMemo } from 'react';

import { useLanguage } from '@/components/SettingsContext';

type TranslateOptions = {
  [key: string]: string | number;
};

export function useTranslation() {
  const { language } = useLanguage();

  // Set locale whenever language changes
  i18n.locale = language;

  return useMemo(
    () => ({
      t: (key: string, options?: TranslateOptions): string => {
        return i18n.t(key, options);
      },
      locale: language,
    }),
    [language],
  );
}
