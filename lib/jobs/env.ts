function optionalEnv(name: string): string | null {
  const value = process.env[name]?.trim();

  return value ? value : null;
}

export function getCronSecret(): string | null {
  return optionalEnv("CRON_SECRET");
}

export function isValidCronAuthorization(authorization: string | null): boolean {
  const cronSecret = getCronSecret();

  if (!cronSecret || !authorization) {
    return false;
  }

  return authorization === `Bearer ${cronSecret}`;
}
