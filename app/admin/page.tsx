import Link from "next/link";
import { supabase } from "@/lib/supabase";
import LogoBackground from "@/components/layout/LogoBackground";
import ItemsManager from "@/components/items/ItemsManager";
import DesignersManager from "@/components/admin/DesignersManager";
import { fallbackSalesItems } from "@/lib/salesItems";
import { fallbackDesigners } from "@/lib/designers";
import type { SalesItem } from "@/types/salesItem";
import type { Designer } from "@/types/designer";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AdminPage() {
  const [salesItemsResult, designersResult] = await Promise.all([
    supabase
      .from("sales_items")
      .select("*")
      .order("item_name", { ascending: true }),
    supabase
      .from("designers")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true }),
  ]);

  const salesItems = salesItemsResult.error
    ? fallbackSalesItems
    : ((salesItemsResult.data || []) as SalesItem[]);
  const designers = designersResult.error
    ? fallbackDesigners
    : ((designersResult.data || []) as Designer[]);

  const salesItemsSetupError = salesItemsResult.error
    ? "Jadual sales_items belum tersedia. Sila jalankan SQL di supabase/add_sales_items.sql."
    : "";
  const designersSetupError = designersResult.error
    ? "Jadual designers belum tersedia. Sila jalankan SQL di supabase/add_designers.sql."
    : "";

  return (
    <LogoBackground>
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="rounded-3xl border border-[#D7E6E4]/30 bg-[#FFFFFF]/95 p-6 shadow-xl shadow-black/20">
          <Link href="/" className="text-sm font-semibold text-[#168A96]">
            Kembali ke Dashboard
          </Link>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Admin
          </h1>

          <p className="text-gray-500">
            Urus designer dan item jualan tanpa ubah kod sistem.
          </p>
        </div>

        <DesignersManager
          designers={designers}
          setupError={designersSetupError}
        />

        <ItemsManager
          items={salesItems}
          setupError={salesItemsSetupError}
        />
      </div>
    </LogoBackground>
  );
}
