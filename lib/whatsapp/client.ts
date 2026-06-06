import { getWhatsAppEnv } from "@/lib/whatsapp/env";

type WhatsAppSendTemplateInput = {
  phoneNumberId?: string | null;
  accessToken?: string | null;
  payload: unknown;
};

type WhatsAppSendResult = {
  ok: boolean;
  providerMessageId?: string;
  error?: string;
  errorCode?: string;
};

function providerMessageIdFromResponse(value: unknown): string | undefined {
  if (
    typeof value === "object" &&
    value !== null &&
    "messages" in value &&
    Array.isArray(value.messages)
  ) {
    const [message] = value.messages;

    if (
      typeof message === "object" &&
      message !== null &&
      "id" in message &&
      typeof message.id === "string"
    ) {
      return message.id;
    }
  }

  return undefined;
}

export async function sendWhatsAppTemplateMessage({
  phoneNumberId,
  accessToken,
  payload,
}: WhatsAppSendTemplateInput): Promise<WhatsAppSendResult> {
  const env = getWhatsAppEnv();
  const resolvedPhoneNumberId = phoneNumberId ?? env.phoneNumberId;
  const resolvedAccessToken = accessToken ?? env.accessToken;

  if (!resolvedPhoneNumberId || !resolvedAccessToken) {
    return { ok: false, error: "WhatsApp Cloud API is not configured." };
  }

  try {
    const response = await fetch(
      `https://graph.facebook.com/${env.graphApiVersion}/${resolvedPhoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resolvedAccessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      },
    );

    if (!response.ok) {
      return {
        ok: false,
        error: "WhatsApp message could not be sent.",
        errorCode: `HTTP_${response.status}`,
      };
    }

    return {
      ok: true,
      providerMessageId: providerMessageIdFromResponse(await response.json()),
    };
  } catch {
    return { ok: false, error: "WhatsApp message could not be sent." };
  }
}
