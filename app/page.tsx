import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";

const promises = [
  "Online bookings from one shareable link",
  "Staff schedules that are easy to check",
  "WhatsApp confirmations and reminders",
  "Google Calendar links for every booking",
];

const setupSteps = [
  "Add your shop details",
  "Add staff and services",
  "Share your booking link",
];

export default function LandingPage() {
  return (
    <main>
      <section className="bg-paper px-4 py-6 md:px-8">
        <nav className="mx-auto flex max-w-6xl items-center justify-between">
          <span className="text-xl font-bold text-ink">ClientPing</span>
          <ButtonLink href="/sign-in" variant="secondary">
            View booking demo
          </ButtonLink>
        </nav>

        <div className="mx-auto grid max-w-6xl gap-10 py-14 md:grid-cols-[1.05fr_0.95fr] md:items-center md:py-20">
          <div>
            <Badge tone="green">14-day free trial</Badge>
            <h1 className="mt-5 max-w-3xl text-4xl font-bold leading-tight text-ink md:text-6xl">
              Simple bookings and reminders for local service businesses.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-[#58645d]">
              ClientPing helps salons, barbers, beauty studios, and small local
              shops take appointments online, manage staff schedules, and remind
              customers through WhatsApp.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/sign-up">Start free trial</ButtonLink>
              <ButtonLink href="/sign-in" variant="secondary">
                View booking demo
              </ButtonLink>
            </div>
            <p className="mt-4 text-sm text-[#68716b]">
              One plan: 14 days free, then €29/month.
            </p>
          </div>

          <Card className="shadow-soft">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <div>
                <p className="text-sm font-semibold text-[#68716b]">
                  Today at Bella Studio
                </p>
                <p className="text-2xl font-bold text-ink">6 appointments</p>
              </div>
              <Badge tone="blue">Booking link live</Badge>
            </div>
            <div className="mt-5 space-y-3">
              {[
                ["10:00", "Haircut with Elena"],
                ["13:30", "Color refresh with Nora"],
                ["16:00", "Blow dry with Elena"],
              ].map(([time, label]) => (
                <div
                  className="flex items-center justify-between rounded-md bg-paper p-3"
                  key={time}
                >
                  <span className="font-semibold text-ink">{time}</span>
                  <span className="text-sm text-[#58645d]">{label}</span>
                </div>
              ))}
            </div>
            <div className="mt-5 rounded-md bg-mint p-4 text-sm font-medium text-[#145236]">
              WhatsApp reminders are planned for tomorrow&apos;s bookings.
            </div>
          </Card>
        </div>
      </section>

      <section className="border-y border-line bg-white px-4 py-12 md:px-8">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            description="A practical setup flow for owners who want bookings working quickly, without learning a complex system."
            eyebrow="What it does"
            title="One link for bookings, schedules, and reminders"
          />
          <div className="mt-8 grid gap-4 md:grid-cols-4">
            {promises.map((item) => (
              <Card key={item}>
                <p className="text-base font-semibold leading-6 text-ink">
                  {item}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-paper px-4 py-12 md:px-8">
        <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-2">
          <div>
            <SectionHeading
              description="The MVP stays focused on the jobs owners ask about first: what is my link, who is coming today, and which staff can take bookings?"
              title="Built for salons, barbers, and beauty studios"
            />
            <div className="mt-6 space-y-3">
              {setupSteps.map((step, index) => (
                <div className="flex gap-3" key={step}>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-leaf text-sm font-bold text-white">
                    {index + 1}
                  </span>
                  <p className="pt-1 text-sm font-medium text-[#4e5a52]">
                    {step}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <Card>
            <p className="text-sm font-semibold uppercase tracking-wide text-leaf">
              Pricing
            </p>
            <p className="mt-3 text-4xl font-bold text-ink">€29/month</p>
            <p className="mt-3 text-sm leading-6 text-[#5d665f]">
              Start with a 14-day free trial. One plan only for the MVP, with
              bookings, staff, services, WhatsApp reminders, and calendar links.
            </p>
            <ButtonLink className="mt-6 w-full" href="/sign-up">
              Start free trial
            </ButtonLink>
          </Card>
        </div>
      </section>
    </main>
  );
}
