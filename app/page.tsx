import Link from "next/link";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
import type { Order } from "@/types/order";
import DashboardCards from "@/components/dashboard/DashboardCards";
import ExportOrdersButton from "@/components/dashboard/ExportOrdersButton";
import LogoBackground from "@/components/layout/LogoBackground";
import { departments } from "@/lib/departmentWorkflow";
import { getMalayLabel } from "@/lib/translations";

export const dynamic = "force-dynamic";
export const revalidate = 0;

function getDepartmentCardStatuses(department: (typeof departments)[number]) {
  if (department.key === "designer") {
    return department.queueStatuses.filter((status) =>
      status.startsWith("Designer:")
    );
  }

  return department.queueStatuses;
}

export default async function HomePage() {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <LogoBackground>
        <div className="mx-auto max-w-7xl">
          <p className="text-red-600">Ralat memuatkan tempahan: {error.message}</p>
        </div>
      </LogoBackground>
    );
  }

  const orders = (data || []) as Order[];

  return (
    <LogoBackground>
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col gap-4 rounded-3xl border border-[#D7E6E4] bg-[#073D4D] p-6 shadow-2xl shadow-[#073D4D]/20 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#D7E6E4]/40 bg-[#FFFFFF] p-2 shadow-sm">
              <Image
                src="/bajukita-logo.png"
                alt="Bajukita"
                width={56}
                height={56}
                className="h-full w-full object-contain"
                priority
              />
            </div>

            <div>
              <h1 className="text-3xl font-bold text-white">
                Order Tracker
              </h1>

              <p className="text-[#BFD6D4]">
                Pantau invoice dari Sales ke Design, DTF print, Production dan Postage.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">

            <Link
              href="/master-tracker"
              className="rounded-full border border-[#38A7B2]/40 bg-white px-5 py-3 text-center font-semibold text-[#073D4D] shadow-sm"
            >
              Master Tracker
            </Link>

            <Link
              href="/stock"
              className="rounded-full border border-[#38A7B2]/40 bg-[#E6FFFA] px-5 py-3 text-center font-semibold text-[#073D4D] shadow-sm"
            >
              Lihat Stok
            </Link>

            <Link
              href="/items"
              className="rounded-full border border-[#38A7B2]/40 bg-[#E6FFFA] px-5 py-3 text-center font-semibold text-[#073D4D] shadow-sm"
            >
              Item Jualan
            </Link>

            <ExportOrdersButton orders={orders} />
          </div>
        </div>

        <section className="rounded-3xl border border-[#D7E6E4] bg-white/95 p-6 shadow-xl shadow-[#073D4D]/10">
          <div className="mb-4">
            <h2 className="text-xl font-bold text-gray-900">
              Department
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {departments.map((department) => (
              <Link
                key={department.key}
                href={`/departments/${department.key}`}
                className="rounded-2xl border border-[#D7E6E4] bg-[#F7FBFA] p-4 transition hover:border-[#38A7B2] hover:bg-[#E6FFFA]"
              >
                <span className="block text-sm font-bold text-[#073D4D]">
                  {department.shortLabel}
                </span>
                <span className="mt-2 block text-xs font-medium text-gray-500">
                  {getDepartmentCardStatuses(department).map(getMalayLabel).join(", ")}
                </span>
              </Link>
            ))}
          </div>
        </section>

        <DashboardCards orders={orders} />
      </div>
    </LogoBackground>
  );
}
