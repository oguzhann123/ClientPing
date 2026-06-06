import { parsePhoneNumberFromString } from "libphonenumber-js";
import type { CountryCode } from "libphonenumber-js";
import { normalizePhoneCountry } from "@/lib/phone/countries";

const invisibleMarksPattern = /[\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;
const unicodeSpacePattern = /[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g;

export const phoneValidationMessage =
  "Enter a valid phone number for the selected country.";

export function cleanPhoneInput(value: string): string {
  return value
    .replace(invisibleMarksPattern, "")
    .replace(unicodeSpacePattern, " ")
    .trim()
    .replace(/\s+/g, " ");
}

export function normalizePhoneToE164({
  value,
  country,
}: {
  value: unknown;
  country?: unknown;
}): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const cleaned = cleanPhoneInput(value);

  if (!cleaned) {
    return null;
  }

  const selectedCountry = normalizePhoneCountry(country);
  const phoneNumber = parsePhoneNumberFromString(cleaned, selectedCountry);

  if (!phoneNumber?.isValid()) {
    return null;
  }

  return phoneNumber.number;
}

export function normalizeOptionalPhoneToE164({
  value,
  country,
}: {
  value: unknown;
  country?: unknown;
}): string | null {
  if (typeof value !== "string" || cleanPhoneInput(value).length === 0) {
    return null;
  }

  return normalizePhoneToE164({ value, country });
}

export function countryCodeFromE164(value: string | null | undefined): CountryCode {
  if (!value) {
    return normalizePhoneCountry(null);
  }

  const parsed = parsePhoneNumberFromString(value);

  return normalizePhoneCountry(parsed?.country);
}

export function localPhoneFromValue(value: string | null | undefined): string {
  if (!value) {
    return "";
  }

  const parsed = parsePhoneNumberFromString(value);

  return parsed?.nationalNumber ?? cleanPhoneInput(value);
}

export function e164ToWhatsAppPhone(value: string | null | undefined): string | null {
  const normalized = normalizePhoneToE164({ value, country: undefined });

  return normalized ? normalized.replace(/^\+/, "") : null;
}
