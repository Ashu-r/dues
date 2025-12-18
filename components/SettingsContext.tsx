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
  /** Current currency configuration */
  currency: CurrencyConfig;
  /** Update the currency preference */
  setCurrency: (currency: CurrencyConfig) => Promise<void>;
  /** Current theme preference */
  theme: ThemePreference;
  /** Update the theme preference */
  setTheme: (theme: ThemePreference) => Promise<void>;
  /** Whether settings are still loading */
  isLoading: boolean;
}

const SettingsContext = createContext<SettingsContextType | undefined>(
  undefined,
);

/**
 * Applies the theme preference to the app using React Native's Appearance API.
 * 'system' means we let the device decide (null resets to system default).
 */
function applyTheme(theme: ThemePreference): void {
  if (theme === 'system') {
    // Reset to system default
    Appearance.setColorScheme(null);
  } else {
    Appearance.setColorScheme(theme);
  }
}

/**
 * Provider component for app settings.
 * Wraps the app to provide settings context to all components.
 * Consolidates all user preferences in one place for easy management.
 */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] =
    useState<CurrencyConfig>(DEFAULT_CURRENCY);
  const [theme, setThemeState] = useState<ThemePreference>(DEFAULT_THEME);
  const [isLoading, setIsLoading] = useState(true);

  // Load all saved settings on mount and apply theme
  useEffect(() => {
    const loadSettings = async () => {
      const [savedCurrency, savedTheme] = await Promise.all([
        getCurrency(),
        getTheme(),
      ]);
      setCurrencyState(savedCurrency);
      setThemeState(savedTheme);

      // Apply the saved theme preference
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

/**
 * Hook to access app settings.
 * Must be used within a SettingsProvider.
 */
export function useSettings(): SettingsContextType {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}

/**
 * Convenience hook to access just the currency setting.
 * @returns The current currency config and setter function.
 */
export function useCurrency() {
  const { currency, setCurrency, isLoading } = useSettings();
  return { currency, setCurrency, isLoading };
}

/**
 * Convenience hook to access just the theme setting.
 * @returns The current theme preference and setter function.
 */
export function useTheme() {
  const { theme, setTheme, isLoading } = useSettings();
  return { theme, setTheme, isLoading };
}
