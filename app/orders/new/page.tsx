import Link from "next/link";
import OrderForm from "@/components/orders/OrderForm";
import LogoBackground from "@/components/layout/LogoBackground";
import { supabase } from "@/lib/supabase";
import { fallbackSalesItems } from "@/lib/salesItems";
import { fallbackDesigners, getActiveDesignerNames } from "@/lib/designers";
import type { SalesItem } from "@/types/salesItem";
import type { Designer } from "@/types/designer";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function NewOrderPage() {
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
  const salesItems = (salesItemsResult.data || fallbackSalesItems) as SalesItem[];
  const designerRecords = (designersResult.data || fallbackDesigners) as Designer[];
  const designerNames = getActiveDesignerNames(designerRecords);

  return (
    <LogoBackground>
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="rounded-3xl border border-[#D7E6E4]/30 bg-[#FFFFFF]/95 p-6 shadow-xl shadow-black/20">
          <Link href="/" className="text-sm font-semibold text-[#168A96]">
            Kembali ke Dashboard
          </Link>

          <h1 className="mt-3 text-3xl font-bold text-gray-900">
            Buka Invoice Sales
          </h1>

          <p className="mt-1 text-gray-500">
            Buat invoice dan assign kepada designer untuk artwork, bayaran dan DTF printing.
          </p>
        </div>

        <OrderForm salesItems={salesItems} designerNames={designerNames} />
      </div>
    </LogoBackground>
  );
}
