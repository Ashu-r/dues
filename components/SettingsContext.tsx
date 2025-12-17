import {
  CurrencyConfig,
  DEFAULT_CURRENCY,
  getCurrency,
  setCurrency as saveCurrency,
} from '@/utils/settings';
import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

interface SettingsContextType {
  /** Current currency configuration */
  currency: CurrencyConfig;
  /** Update the currency preference */
  setCurrency: (currency: CurrencyConfig) => Promise<void>;
  /** Whether settings are still loading */
  isLoading: boolean;
  // Future settings can be added here:
  // theme: 'light' | 'dark' | 'system';
  // setTheme: (theme: 'light' | 'dark' | 'system') => Promise<void>;
  // notifications: boolean;
  // setNotifications: (enabled: boolean) => Promise<void>;
}

const SettingsContext = createContext<SettingsContextType | undefined>(
  undefined,
);

/**
 * Provider component for app settings.
 * Wraps the app to provide settings context to all components.
 * Consolidates all user preferences in one place for easy management.
 */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] =
    useState<CurrencyConfig>(DEFAULT_CURRENCY);
  const [isLoading, setIsLoading] = useState(true);

  // Load all saved settings on mount
  useEffect(() => {
    const loadSettings = async () => {
      const [savedCurrency] = await Promise.all([
        getCurrency(),
        // Add more settings to load here in the future:
        // getTheme(),
        // getNotifications(),
      ]);
      setCurrencyState(savedCurrency);
      setIsLoading(false);
    };
    loadSettings();
  }, []);

  const setCurrency = useCallback(async (newCurrency: CurrencyConfig) => {
    await saveCurrency(newCurrency);
    setCurrencyState(newCurrency);
  }, []);

  return (
    <SettingsContext.Provider value={{ currency, setCurrency, isLoading }}>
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
