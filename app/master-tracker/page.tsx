import Link from "next/link";
import { supabase } from "@/lib/supabase";
import type { Order } from "@/types/order";
import LogoBackground from "@/components/layout/LogoBackground";
import MasterTrackerTable from "@/components/orders/MasterTrackerTable";
import { fallbackDesigners, getActiveDesignerNames } from "@/lib/designers";
import type { Designer } from "@/types/designer";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function MasterTrackerPage() {
  const [ordersResult, designersResult] = await Promise.all([
    supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("designers")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true }),
  ]);

  if (ordersResult.error) {
    return (
      <LogoBackground>
        <div className="mx-auto max-w-7xl">
          <p className="text-red-600">Ralat memuatkan tempahan: {ordersResult.error.message}</p>
        </div>
      </LogoBackground>
    );
  }

  const orders = (ordersResult.data || []) as Order[];
  const designerRecords = (designersResult.data || fallbackDesigners) as Designer[];
  const designerNames = getActiveDesignerNames(designerRecords);

  return (
    <LogoBackground>
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="rounded-3xl border border-[#D7E6E4]/30 bg-[#FFFFFF]/95 p-6 shadow-xl shadow-black/20">
          <Link href="/" className="text-sm font-semibold text-[#168A96]">
            Kembali ke Dashboard
          </Link>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Master Tracker
          </h1>

          <p className="text-gray-500">
            Lihat semua tempahan dalam satu jadual untuk semakan harian.
          </p>
        </div>

        <MasterTrackerTable orders={orders} designerNames={designerNames} />
      </div>
    </LogoBackground>
  );
}
