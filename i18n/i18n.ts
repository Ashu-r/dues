import { getLocales } from 'expo-localization';
import { I18n } from 'i18n-js';

import { en, hi, mr } from './locales';

export type SupportedLocale = 'en' | 'hi' | 'mr';

export interface LanguageOption {
  code: SupportedLocale;
  name: string;
  nativeName: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी' },
];

const i18n = new I18n({
  en,
  hi,
  mr,
});

i18n.enableFallback = true;
i18n.defaultLocale = 'en';

const deviceLocale = getLocales()[0]?.languageCode ?? 'en';
const supportedCodes = SUPPORTED_LANGUAGES.map((l) => l.code);
i18n.locale = supportedCodes.includes(deviceLocale as SupportedLocale)
  ? deviceLocale
  : 'en';

export const setLocale = (locale: SupportedLocale) => {
  i18n.locale = locale;
};

export const getLocale = (): SupportedLocale => {
  return i18n.locale as SupportedLocale;
};

export const getDeviceLocale = (): string => {
  return getLocales()[0]?.languageCode ?? 'en';
};

export { i18n };
export default i18n;
