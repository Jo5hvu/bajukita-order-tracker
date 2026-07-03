import Link from "next/link";
import { supabase } from "@/lib/supabase";
import type { Order } from "@/types/order";
import StockTable from "@/components/stock/StockTable";
import LogoBackground from "@/components/layout/LogoBackground";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function StockPage() {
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
        <div className="rounded-3xl border border-[#D7E6E4]/30 bg-[#FFFFFF]/95 p-6 shadow-xl shadow-black/20">
          <Link href="/" className="text-sm font-semibold text-[#168A96]">
            Kembali ke Dashboard
          </Link>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Tracker Item Ditempah
          </h1>

          <p className="text-gray-500">
            Pantau jumlah pcs item yang telah ditempah dalam sistem.
          </p>
        </div>

        <StockTable orders={orders} />
      </div>
    </LogoBackground>
  );
}
