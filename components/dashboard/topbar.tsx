import { signOutAction } from "@/app/(auth)/actions";
import { ButtonLink } from "@/components/ui/button";

type TopbarProps = {
  businessName: string;
};

export function Topbar({ businessName }: TopbarProps) {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-paper/95 px-4 py-4 backdrop-blur md:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#68716b]">{businessName}</p>
          <h1 className="text-xl font-bold text-ink">Owner dashboard</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <ButtonLink href="/dashboard/booking-page" variant="secondary">
            View booking link
          </ButtonLink>
          <ButtonLink href="/dashboard/appointments">New appointment</ButtonLink>
          <form action={signOutAction} className="lg:hidden">
            <button
              className="inline-flex min-h-11 items-center justify-center rounded-md border border-line bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:border-leaf"
              type="submit"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
