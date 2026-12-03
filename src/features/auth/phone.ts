import { parsePhoneNumberFromString, type CountryCode as PhoneCountryCode } from 'libphonenumber-js';
import type { Country, CountryCode } from 'react-native-country-picker-modal';

/** The country selected in the phone field: ISO code plus its calling code. */
export interface SelectedCountry {
  code: CountryCode;
  callingCode: string;
}

/** Sondhan is Bangladesh-first, so BD is the default selection. */
export const DEFAULT_COUNTRY: SelectedCountry = {
  code: 'BD',
  callingCode: '880',
};

export function toSelectedCountry(country: Country): SelectedCountry {
  return {
    code: country.cca2,
    callingCode: country.callingCode[0] ?? '',
  };
}

/** `+880`, used as the visible prefix next to the flag. */
export function formatCallingCode(country: SelectedCountry): string {
  return country.callingCode ? `+${country.callingCode}` : '';
}

/**
 * Converts a locally typed number (e.g. `01712-345678`) to E.164 using the
 * selected country, while still accepting fully international input.
 */
export function toE164(
  nationalNumber: string,
  countryCode: CountryCode,
): string | undefined {
  const value = nationalNumber.trim();
  if (!value) {
    return undefined;
  }

  return parsePhoneNumberFromString(value, countryCode as PhoneCountryCode)?.number;
}

/** True when the number is valid for the selected country. */
export function isValidPhoneNumber(
  nationalNumber: string,
  countryCode: CountryCode,
): boolean {
  const value = nationalNumber.trim();
  if (!value) {
    return false;
  }

  return parsePhoneNumberFromString(value, countryCode as PhoneCountryCode)?.isValid() ?? false;
}

/** Placeholder matching the selected country's common local format. */
export function getPhonePlaceholder(countryCode: CountryCode): string {
  return countryCode === 'BD' ? '1712-345678' : 'Phone number';
}
