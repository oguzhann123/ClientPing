import type { CountryCode } from "libphonenumber-js";

export type SupportedPhoneCountry = {
  iso: CountryCode;
  label: string;
  callingCode: string;
  placeholder: string;
};

export const supportedPhoneCountries = [
  {
    iso: "TR",
    label: "Turkey",
    callingCode: "+90",
    placeholder: "501 609 09 53",
  },
  {
    iso: "PL",
    label: "Poland",
    callingCode: "+48",
    placeholder: "501 123 456",
  },
  {
    iso: "DE",
    label: "Germany",
    callingCode: "+49",
    placeholder: "170 000 0000",
  },
  {
    iso: "GB",
    label: "United Kingdom",
    callingCode: "+44",
    placeholder: "7700 900123",
  },
  {
    iso: "US",
    label: "United States",
    callingCode: "+1",
    placeholder: "415 555 2671",
  },
] as const satisfies readonly SupportedPhoneCountry[];

export const defaultPhoneCountry: CountryCode = "TR";

export function isSupportedPhoneCountry(value: unknown): value is CountryCode {
  return (
    typeof value === "string" &&
    supportedPhoneCountries.some((country) => country.iso === value)
  );
}

export function normalizePhoneCountry(value: unknown): CountryCode {
  return isSupportedPhoneCountry(value) ? value : defaultPhoneCountry;
}

export function getPhoneCountry(value: unknown): SupportedPhoneCountry {
  const country = normalizePhoneCountry(value);

  return (
    supportedPhoneCountries.find((item) => item.iso === country) ??
    supportedPhoneCountries[0]
  );
}
