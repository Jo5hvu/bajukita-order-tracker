import Link from "next/link";
import { supabase } from "@/lib/supabase";
import LogoBackground from "@/components/layout/LogoBackground";
import ItemsManager from "@/components/items/ItemsManager";
import { fallbackSalesItems } from "@/lib/salesItems";
import type { SalesItem } from "@/types/salesItem";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function ItemsPage() {
  const { data, error } = await supabase
    .from("sales_items")
    .select("*")
    .order("item_name", { ascending: true });

  const items = error ? fallbackSalesItems : ((data || []) as SalesItem[]);
  const setupError = error
    ? "Jadual sales_items belum tersedia. Sila jalankan SQL di supabase/add_sales_items.sql."
    : "";

  return (
    <LogoBackground>
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="rounded-3xl border border-[#D7E6E4]/30 bg-[#FFFFFF]/95 p-6 shadow-xl shadow-black/20">
          <Link href="/" className="text-sm font-semibold text-[#168A96]">
            Kembali ke Dashboard
          </Link>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Item Jualan
          </h1>

          <p className="text-gray-500">
            Urus item yang dijual dan item yang tidak lagi dijual.
          </p>
        </div>

        <ItemsManager items={items} setupError={setupError} />
      </div>
    </LogoBackground>
  );
}
