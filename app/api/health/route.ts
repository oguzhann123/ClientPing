import { NextResponse } from "next/server";
import {
  allValuesTrue,
  checkDatabaseReadiness,
  getEnvironmentReadiness,
} from "@/lib/env/readiness";
import { isValidCronAuthorization } from "@/lib/jobs/env";

export const runtime = "nodejs";

export async function GET(request: Request) {
  if (!isValidCronAuthorization(request.headers.get("authorization"))) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const env = getEnvironmentReadiness();
  const database = await checkDatabaseReadiness();
  const coreReady = allValuesTrue(env.core);

  return NextResponse.json({
    ok: coreReady && database,
    database,
    env,
  });
}
