import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionHeading } from "@/components/ui/section-heading";
import { requireBusiness } from "@/lib/auth/guards";
import { getBusinessClients } from "@/lib/dashboard/clients";
import { formatDateInTimeZone } from "@/lib/time/datetime";

type ClientsPageProps = {
  searchParams?: Promise<{ q?: string }>;
};

export default async function ClientsPage({ searchParams }: ClientsPageProps) {
  const { business } = await requireBusiness();
  const params = (await searchParams) ?? {};
  const query = params.q?.trim() ?? "";
  const clients = await getBusinessClients({
    businessId: business.id,
    query,
  });
  const now = new Date();

  return (
    <div className="space-y-6">
      <SectionHeading
        description="A simple customer list from public bookings."
        title="Clients"
      />

      <Card>
        <form className="flex flex-col gap-3 sm:flex-row" method="get">
          <input
            className="min-h-11 flex-1 rounded-md border border-line bg-white px-3 text-sm outline-none focus:border-leaf"
            defaultValue={query}
            name="q"
            placeholder="Search by name or phone"
            type="search"
          />
          <Button type="submit" variant="secondary">
            Search
          </Button>
        </form>
      </Card>

      {clients.length === 0 ? (
        <EmptyState
          description="Customers are added automatically when they book through your public booking link."
          title="No clients found"
        />
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="text-[#68716b]">
                <tr className="border-b border-line">
                  <th className="py-3 pr-4 font-semibold">Name</th>
                  <th className="py-3 pr-4 font-semibold">Phone</th>
                  <th className="py-3 pr-4 font-semibold">Email</th>
                  <th className="py-3 pr-4 font-semibold">Appointments</th>
                  <th className="py-3 pr-4 font-semibold">Last visit</th>
                  <th className="py-3 pr-4 font-semibold">Next visit</th>
                </tr>
              </thead>
              <tbody>
                {clients.map((client) => {
                  const nonCanceledAppointments = client.appointments.filter(
                    (appointment) => appointment.status !== "CANCELED",
                  );
                  const lastAppointment =
                    nonCanceledAppointments
                      .filter((appointment) => appointment.startsAt < now)
                      .at(-1)?.startsAt ?? null;
                  const nextAppointment =
                    nonCanceledAppointments.find(
                      (appointment) => appointment.startsAt >= now,
                    )?.startsAt ?? null;

                  return (
                    <tr className="border-b border-line" key={client.id}>
                      <td className="py-3 pr-4 font-semibold text-ink">
                        {client.name}
                      </td>
                      <td className="py-3 pr-4">{client.phone}</td>
                      <td className="py-3 pr-4">{client.email ?? "None"}</td>
                      <td className="py-3 pr-4">
                        {nonCanceledAppointments.length}
                      </td>
                      <td className="py-3 pr-4">
                        {formatDateInTimeZone(lastAppointment, business.timezone)}
                      </td>
                      <td className="py-3 pr-4">
                        {formatDateInTimeZone(nextAppointment, business.timezone)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
