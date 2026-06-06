import { prisma } from "@/lib/prisma";

type EnvGroup = Record<string, boolean>;

export type EnvironmentReadiness = {
  core: EnvGroup;
  stripe: EnvGroup;
  whatsapp: EnvGroup;
  jobs: EnvGroup;
};

const requiredEnv = {
  core: ["DATABASE_URL", "DIRECT_URL", "AUTH_SECRET", "NEXT_PUBLIC_APP_URL"],
  stripe: ["STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET", "STRIPE_PRICE_ID"],
  whatsapp: [
    "WHATSAPP_GRAPH_API_VERSION",
    "WHATSAPP_VERIFY_TOKEN",
    "WHATSAPP_ACCESS_TOKEN",
    "WHATSAPP_PHONE_NUMBER_ID",
  ],
  jobs: ["CRON_SECRET"],
} as const;

function hasEnv(name: string): boolean {
  return Boolean(process.env[name]?.trim());
}

function groupReadiness(names: readonly string[]): EnvGroup {
  return Object.fromEntries(names.map((name) => [name, hasEnv(name)]));
}

export function getEnvironmentReadiness(): EnvironmentReadiness {
  return {
    core: groupReadiness(requiredEnv.core),
    stripe: groupReadiness(requiredEnv.stripe),
    whatsapp: groupReadiness(requiredEnv.whatsapp),
    jobs: groupReadiness(requiredEnv.jobs),
  };
}

export function allValuesTrue(group: EnvGroup): boolean {
  return Object.values(group).every(Boolean);
}

export async function checkDatabaseReadiness(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch {
    return false;
  }
}
