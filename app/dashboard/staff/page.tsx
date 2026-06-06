import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PhoneInput } from "@/components/ui/phone-input";
import { SectionHeading } from "@/components/ui/section-heading";
import { StaffForm } from "@/components/dashboard/staff-form";
import { requireBusiness } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import {
  deactivateStaffAction,
  updateStaffAction,
} from "@/app/dashboard/staff/actions";

const inputClass =
  "mt-2 min-h-11 w-full rounded-md border border-line bg-white px-3 text-sm outline-none focus:border-leaf";

export default async function StaffPage() {
  const { user, business } = await requireBusiness();
  const ownedBusiness = await prisma.business.findFirst({
    where: { id: business.id, ownerId: user.id },
    select: {
      staff: {
        orderBy: [{ isActive: "desc" }, { name: "asc" }],
        select: {
          id: true,
          name: true,
          title: true,
          phone: true,
          email: true,
          isActive: true,
          services: {
            select: {
              service: {
                select: {
                  id: true,
                  name: true,
                  isActive: true,
                },
              },
            },
            orderBy: { service: { name: "asc" } },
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
        description="Add the people customers can choose when they book later."
        title="Staff"
      />

      <Card>
        <h2 className="text-lg font-bold text-ink">Add your first staff member</h2>
        <p className="mt-2 text-sm leading-6 text-[#5d665f]">
          Keep it simple: name first, contact details only if useful.
        </p>
        <div className="mt-5">
          <StaffForm />
        </div>
      </Card>

      {ownedBusiness.staff.length === 0 ? (
        <EmptyState
          description="Staff will appear here after you add them. You can connect staff to services on the Services page."
          title="Add your first staff member"
        />
      ) : (
        <div className="grid gap-4">
          {ownedBusiness.staff.map((staff) => (
            <Card key={staff.id}>
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="text-lg font-bold text-ink">{staff.name}</h2>
                    <Badge tone={staff.isActive ? "green" : "gray"}>
                      {staff.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <p className="mt-2 text-sm text-[#5d665f]">
                    {staff.title ?? "No role set"}
                    {staff.phone ? ` · ${staff.phone}` : ""}
                    {staff.email ? ` · ${staff.email}` : ""}
                  </p>
                  <p className="mt-3 text-sm text-[#5d665f]">
                    Services:{" "}
                    {staff.services.length > 0
                      ? staff.services
                          .map(({ service }) =>
                            service.isActive ? service.name : `${service.name} (inactive)`,
                          )
                          .join(", ")
                      : "Not assigned yet"}
                  </p>
                </div>
                {staff.isActive ? (
                  <form action={deactivateStaffAction}>
                    <input name="staffId" type="hidden" value={staff.id} />
                    <Button type="submit" variant="secondary">
                      Deactivate
                    </Button>
                  </form>
                ) : null}
              </div>

              <form
                action={updateStaffAction}
                className="mt-5 grid gap-4 md:grid-cols-2"
              >
                <input name="staffId" type="hidden" value={staff.id} />
                <div>
                  <label
                    className="text-sm font-semibold text-ink"
                    htmlFor={`staff-name-${staff.id}`}
                  >
                    Name
                  </label>
                  <input
                    className={inputClass}
                    defaultValue={staff.name}
                    id={`staff-name-${staff.id}`}
                    name="name"
                    required
                    type="text"
                  />
                </div>
                <div>
                  <label
                    className="text-sm font-semibold text-ink"
                    htmlFor={`staff-title-${staff.id}`}
                  >
                    Role
                  </label>
                  <input
                    className={inputClass}
                    defaultValue={staff.title ?? ""}
                    id={`staff-title-${staff.id}`}
                    name="title"
                    type="text"
                  />
                </div>
                <PhoneInput
                  defaultValue={staff.phone}
                  id={`staff-phone-${staff.id}`}
                  label="Phone"
                />
                <div>
                  <label
                    className="text-sm font-semibold text-ink"
                    htmlFor={`staff-email-${staff.id}`}
                  >
                    Email
                  </label>
                  <input
                    className={inputClass}
                    defaultValue={staff.email ?? ""}
                    id={`staff-email-${staff.id}`}
                    name="email"
                    type="email"
                  />
                </div>
                <div>
                  <label
                    className="text-sm font-semibold text-ink"
                    htmlFor={`staff-active-${staff.id}`}
                  >
                    Status
                  </label>
                  <select
                    className={inputClass}
                    defaultValue={String(staff.isActive)}
                    id={`staff-active-${staff.id}`}
                    name="isActive"
                  >
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <Button type="submit">Save staff</Button>
                </div>
              </form>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
