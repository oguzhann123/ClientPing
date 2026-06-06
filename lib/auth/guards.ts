import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";

export async function requireUser() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/sign-in");
  }

  return user;
}

export async function requireBusiness() {
  const user = await requireUser();

  if (!user.business) {
    redirect("/onboarding/business");
  }

  return {
    user,
    business: user.business,
  };
}
