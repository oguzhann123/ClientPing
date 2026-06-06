"use server";

import { redirect } from "next/navigation";
import { createSession, clearSession } from "@/lib/auth/session";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { prisma } from "@/lib/prisma";
import { signInSchema, signUpSchema } from "@/lib/validation/auth";

type AuthActionState = {
  error?: string;
};

function readCredentials(formData: FormData) {
  return {
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };
}

export async function signUpAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = signUpSchema.safeParse(readCredentials(formData));

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check your details." };
  }

  try {
    const user = await prisma.user.create({
      data: {
        email: parsed.data.email,
        passwordHash: await hashPassword(parsed.data.password),
      },
      select: { id: true },
    });

    await createSession(user.id);
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return { error: "An account with this email already exists." };
    }

    return { error: "Could not create your account. Try again." };
  }

  redirect("/onboarding/business");
}

export async function signInAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = signInSchema.safeParse(readCredentials(formData));

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check your details." };
  }

  let redirectPath = "/dashboard";

  try {
    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email },
      select: {
        id: true,
        passwordHash: true,
        business: { select: { id: true } },
      },
    });

    if (
      !user ||
      !(await verifyPassword(parsed.data.password, user.passwordHash))
    ) {
      return { error: "Email or password is incorrect." };
    }

    await createSession(user.id);

    if (!user.business) {
      redirectPath = "/onboarding/business";
    }
  } catch {
    return { error: "Could not sign you in. Try again." };
  }

  redirect(redirectPath);
}

export async function signOutAction(): Promise<void> {
  await clearSession();
  redirect("/");
}
