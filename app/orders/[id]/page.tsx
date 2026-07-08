import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import type { Order } from "@/types/order";
import LogoBackground from "@/components/layout/LogoBackground";
import FullOrderEditForm from "@/components/orders/FullOrderEditForm";
import OrderUpdateForm from "@/components/orders/OrderUpdateForm";
import DeleteOrderButton from "@/components/orders/DeleteOrderButton";
import GenerateInvoiceButton from "@/components/orders/GenerateInvoiceButton";
import StatusBadge from "@/components/orders/StatusBadge";
import UrgentOrderToggle from "@/components/orders/UrgentOrderToggle";
import WhatsAppActionButton from "@/components/orders/WhatsAppActionButton";
import CustomerDesignToggle from "@/components/orders/CustomerDesignToggle";
import WorkflowProgress from "@/components/orders/WorkflowProgress";
import { getOrderItemsSummary } from "@/lib/orderItems";
import { fallbackSalesItems } from "@/lib/salesItems";
import {
  fallbackDesigners,
  getActiveDesignerNames,
  includeCurrentDesigner,
} from "@/lib/designers";
import type { SalesItem } from "@/types/salesItem";
import type { Designer } from "@/types/designer";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type OrderDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function OrderDetailPage({ params }: OrderDetailPageProps) {
  const { id } = await params;

  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) {
    notFound();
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

  const order = data as Order;
  const salesItems = (salesItemsResult.data || fallbackSalesItems) as SalesItem[];
  const designerRecords = (designersResult.data || fallbackDesigners) as Designer[];
  const designerNames = includeCurrentDesigner(
    getActiveDesignerNames(designerRecords),
    order.designer_name
  );
  const itemSummary = getOrderItemsSummary(order);
  const firstItem = itemSummary.firstItem;

  return (
    <LogoBackground>
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="rounded-3xl border border-[#D7E6E4]/30 bg-[#FFFFFF]/95 p-6 shadow-xl shadow-black/20">
          <Link href="/" className="text-sm font-semibold text-[#168A96]">
            Kembali ke Dashboard
          </Link>

          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-start">
            <div>
              <p className="text-sm font-bold text-[#168A96]">Maklumat Tempahan</p>

              <h1 className="mt-1 text-3xl font-bold text-gray-900">
                {order.invoice_no}
              </h1>

              <p className="mt-2 text-gray-500">
                {order.customer_phone || "-"}
              </p>

              <div className="mt-4 flex flex-wrap gap-2 text-sm text-gray-600">
                <span className="rounded-full bg-gray-100 px-3 py-1">
                  {itemSummary.itemCount > 1
                    ? `${itemSummary.itemCount} item`
                    : firstItem?.material || order.material || "-"}
                </span>

                <span className="rounded-full bg-gray-100 px-3 py-1">
                  {itemSummary.itemCount > 1
                    ? "Pelbagai saiz"
                    : `Saiz ${firstItem?.size || order.size || order.shape || "-"}`}
                </span>

                <span className="rounded-full bg-gray-100 px-3 py-1">
                  {itemSummary.totalQuantity || order.quantity || 0} pcs
                </span>

                <span className="rounded-full bg-gray-100 px-3 py-1">
                  RM {Number(itemSummary.totalAmount || order.total_amount || 0).toFixed(2)}
                </span>
              </div>

              {itemSummary.items.length > 1 && (
                <div className="mt-5 overflow-x-auto rounded-2xl border border-gray-200">
                  <table className="w-full min-w-[650px] text-left text-sm">
                    <thead className="bg-gray-50 text-gray-500">
                      <tr>
                        <th className="px-4 py-3">Item</th>
                        <th className="px-4 py-3">Saiz</th>
                        <th className="px-4 py-3">Qty</th>
                        <th className="px-4 py-3">Unit</th>
                        <th className="px-4 py-3">Jumlah</th>
                      </tr>
                    </thead>
                    <tbody>
                      {itemSummary.items.map((item, index) => (
                        <tr key={index} className="border-t">
                          <td className="px-4 py-3 font-semibold text-gray-900">
                            {item.material}
                          </td>
                          <td className="px-4 py-3 text-gray-700">{item.size}</td>
                          <td className="px-4 py-3 text-gray-700">{item.quantity}</td>
                          <td className="px-4 py-3 text-gray-700">
                            RM {item.unit_price.toFixed(2)}
                          </td>
                          <td className="px-4 py-3 text-gray-700">
                            RM {item.total_amount.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-3 rounded-3xl bg-gray-50 p-5">
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500">
                  Status Semasa
                </p>
                <StatusBadge label={order.order_status} />
              </div>

              <UrgentOrderToggle order={order} />

              <CustomerDesignToggle order={order} />

              <GenerateInvoiceButton orderId={order.id} />

              <WhatsAppActionButton order={order} />
            </div>
          </div>
        </section>

        <WorkflowProgress order={order} />

        <FullOrderEditForm
          order={order}
          salesItems={salesItems}
          designerNames={designerNames}
        />

        <OrderUpdateForm order={order} />

        <section className="rounded-3xl border border-red-100 bg-[#FFFFFF]/95 p-6 shadow-xl shadow-black/20">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-xl font-bold text-red-700">Zon Bahaya</h2>
              <p className="text-sm text-gray-500">
                Padam tempahan ini hanya jika ia dibuat secara tersilap.
              </p>
            </div>

            <DeleteOrderButton order={order} />
          </div>
        </section>
      </div>
    </LogoBackground>
  );
}
