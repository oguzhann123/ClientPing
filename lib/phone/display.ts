import { parsePhoneNumberFromString } from "libphonenumber-js";

export function formatPhoneForDisplay(value: string | null | undefined): string {
  if (!value) {
    return "";
  }

  return parsePhoneNumberFromString(value)?.formatInternational() ?? value;
}
