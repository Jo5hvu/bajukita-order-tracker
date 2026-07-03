import type { Order } from "@/types/order";
import { normalizeOrderItems } from "@/lib/orderItems";

type StockTableProps = {
  orders: Order[];
};

type OrderedItemSummary = {
  key: string;
  material: string;
  size: string;
  totalQuantity: number;
  orderCount: number;
};

function getOrderedItemSummaries(orders: Order[]) {
  const summaries = new Map<string, OrderedItemSummary>();

  orders.forEach((order) => {
    normalizeOrderItems(order).forEach((item) => {
      const material = item.material || "-";
      const size = item.size || "-";
      const key = `${material}__${size}`;
      const existing = summaries.get(key);

      if (existing) {
        existing.totalQuantity += item.quantity;
        existing.orderCount += 1;
        return;
      }

      summaries.set(key, {
        key,
        material,
        size,
        totalQuantity: item.quantity,
        orderCount: 1,
      });
    });
  });

  return Array.from(summaries.values()).sort((a, b) => {
    if (a.material !== b.material) {
      return a.material.localeCompare(b.material);
    }

    return a.size.localeCompare(b.size);
  });
}

export default function StockTable({ orders }: StockTableProps) {
  const orderedItems = getOrderedItemSummaries(orders);
  const totalPcs = orderedItems.reduce(
    (sum, item) => sum + item.totalQuantity,
    0
  );

  return (
    <section className="rounded-3xl border border-[#D7E6E4]/30 bg-[#FFFFFF]/95 p-6 shadow-xl shadow-black/20">
      <div className="mb-4">
        <h2 className="text-xl font-bold text-gray-900">Jumlah Item Ditempah</h2>
        <p className="text-sm text-gray-500">
          Jumlah ini dikira daripada semua tempahan yang direkodkan dalam sistem.
        </p>
      </div>

      <div className="mb-5 rounded-2xl bg-[#E7F2F0] p-4">
        <p className="text-sm text-gray-500">Jumlah Keseluruhan</p>
        <p className="text-2xl font-bold text-gray-900">{totalPcs} pcs</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[650px] text-left">
          <thead>
            <tr className="border-b text-sm text-gray-500">
              <th className="py-3">Jenis Baju</th>
              <th className="py-3">Saiz</th>
              <th className="py-3">Jumlah Pcs Ditempah</th>
              <th className="py-3">Jumlah Line Order</th>
            </tr>
          </thead>

          <tbody>
            {orderedItems.map((item) => (
              <tr key={item.key} className="border-b text-sm">
                <td className="py-4 font-semibold text-gray-900">
                  {item.material}
                </td>

                <td className="py-4 text-gray-700">{item.size}</td>

                <td className="py-4 font-bold text-gray-900">
                  {item.totalQuantity} pcs
                </td>

                <td className="py-4 text-gray-700">{item.orderCount}</td>
              </tr>
            ))}

            {orderedItems.length === 0 && (
              <tr>
                <td colSpan={4} className="py-6 text-center text-gray-500">
                  Tiada item ditempah dijumpai.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
