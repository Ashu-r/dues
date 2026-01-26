import * as ct from 'countries-and-timezones';
import countryToCurrency from 'country-to-currency';
import { getCalendars } from 'expo-localization';
import { CURRENCIES, CurrencyConfig, DEFAULT_CURRENCY } from './settings';

let cachedDeviceCountryCode: string | undefined;

/**
 * Gets the device's region/country code.
 * Prioritizes Timezone (physical location) over Locale (language setting).
 */
export function getDeviceCountryCode(): string | undefined {
  if (cachedDeviceCountryCode) {
    return cachedDeviceCountryCode;
  }

  const calendars = getCalendars();
  const timeZone = calendars?.[0]?.timeZone;

  if (timeZone) {
    const country = ct.getCountryForTimezone(timeZone);
    if (country) {
      cachedDeviceCountryCode = country.id;
      return cachedDeviceCountryCode;
    }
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
  const currency = (countryToCurrency as Record<string, string>)[
    countryCode.toUpperCase()
  ];
  return currency || 'USD';
}

/**
 * Gets the recommended currency config based on the device's country.
 * Falls back to DEFAULT_CURRENCY if no match is found.
 */
export function getDeviceCountryCurrency(): CurrencyConfig {
  const countryCode = getDeviceCountryCode();
  const currencyCode = getCurrencyCodeForCountry(countryCode);
  return CURRENCIES.find((c) => c.code === currencyCode) ?? DEFAULT_CURRENCY;
}

/**
 * Checks if a currency is the device's country currency.
 */
export function isDeviceCountryCurrency(currency: CurrencyConfig): boolean {
  return currency.code === getDeviceCountryCurrency().code;
}
