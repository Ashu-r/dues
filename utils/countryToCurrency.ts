import { getLocales } from 'expo-localization';
import { CURRENCIES, CurrencyConfig, DEFAULT_CURRENCY } from './settings';

/**
 * Maps ISO 3166-1 alpha-2 country codes to their primary currency codes.
 * This covers the most common countries; defaults to USD for unlisted ones.
 */
const COUNTRY_TO_CURRENCY: Record<string, string> = {
  // Asia
  IN: 'INR', // India
  JP: 'JPY', // Japan
  SG: 'SGD', // Singapore
  AE: 'AED', // UAE
  SA: 'SAR', // Saudi Arabia
  QA: 'QAR', // Qatar
  KW: 'KWD', // Kuwait
  BH: 'BHD', // Bahrain
  OM: 'OMR', // Oman
  PK: 'PKR', // Pakistan
  BD: 'BDT', // Bangladesh
  NP: 'NPR', // Nepal
  LK: 'LKR', // Sri Lanka
  MY: 'MYR', // Malaysia
  TH: 'THB', // Thailand
  ID: 'IDR', // Indonesia
  PH: 'PHP', // Philippines
  VN: 'VND', // Vietnam
  CN: 'CNY', // China
  HK: 'HKD', // Hong Kong
  TW: 'TWD', // Taiwan
  KR: 'KRW', // South Korea

  // Europe
  GB: 'GBP', // United Kingdom
  DE: 'EUR', // Germany
  FR: 'EUR', // France
  IT: 'EUR', // Italy
  ES: 'EUR', // Spain
  PT: 'EUR', // Portugal
  NL: 'EUR', // Netherlands
  BE: 'EUR', // Belgium
  AT: 'EUR', // Austria
  IE: 'EUR', // Ireland
  FI: 'EUR', // Finland
  GR: 'EUR', // Greece
  CH: 'CHF', // Switzerland
  SE: 'SEK', // Sweden
  NO: 'NOK', // Norway
  DK: 'DKK', // Denmark
  PL: 'PLN', // Poland
  CZ: 'CZK', // Czech Republic
  RU: 'RUB', // Russia

  // Americas
  US: 'USD', // United States
  CA: 'CAD', // Canada
  MX: 'MXN', // Mexico
  BR: 'BRL', // Brazil
  AR: 'ARS', // Argentina
  CO: 'COP', // Colombia
  CL: 'CLP', // Chile
  PE: 'PEN', // Peru

  // Oceania
  AU: 'AUD', // Australia
  NZ: 'NZD', // New Zealand

  // Africa
  ZA: 'ZAR', // South Africa
  EG: 'EGP', // Egypt
  NG: 'NGN', // Nigeria
  KE: 'KES', // Kenya
};

/**
 * Gets the device's region/country code from system settings.
 * Returns undefined if not available.
 */
export function getDeviceCountryCode(): string | undefined {
  const locales = getLocales();
  if (locales.length > 0) {
    return locales[0].regionCode ?? undefined;
  }
  return undefined;
}

/**
 * Gets the currency code associated with a country code.
 * Returns 'USD' if the country is not mapped.
 */
export function getCurrencyCodeForCountry(
  countryCode: string | undefined,
): string {
  if (!countryCode) return 'USD';
  return COUNTRY_TO_CURRENCY[countryCode.toUpperCase()] ?? 'USD';
}

/**
 * Gets the recommended currency config based on the device's country.
 * Falls back to DEFAULT_CURRENCY if no match is found.
 */
export function getDeviceCountryCurrency(): CurrencyConfig {
  const countryCode = getDeviceCountryCode();
  const currencyCode = getCurrencyCodeForCountry(countryCode);

  const found = CURRENCIES.find((c) => c.code === currencyCode);
  return found ?? DEFAULT_CURRENCY;
}

/**
 * Checks if a currency is the device's country currency.
 */
export function isDeviceCountryCurrency(currency: CurrencyConfig): boolean {
  const deviceCurrency = getDeviceCountryCurrency();
  return currency.code === deviceCurrency.code;
}
