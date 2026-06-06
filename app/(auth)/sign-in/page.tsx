import { redirect } from "next/navigation";
import { signInAction } from "@/app/(auth)/actions";
import { AuthForm } from "@/components/auth/auth-form";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { getCurrentUser } from "@/lib/auth/session";

export default async function SignInPage() {
  const user = await getCurrentUser();

  if (user?.business) {
    redirect("/dashboard");
  }

  if (user) {
    redirect("/onboarding/business");
  }

  return (
    <div className="mx-auto max-w-md">
      <SectionHeading
        description="Sign in to manage your booking page and business setup."
        title="Sign in"
      />
      <Card className="mt-6">
        <AuthForm
          action={signInAction}
          buttonLabel="Sign in"
          footerHref="/sign-up"
          footerLabel="Start free trial"
          footerText="New to ClientPing?"
        />
      </Card>
    </div>
  );
}
