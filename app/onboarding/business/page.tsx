import { redirect } from "next/navigation";
import { BusinessForm } from "@/components/onboarding/business-form";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { requireUser } from "@/lib/auth/guards";

export default async function BusinessOnboardingPage() {
  const user = await requireUser();

  if (user.business) {
    redirect("/dashboard");
  }

  return (
    <main className="min-h-screen bg-paper px-4 py-10">
      <div className="mx-auto max-w-xl">
        <SectionHeading
          description="Add the basic details customers need to book with you. You can keep refining the setup later."
          title="Set up your business"
        />
        <Card className="mt-6">
          <BusinessForm />
        </Card>
      </div>
    </main>
  );
}
