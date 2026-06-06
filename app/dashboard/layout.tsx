import { Sidebar } from "@/components/dashboard/sidebar";
import { Topbar } from "@/components/dashboard/topbar";
import { requireBusiness } from "@/lib/auth/guards";
import type { ReactNode } from "react";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const { business } = await requireBusiness();

  return (
    <div className="min-h-screen bg-paper">
      <Sidebar />
      <div className="lg:pl-64">
        <Topbar businessName={business.name} />
        <main className="px-4 py-6 md:px-8">{children}</main>
      </div>
    </div>
  );
}
