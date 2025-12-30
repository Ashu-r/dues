import AsyncStorage from '@react-native-async-storage/async-storage';
import logger from './logger';

export interface CurrencyConfig {
  code: string;
  symbol: string;
  name: string;
}

export const CURRENCIES: CurrencyConfig[] = [
  // Tier 1: Largest app markets globally
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  // Tier 2: High smartphone adoption + informal lending culture
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  // Tier 3: Developed markets with high app usage
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
  // Tier 4: Gulf region (large expat populations)
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham' },
  { code: 'SAR', symbol: '﷼', name: 'Saudi Riyal' },
  // Tier 5: Southeast Asia (growing markets)
  { code: 'MYR', symbol: 'RM', name: 'Malaysian Ringgit' },
  { code: 'THB', symbol: '฿', name: 'Thai Baht' },
  // Tier 6: South Asia (growing Android markets)
  { code: 'PKR', symbol: '₨', name: 'Pakistani Rupee' },
  { code: 'BDT', symbol: '৳', name: 'Bangladeshi Taka' },
  { code: 'NPR', symbol: 'रू', name: 'Nepalese Rupee' },
  { code: 'LKR', symbol: 'Rs', name: 'Sri Lankan Rupee' },
];

const CURRENCY_KEY = '@dues_currency';
const CURRENCY_SELECTED_KEY = '@dues_currency_selected';

export const DEFAULT_CURRENCY: CurrencyConfig = CURRENCIES[0]; // INR

export const getCurrency = async (): Promise<CurrencyConfig> => {
  try {
    const stored = await AsyncStorage.getItem(CURRENCY_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);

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

export const setCurrency = async (currency: CurrencyConfig): Promise<void> => {
  try {
    await AsyncStorage.setItem(CURRENCY_KEY, JSON.stringify(currency));
    await AsyncStorage.setItem(CURRENCY_SELECTED_KEY, 'true');
  } catch (error) {
    logger.warn('Failed to save currency preference:', error);
  }
};

export const hasSelectedCurrency = async (): Promise<boolean> => {
  try {
    const selected = await AsyncStorage.getItem(CURRENCY_SELECTED_KEY);
    return selected === 'true';
  } catch (error) {
    logger.warn('Failed to check currency selection:', error);
    return false;
  }
};

export const formatCurrency = (
  amount: number,
  currency: CurrencyConfig,
): string => {
  // Amounts are stored in smallest unit (paise/cents), convert to main unit
  const mainUnit = amount / 100;
  return `${currency.symbol}${mainUnit.toFixed(2)}`;
};

export type ThemePreference = 'light' | 'dark' | 'system';

const THEME_KEY = '@dues_theme';

export const DEFAULT_THEME: ThemePreference = 'system';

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

export const setTheme = async (theme: ThemePreference): Promise<void> => {
  try {
    await AsyncStorage.setItem(THEME_KEY, theme);
  } catch (error) {
    logger.warn('Failed to save theme preference:', error);
  }
};

// Language preferences
export type LanguageCode = 'en' | 'hi' | 'mr';

const LANGUAGE_KEY = '@dues_language';
const LANGUAGE_SELECTED_KEY = '@dues_language_selected';

export const DEFAULT_LANGUAGE: LanguageCode = 'en';

export const getLanguage = async (): Promise<LanguageCode> => {
  try {
    const stored = await AsyncStorage.getItem(LANGUAGE_KEY);
    if (stored && ['en', 'hi', 'mr'].includes(stored)) {
      return stored as LanguageCode;
    }
    return DEFAULT_LANGUAGE;
  } catch (error) {
    logger.warn('Failed to load language preference:', error);
    return DEFAULT_LANGUAGE;
  }
};

export const setLanguage = async (language: LanguageCode): Promise<void> => {
  try {
    await AsyncStorage.setItem(LANGUAGE_KEY, language);
    await AsyncStorage.setItem(LANGUAGE_SELECTED_KEY, 'true');
  } catch (error) {
    logger.warn('Failed to save language preference:', error);
  }
};

export const hasSelectedLanguage = async (): Promise<boolean> => {
  try {
    const selected = await AsyncStorage.getItem(LANGUAGE_SELECTED_KEY);
    return selected === 'true';
  } catch (error) {
    logger.warn('Failed to check language selection:', error);
    return false;
  }
};
