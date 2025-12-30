import {
  CurrencyConfig,
  DEFAULT_CURRENCY,
  DEFAULT_LANGUAGE,
  DEFAULT_THEME,
  getCurrency,
  getLanguage,
  getTheme,
  hasSelectedCurrency,
  hasSelectedLanguage,
  LanguageCode,
  setCurrency as saveCurrency,
  setLanguage as saveLanguage,
  setTheme as saveTheme,
  ThemePreference,
} from '@/utils/settings';
import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { Appearance } from 'react-native';

interface SettingsContextType {
  currency: CurrencyConfig;
  setCurrency: (currency: CurrencyConfig) => Promise<void>;
  hasCurrencyBeenSelected: boolean;
  theme: ThemePreference;
  setTheme: (theme: ThemePreference) => Promise<void>;
  language: LanguageCode;
  setLanguage: (language: LanguageCode) => Promise<void>;
  hasLanguageBeenSelected: boolean;
  isLoading: boolean;
}

const SettingsContext = createContext<SettingsContextType | undefined>(
  undefined,
);

function applyTheme(theme: ThemePreference): void {
  Appearance.setColorScheme(theme === 'system' ? null : theme);
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] =
    useState<CurrencyConfig>(DEFAULT_CURRENCY);
  const [theme, setThemeState] = useState<ThemePreference>(DEFAULT_THEME);
  const [language, setLanguageState] = useState<LanguageCode>(DEFAULT_LANGUAGE);
  const [hasCurrencyBeenSelected, setHasCurrencyBeenSelected] = useState(false);
  const [hasLanguageBeenSelected, setHasLanguageBeenSelected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadSettings = async () => {
      const [
        savedCurrency,
        savedTheme,
        savedLanguage,
        currencySelected,
        languageSelected,
      ] = await Promise.all([
        getCurrency(),
        getTheme(),
        getLanguage(),
        hasSelectedCurrency(),
        hasSelectedLanguage(),
      ]);
      setCurrencyState(savedCurrency);
      setThemeState(savedTheme);
      setLanguageState(savedLanguage);
      setHasCurrencyBeenSelected(currencySelected);
      setHasLanguageBeenSelected(languageSelected);

      applyTheme(savedTheme);

      setIsLoading(false);
    };
    loadSettings();
  }, []);

  const setCurrency = useCallback(async (newCurrency: CurrencyConfig) => {
    await saveCurrency(newCurrency);
    setCurrencyState(newCurrency);
    setHasCurrencyBeenSelected(true);
  }, []);

  const setTheme = useCallback(async (newTheme: ThemePreference) => {
    await saveTheme(newTheme);
    setThemeState(newTheme);
    applyTheme(newTheme);
  }, []);

  const setLanguage = useCallback(async (newLanguage: LanguageCode) => {
    await saveLanguage(newLanguage);
    setLanguageState(newLanguage);
    setHasLanguageBeenSelected(true);
  }, []);

  return (
    <SettingsContext.Provider
      value={{
        currency,
        setCurrency,
        hasCurrencyBeenSelected,
        theme,
        setTheme,
        language,
        setLanguage,
        hasLanguageBeenSelected,
        isLoading,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextType {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}

export function useCurrency() {
  const { currency, setCurrency, hasCurrencyBeenSelected, isLoading } =
    useSettings();
  return { currency, setCurrency, hasCurrencyBeenSelected, isLoading };
}

export function useTheme() {
  const { theme, setTheme, isLoading } = useSettings();
  return { theme, setTheme, isLoading };
}

export function useLanguage() {
  const { language, setLanguage, hasLanguageBeenSelected, isLoading } =
    useSettings();
  return { language, setLanguage, hasLanguageBeenSelected, isLoading };
}
