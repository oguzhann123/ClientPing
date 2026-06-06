"use client";

import { useState } from "react";
import type { CountryCode } from "libphonenumber-js";
import {
  defaultPhoneCountry,
  getPhoneCountry,
  supportedPhoneCountries,
} from "@/lib/phone/countries";
import { countryCodeFromE164, localPhoneFromValue } from "@/lib/phone/normalize";

type PhoneInputProps = {
  id: string;
  label: string;
  name?: string;
  countryName?: string;
  defaultValue?: string | null;
  required?: boolean;
  helpText?: string;
};

const inputClass =
  "min-h-11 w-full rounded-r-md border border-l-0 border-line bg-white px-3 text-sm outline-none focus:border-leaf";

export function PhoneInput({
  id,
  label,
  name = "phone",
  countryName = "phoneCountry",
  defaultValue,
  required = false,
  helpText,
}: PhoneInputProps) {
  const initialCountry = defaultValue
    ? countryCodeFromE164(defaultValue)
    : defaultPhoneCountry;
  const [selectedCountry, setSelectedCountry] =
    useState<CountryCode>(initialCountry);
  const selectedCountryData = getPhoneCountry(selectedCountry);

  return (
    <div>
      <label className="text-sm font-semibold text-ink" htmlFor={id}>
        {label}
      </label>
      <div className="mt-2 flex">
        <select
          aria-label={`${label} country`}
          className="min-h-11 max-w-[9.5rem] rounded-l-md border border-line bg-paper px-2 text-sm outline-none focus:border-leaf"
          defaultValue={selectedCountry}
          name={countryName}
          onChange={(event) => setSelectedCountry(event.target.value as CountryCode)}
        >
          {supportedPhoneCountries.map((country) => (
            <option key={country.iso} value={country.iso}>
              {country.label} {country.callingCode}
            </option>
          ))}
        </select>
        <input
          autoComplete="tel-national"
          className={inputClass}
          defaultValue={localPhoneFromValue(defaultValue)}
          id={id}
          name={name}
          placeholder={selectedCountryData.placeholder}
          required={required}
          type="tel"
        />
      </div>
      {helpText ? (
        <p className="mt-2 text-xs text-[#68716b]">{helpText}</p>
      ) : null}
    </div>
  );
}
