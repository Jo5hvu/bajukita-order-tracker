"use client";

import * as XLSX from "xlsx";
import type { Order } from "@/types/order";
import { getOrderItemsSummary } from "@/lib/orderItems";

type ExportOrdersButtonProps = {
  orders: Order[];
};

function addDays(dateString: string | null, days: number) {
  if (!dateString) return "-";

  const date = new Date(dateString);
  date.setDate(date.getDate() + days);

  return date.toISOString().slice(0, 10);
}

export default function ExportOrdersButton({ orders }: ExportOrdersButtonProps) {
  function exportToExcel() {
    const rows = orders.map((order) => {
      const itemSummary = getOrderItemsSummary(order);
      const itemsText = itemSummary.items
        .map(
          (item, index) =>
            `${index + 1}. ${item.material} / ${item.size} / ${item.quantity}pcs / RM${item.unit_price.toFixed(2)} / RM${item.total_amount.toFixed(2)}`
        )
        .join("\n");

      return {
        "Nombor Invoice": order.invoice_no,
        "Tarikh Invoice Dibuka": order.order_date || "-",
        "Tarikh Due Invoice": addDays(order.order_date, 10),
        "Nombor Telefon": order.customer_phone,
        Items: itemsText || "-",
        "Jumlah Pcs": itemSummary.totalQuantity || order.quantity || 0,
        "Jumlah Harga (RM)": Number(itemSummary.totalAmount || order.total_amount || 0),
        Designer: order.designer_name || "-",
        Status: order.order_status || "-",
        "Nama Folder": order.folder_name || "-",
        Catatan: order.remarks || "-",
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Orders");

    XLSX.writeFile(workbook, "bajukita-order-record.xlsx");
  }

  return (
    <button
      type="button"
      onClick={exportToExcel}
      className="rounded-full border border-[#38A7B2]/40 bg-[#168A96] px-5 py-3 text-center font-semibold text-white shadow-sm"
    >
      Export Excel
    </button>
  );
}
