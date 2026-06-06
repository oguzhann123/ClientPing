type WhatsAppEnv = {
  graphApiVersion: string;
  verifyToken: string | null;
  accessToken: string | null;
  phoneNumberId: string | null;
};

function optionalEnv(name: string): string | null {
  const value = process.env[name]?.trim();

  return value ? value : null;
}

export function getWhatsAppEnv(): WhatsAppEnv {
  return {
    graphApiVersion: optionalEnv("WHATSAPP_GRAPH_API_VERSION") ?? "v20.0",
    verifyToken: optionalEnv("WHATSAPP_VERIFY_TOKEN"),
    accessToken: optionalEnv("WHATSAPP_ACCESS_TOKEN"),
    phoneNumberId: optionalEnv("WHATSAPP_PHONE_NUMBER_ID"),
  };
}

export function isWhatsAppCloudApiConfigured(): boolean {
  const env = getWhatsAppEnv();

  return Boolean(env.accessToken && env.phoneNumberId);
}
