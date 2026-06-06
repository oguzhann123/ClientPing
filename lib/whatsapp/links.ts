import { e164ToWhatsAppPhone } from "@/lib/phone/normalize";

export function normalizeWhatsAppPhone(value: string | null | undefined): string | null {
  return e164ToWhatsAppPhone(value);
}

export function buildWhatsAppLink({
  phone,
  message,
}: {
  phone: string | null | undefined;
  message: string;
}): string | null {
  const normalizedPhone = normalizeWhatsAppPhone(phone);

  if (!normalizedPhone) {
    return null;
  }

  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
}
