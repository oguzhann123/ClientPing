import { redirect } from "next/navigation";
import { signUpAction } from "@/app/(auth)/actions";
import { AuthForm } from "@/components/auth/auth-form";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { getCurrentUser } from "@/lib/auth/session";

export default async function SignUpPage() {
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
        description="Create your owner account, then add your business details."
        title="Start your free trial"
      />
      <Card className="mt-6">
        <AuthForm
          action={signUpAction}
          buttonLabel="Create account"
          footerHref="/sign-in"
          footerLabel="Sign in"
          footerText="Already have an account?"
        />
      </Card>
    </div>
  );
}
