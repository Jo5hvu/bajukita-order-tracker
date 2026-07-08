import Link from "next/link";
import { notFound } from "next/navigation";
import LogoBackground from "@/components/layout/LogoBackground";
import DepartmentOrderBoard from "@/components/departments/DepartmentOrderBoard";
import { supabase } from "@/lib/supabase";
import { departments, getDepartmentConfig } from "@/lib/departmentWorkflow";
import { fallbackDesigners, getActiveDesignerNames } from "@/lib/designers";
import type { Order } from "@/types/order";
import type { Designer } from "@/types/designer";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type DepartmentPageProps = {
  params: Promise<{
    department: string;
  }>;
  searchParams?: Promise<{
    designer?: string;
  }>;
};

export default async function DepartmentPage({
  params,
  searchParams,
}: DepartmentPageProps) {
  const { department } = await params;
  const query = await searchParams;
  const config = getDepartmentConfig(department);

  if (!config) {
    notFound();
  }

  const { data: designersData } = await supabase
    .from("designers")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  const designerRecords = (designersData || fallbackDesigners) as Designer[];
  const designerNames = getActiveDesignerNames(designerRecords);

  const selectedDesigner =
    config.key === "designer" && query?.designer && designerNames.includes(query.designer)
      ? query.designer
      : "All";
  const isDesignerScreen = config.key === "designer";

  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .in("order_status", config.queueStatuses)
    .order("created_at", { ascending: true });

  const orders = (data || []) as Order[];

  return (
    <LogoBackground>
      <div className="mx-auto max-w-7xl space-y-4">
        <section
          className={`rounded-2xl border border-[#D7E6E4]/30 bg-[#FFFFFF]/95 shadow-xl shadow-black/20 ${
            isDesignerScreen ? "p-3" : "p-4"
          }`}
        >
          <Link href="/" className="text-sm font-semibold text-[#168A96]">
            Kembali ke Dashboard Utama
          </Link>

          <div
            className={`flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between ${
              isDesignerScreen ? "mt-3" : "mt-6"
            }`}
          >
            <div>
              <p className="text-sm font-bold text-[#168A96]">
                Skrin Jabatan
              </p>
              <h1
                className={`mt-1 font-bold text-gray-900 ${
                  isDesignerScreen ? "text-xl" : "text-2xl"
                }`}
              >
                {config.label}
              </h1>
              <p
                className={`max-w-3xl text-gray-500 ${
                  isDesignerScreen ? "mt-1 text-sm" : "mt-2"
                }`}
              >
                {config.description}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {departments.map((item) => (
                <Link
                  key={item.key}
                  href={`/departments/${item.key}`}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                    item.key === config.key
                      ? "bg-[#073D4D] text-[#E6FFFA]"
                      : "bg-[#E7F2F0] text-[#073D4D]"
                  }`}
                >
                  {item.shortLabel}
                </Link>
              ))}
            </div>
          </div>

          {isDesignerScreen && (
            <div className="mt-3 border-t border-gray-100 pt-3">
              <p className="mb-2 text-sm font-bold text-gray-700">
                Pilih Designer
              </p>

              <div className="flex flex-wrap gap-2">
                <Link
                  href="/departments/designer"
                  className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                    selectedDesigner === "All"
                      ? "bg-[#073D4D] text-[#E6FFFA]"
                      : "bg-[#E7F2F0] text-[#073D4D]"
                  }`}
                >
                  Semua Designer
                </Link>

                {designerNames.map((designer) => (
                  <Link
                    key={designer}
                    href={`/departments/designer?designer=${encodeURIComponent(
                      designer
                    )}`}
                    className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                      selectedDesigner === designer
                        ? "bg-[#073D4D] text-[#E6FFFA]"
                        : "bg-[#E7F2F0] text-[#073D4D]"
                    }`}
                  >
                    {designer}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>

        {error ? (
          <section className="rounded-3xl border border-[#D7E6E4]/30 bg-[#FFFFFF]/95 p-6 shadow-xl shadow-black/20">
            <p className="text-red-600">Ralat memuatkan tempahan: {error.message}</p>
          </section>
        ) : (
          <DepartmentOrderBoard
            key={`${config.key}-${selectedDesigner}`}
            config={config}
            orders={orders}
            selectedDesigner={selectedDesigner}
            designerNames={designerNames}
          />
        )}
      </div>
    </LogoBackground>
  );
}
