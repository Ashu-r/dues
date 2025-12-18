import AsyncStorage from '@react-native-async-storage/async-storage';
import logger from './logger';

// Currency configuration
export interface CurrencyConfig {
  code: string;
  symbol: string;
  name: string;
}

export const CURRENCIES: CurrencyConfig[] = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
];

const CURRENCY_KEY = '@dues_currency';

export const DEFAULT_CURRENCY: CurrencyConfig = CURRENCIES[0]; // INR

/**
 * Get the currently saved currency preference
 */
export const getCurrency = async (): Promise<CurrencyConfig> => {
  try {
    const stored = await AsyncStorage.getItem(CURRENCY_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      // Validate that the stored currency is still in our list
      const found = CURRENCIES.find((c) => c.code === parsed.code);
      if (found) {
        return found;
      }
    }
    return DEFAULT_CURRENCY;
  } catch (error) {
    logger.warn('Failed to load currency preference:', error);
    return DEFAULT_CURRENCY;
  }
};

/**
 * Save currency preference
 */
export const setCurrency = async (currency: CurrencyConfig): Promise<void> => {
  try {
    await AsyncStorage.setItem(CURRENCY_KEY, JSON.stringify(currency));
  } catch (error) {
    logger.warn('Failed to save currency preference:', error);
  }
};

/**
 * Format amount with the given currency symbol
 */
export const formatCurrency = (
  amount: number,
  currency: CurrencyConfig,
): string => {
  // Amounts are stored in smallest unit (paise/cents), convert to main unit
  const mainUnit = amount / 100;
  return `${currency.symbol}${mainUnit.toFixed(2)}`;
};

// Theme configuration
export type ThemePreference = 'light' | 'dark' | 'system';

const THEME_KEY = '@dues_theme';

export const DEFAULT_THEME: ThemePreference = 'system';

/**
 * Get the currently saved theme preference
 */
export const getTheme = async (): Promise<ThemePreference> => {
  try {
    const stored = await AsyncStorage.getItem(THEME_KEY);
    if (stored && ['light', 'dark', 'system'].includes(stored)) {
      return stored as ThemePreference;
    }
    return DEFAULT_THEME;
  } catch (error) {
    logger.warn('Failed to load theme preference:', error);
    return DEFAULT_THEME;
  }
};

/**
 * Save theme preference
 */
export const setTheme = async (theme: ThemePreference): Promise<void> => {
  try {
    await AsyncStorage.setItem(THEME_KEY, theme);
  } catch (error) {
    logger.warn('Failed to save theme preference:', error);
  }
};
