import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionHeading } from "@/components/ui/section-heading";
import { ServiceForm } from "@/components/dashboard/service-form";
import {
  assignStaffToServiceAction,
  deactivateServiceAction,
  removeStaffFromServiceAction,
  updateServiceAction,
} from "@/app/dashboard/services/actions";
import { requireBusiness } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";

const inputClass =
  "mt-2 min-h-11 w-full rounded-md border border-line bg-white px-3 text-sm outline-none focus:border-leaf";

function formatPrice(priceCents: number | null, currency: string): string {
  if (priceCents === null) {
    return "Not set";
  }

  return new Intl.NumberFormat("en", {
    currency,
    style: "currency",
  }).format(priceCents / 100);
}

function priceInputValue(priceCents: number | null): string {
  if (priceCents === null) {
    return "";
  }

  return (priceCents / 100).toFixed(2);
}

export default async function ServicesPage() {
  const { user, business } = await requireBusiness();
  const ownedBusiness = await prisma.business.findFirst({
    where: { id: business.id, ownerId: user.id },
    select: {
      staff: {
        where: { isActive: true },
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
        },
      },
      services: {
        orderBy: [{ isActive: "desc" }, { name: "asc" }],
        select: {
          id: true,
          name: true,
          description: true,
          durationMinutes: true,
          priceCents: true,
          currency: true,
          isActive: true,
          staff: {
            select: {
              staff: {
                select: {
                  id: true,
                  name: true,
                  isActive: true,
                },
              },
            },
            orderBy: { staff: { name: "asc" } },
          },
        },
      },
    },
  });

  if (!ownedBusiness) {
    return null;
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        description="Add the services customers will choose from when public booking is added later."
        title="Services"
      />

      <Card>
        <h2 className="text-lg font-bold text-ink">Add your first service</h2>
        <p className="mt-2 text-sm leading-6 text-[#5d665f]">
          Add the name, duration, and price customers will understand.
        </p>
        <div className="mt-5">
          <ServiceForm />
        </div>
      </Card>

      {ownedBusiness.services.length === 0 ? (
        <EmptyState
          description="Add services such as Haircut, Beard Trim, Manicure, or Lash Fill. Then assign staff so customers can book the right person later."
          title="Add your first service"
        />
      ) : (
        <div className="grid gap-4">
          {ownedBusiness.services.map((service) => {
            const assignedStaffIds = new Set(
              service.staff.map(({ staff }) => staff.id),
            );
            const unassignedStaff = ownedBusiness.staff.filter(
              (staff) => !assignedStaffIds.has(staff.id),
            );

            return (
              <Card key={service.id}>
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-lg font-bold text-ink">
                        {service.name}
                      </h2>
                      <Badge tone={service.isActive ? "green" : "gray"}>
                        {service.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <p className="mt-2 text-sm text-[#5d665f]">
                      {service.durationMinutes} min ·{" "}
                      {formatPrice(service.priceCents, service.currency)}
                    </p>
                    {service.description ? (
                      <p className="mt-2 text-sm text-[#5d665f]">
                        {service.description}
                      </p>
                    ) : null}
                  </div>
                  {service.isActive ? (
                    <form action={deactivateServiceAction}>
                      <input
                        name="serviceId"
                        type="hidden"
                        value={service.id}
                      />
                      <Button type="submit" variant="secondary">
                        Deactivate
                      </Button>
                    </form>
                  ) : null}
                </div>

                <form
                  action={updateServiceAction}
                  className="mt-5 grid gap-4 md:grid-cols-2"
                >
                  <input name="serviceId" type="hidden" value={service.id} />
                  <input name="currency" type="hidden" value="EUR" />
                  <div>
                    <label
                      className="text-sm font-semibold text-ink"
                      htmlFor={`service-name-${service.id}`}
                    >
                      Service name
                    </label>
                    <input
                      className={inputClass}
                      defaultValue={service.name}
                      id={`service-name-${service.id}`}
                      name="name"
                      required
                      type="text"
                    />
                  </div>
                  <div>
                    <label
                      className="text-sm font-semibold text-ink"
                      htmlFor={`service-duration-${service.id}`}
                    >
                      Duration
                    </label>
                    <input
                      className={inputClass}
                      defaultValue={service.durationMinutes}
                      id={`service-duration-${service.id}`}
                      min={5}
                      name="durationMinutes"
                      required
                      step={5}
                      type="number"
                    />
                  </div>
                  <div>
                    <label
                      className="text-sm font-semibold text-ink"
                      htmlFor={`service-price-${service.id}`}
                    >
                      Price
                    </label>
                    <input
                      className={inputClass}
                      defaultValue={priceInputValue(service.priceCents)}
                      id={`service-price-${service.id}`}
                      min={0}
                      name="priceEuros"
                      step="0.01"
                      type="number"
                    />
                  </div>
                  <div>
                    <label
                      className="text-sm font-semibold text-ink"
                      htmlFor={`service-active-${service.id}`}
                    >
                      Status
                    </label>
                    <select
                      className={inputClass}
                      defaultValue={String(service.isActive)}
                      id={`service-active-${service.id}`}
                      name="isActive"
                    >
                      <option value="true">Active</option>
                      <option value="false">Inactive</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label
                      className="text-sm font-semibold text-ink"
                      htmlFor={`service-description-${service.id}`}
                    >
                      Description
                    </label>
                    <input
                      className={inputClass}
                      defaultValue={service.description ?? ""}
                      id={`service-description-${service.id}`}
                      name="description"
                      type="text"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Button type="submit">Save service</Button>
                  </div>
                </form>

                <div className="mt-5 rounded-md border border-line bg-paper p-4">
                  <h3 className="font-semibold text-ink">Staff for this service</h3>
                  {service.staff.length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {service.staff.map(({ staff }) => (
                        <form
                          action={removeStaffFromServiceAction}
                          key={staff.id}
                        >
                          <input name="staffId" type="hidden" value={staff.id} />
                          <input
                            name="serviceId"
                            type="hidden"
                            value={service.id}
                          />
                          <button
                            className="rounded-full bg-white px-3 py-2 text-sm font-semibold text-ink shadow-sm hover:bg-mint"
                            type="submit"
                          >
                            {staff.name}
                            {staff.isActive ? "" : " (inactive)"} x
                          </button>
                        </form>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-2 text-sm text-[#5d665f]">
                      Assign staff to services so customers can book the right
                      person later.
                    </p>
                  )}

                  {unassignedStaff.length > 0 && service.isActive ? (
                    <form
                      action={assignStaffToServiceAction}
                      className="mt-4 flex flex-col gap-3 sm:flex-row"
                    >
                      <input
                        name="serviceId"
                        type="hidden"
                        value={service.id}
                      />
                      <select
                        className="min-h-11 rounded-md border border-line bg-white px-3 text-sm outline-none focus:border-leaf"
                        name="staffId"
                      >
                        {unassignedStaff.map((staff) => (
                          <option key={staff.id} value={staff.id}>
                            {staff.name}
                          </option>
                        ))}
                      </select>
                      <Button type="submit" variant="secondary">
                        Assign staff
                      </Button>
                    </form>
                  ) : null}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
