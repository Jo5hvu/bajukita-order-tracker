import Link from "next/link";
import { redirect } from "next/navigation";
import { supabase } from "@/lib/supabase";
import LogoBackground from "@/components/layout/LogoBackground";
import ItemsManager from "@/components/items/ItemsManager";
import DesignersManager from "@/components/admin/DesignersManager";
import { fallbackSalesItems } from "@/lib/salesItems";
import { fallbackDesigners } from "@/lib/designers";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import type { SalesItem } from "@/types/salesItem";
import type { Designer } from "@/types/designer";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AdminPage() {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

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
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link href="/" className="text-sm font-semibold text-[#168A96]">
              Kembali ke Dashboard
            </Link>

            <form action="/api/admin/logout" method="post">
              <button
                type="submit"
                className="rounded-full border border-[#D7E6E4] bg-white px-4 py-2 text-sm font-bold text-[#073D4D] hover:bg-[#E7F2F0]"
              >
                Logout Admin
              </button>
            </form>
          </div>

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
