import Link from "next/link";
import { signOutAction } from "@/app/(auth)/actions";

const navigationItems = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Appointments", href: "/dashboard/appointments" },
  { label: "Clients", href: "/dashboard/clients" },
  { label: "Staff", href: "/dashboard/staff" },
  { label: "Services", href: "/dashboard/services" },
  { label: "Availability", href: "/dashboard/availability" },
  { label: "Booking Page", href: "/dashboard/booking-page" },
  { label: "Settings", href: "/dashboard/settings" },
  { label: "Billing", href: "/dashboard/billing" },
];

export function Sidebar() {
  return (
    <aside className="border-b border-line bg-white lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 lg:border-b-0 lg:border-r">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between px-4 py-4 lg:block lg:px-6 lg:py-6">
          <Link className="text-xl font-bold text-ink" href="/">
            ClientPing
          </Link>
          <span className="rounded-full bg-mint px-3 py-1 text-xs font-semibold text-leaf">
            Trial
          </span>
        </div>
        <nav className="flex gap-2 overflow-x-auto px-4 pb-4 lg:flex-col lg:overflow-visible lg:px-4">
          {navigationItems.map((item) => (
            <Link
              className="whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium text-[#4d5a51] hover:bg-mint hover:text-ink"
              href={item.href}
              key={item.href}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <form action={signOutAction} className="mt-auto hidden px-4 pb-4 lg:block">
          <button
            className="w-full rounded-md px-3 py-2 text-left text-sm font-medium text-[#4d5a51] hover:bg-mint hover:text-ink"
            type="submit"
          >
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
