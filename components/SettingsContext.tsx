import {
  CurrencyConfig,
  DEFAULT_CURRENCY,
  DEFAULT_THEME,
  getCurrency,
  getTheme,
  setCurrency as saveCurrency,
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
  theme: ThemePreference;
  setTheme: (theme: ThemePreference) => Promise<void>;
  isLoading: boolean;
}

const SettingsContext = createContext<SettingsContextType | undefined>(
  undefined,
);

// null resets to system default
function applyTheme(theme: ThemePreference): void {
  Appearance.setColorScheme(theme === 'system' ? null : theme);
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] =
    useState<CurrencyConfig>(DEFAULT_CURRENCY);
  const [theme, setThemeState] = useState<ThemePreference>(DEFAULT_THEME);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadSettings = async () => {
      const [savedCurrency, savedTheme] = await Promise.all([
        getCurrency(),
        getTheme(),
      ]);
      setCurrencyState(savedCurrency);
      setThemeState(savedTheme);

      applyTheme(savedTheme);

      setIsLoading(false);
    };
    loadSettings();
  }, []);

  const setCurrency = useCallback(async (newCurrency: CurrencyConfig) => {
    await saveCurrency(newCurrency);
    setCurrencyState(newCurrency);
  }, []);

  const setTheme = useCallback(async (newTheme: ThemePreference) => {
    await saveTheme(newTheme);
    setThemeState(newTheme);
    applyTheme(newTheme);
  }, []);

  return (
    <SettingsContext.Provider
      value={{ currency, setCurrency, theme, setTheme, isLoading }}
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
  const { currency, setCurrency, isLoading } = useSettings();
  return { currency, setCurrency, isLoading };
}

export function useTheme() {
  const { theme, setTheme, isLoading } = useSettings();
  return { theme, setTheme, isLoading };
}
