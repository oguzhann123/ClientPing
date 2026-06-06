type StripeEnv = {
  secretKey: string;
  webhookSecret: string;
  priceId: string;
  appUrl: string;
};

function requireEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} must be set.`);
  }

  return value;
}

function requireAppUrl(): string {
  const value = requireEnv("NEXT_PUBLIC_APP_URL");

  try {
    const url = new URL(value);

    if (url.protocol !== "http:" && url.protocol !== "https:") {
      throw new Error("Invalid protocol.");
    }

    url.pathname = "";
    url.search = "";
    url.hash = "";
    url.username = "";
    url.password = "";

    return url.toString().replace(/\/+$/, "");
  } catch {
    throw new Error("NEXT_PUBLIC_APP_URL must be a valid http or https URL.");
  }
}

export function getStripeEnv(): StripeEnv {
  return {
    secretKey: requireEnv("STRIPE_SECRET_KEY"),
    webhookSecret: requireEnv("STRIPE_WEBHOOK_SECRET"),
    priceId: requireEnv("STRIPE_PRICE_ID"),
    appUrl: requireAppUrl(),
  };
}
