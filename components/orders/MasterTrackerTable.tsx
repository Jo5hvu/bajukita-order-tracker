"use client";

import Link from "next/link";
import { useState } from "react";
import type { Order } from "@/types/order";
import { getOrderItemsSummary } from "@/lib/orderItems";
import { getMalayLabel } from "@/lib/translations";
import { getDepartmentActionStatuses } from "@/lib/departmentWorkflow";
import { designers } from "@/lib/options";
import InlineStatusSelect from "@/components/orders/InlineStatusSelect";
import OrderAgeBadge from "@/components/orders/OrderAgeBadge";

type MasterTrackerTableProps = {
  orders: Order[];
};

function formatDate(value: string | null) {
  if (!value) return "-";

  return value;
}

function getItemText(order: Order) {
  const itemSummary = getOrderItemsSummary(order);
  const firstItem = itemSummary.firstItem;

  if (itemSummary.itemCount > 1) {
    return `${firstItem?.material || "-"} + ${itemSummary.itemCount - 1} item`;
  }

  return firstItem?.material || order.material || "-";
}

function getSizeText(order: Order) {
  const itemSummary = getOrderItemsSummary(order);
  const firstItem = itemSummary.firstItem;

  if (itemSummary.itemCount > 1) {
    return "Pelbagai saiz";
  }

  return firstItem?.size || order.size || order.shape || "-";
}

export default function MasterTrackerTable({
  orders,
}: MasterTrackerTableProps) {
  const [searchValue, setSearchValue] = useState("");
  const [statusValue, setStatusValue] = useState("All");
  const [designerValue, setDesignerValue] = useState("All");
  const [labelValue, setLabelValue] = useState("All");
  const actionStatuses = getDepartmentActionStatuses();

  const search = searchValue.trim().toLowerCase();
  const filteredOrders = orders.filter((order) => {
    const itemText = getItemText(order).toLowerCase();
    const sizeText = getSizeText(order).toLowerCase();
    const matchesSearch =
      !search ||
      order.invoice_no?.toLowerCase().includes(search) ||
      order.customer_phone?.toLowerCase().includes(search) ||
      order.customer_name?.toLowerCase().includes(search) ||
      itemText.includes(search) ||
      sizeText.includes(search) ||
      order.courier?.toLowerCase().includes(search) ||
      order.tracking_no?.toLowerCase().includes(search);

    const matchesStatus =
      statusValue === "All" || order.order_status === statusValue;
    const matchesDesigner =
      designerValue === "All" || order.designer_name === designerValue;
    const matchesLabel =
      labelValue === "All" ||
      (labelValue === "urgent" && order.is_urgent) ||
      (labelValue === "artwork" && order.has_customer_design) ||
      (labelValue === "normal" &&
        !order.is_urgent &&
        !order.has_customer_design);

    return matchesSearch && matchesStatus && matchesDesigner && matchesLabel;
  });

  function clearFilters() {
    setSearchValue("");
    setStatusValue("All");
    setDesignerValue("All");
    setLabelValue("All");
  }

  return (
    <section className="rounded-3xl border border-[#D7E6E4]/30 bg-[#FFFFFF]/95 p-6 shadow-xl shadow-black/20">
      <div className="mb-4">
        <h2 className="text-xl font-bold text-gray-900">Semua Tempahan</h2>
        <p className="text-sm text-gray-500">
          Memaparkan {filteredOrders.length} daripada {orders.length} tempahan.
        </p>
      </div>

      <div className="mb-5 grid gap-3 md:grid-cols-5">
        <input
          type="text"
          value={searchValue}
          onChange={(event) => setSearchValue(event.target.value)}
          placeholder="Cari invoice / telefon / item / tracking"
          className="rounded-2xl border border-[#D7E6E4]/60 bg-[#F7FBFA] px-4 py-3 text-sm font-semibold text-[#073D4D] outline-none focus:border-[#168A96]"
        />

        <select
          value={statusValue}
          onChange={(event) => setStatusValue(event.target.value)}
          className="rounded-2xl border border-[#D7E6E4]/60 bg-[#F7FBFA] px-4 py-3 text-sm font-semibold text-[#073D4D] outline-none focus:border-[#168A96]"
        >
          <option value="All">Semua Status</option>
          {actionStatuses.map((status) => (
            <option key={status} value={status}>
              {getMalayLabel(status)}
            </option>
          ))}
        </select>

        <select
          value={designerValue}
          onChange={(event) => setDesignerValue(event.target.value)}
          className="rounded-2xl border border-[#D7E6E4]/60 bg-[#F7FBFA] px-4 py-3 text-sm font-semibold text-[#073D4D] outline-none focus:border-[#168A96]"
        >
          <option value="All">Semua Designer</option>
          {designers.map((designer) => (
            <option key={designer} value={designer}>
              {designer}
            </option>
          ))}
        </select>

        <select
          value={labelValue}
          onChange={(event) => setLabelValue(event.target.value)}
          className="rounded-2xl border border-[#D7E6E4]/60 bg-[#F7FBFA] px-4 py-3 text-sm font-semibold text-[#073D4D] outline-none focus:border-[#168A96]"
        >
          <option value="All">Semua Label</option>
          <option value="urgent">Urgent</option>
          <option value="artwork">Artwork</option>
          <option value="normal">Normal</option>
        </select>

        <button
          type="button"
          onClick={clearFilters}
          className="rounded-2xl bg-gray-100 px-5 py-3 text-sm font-bold text-gray-700 hover:bg-gray-200"
        >
          Reset Filter
        </button>
      </div>

      <div className="max-h-[720px] overflow-auto">
        <table className="w-full min-w-[1500px] text-left">
          <thead className="sticky top-0 bg-white">
            <tr className="border-b text-sm text-gray-500">
              <th className="px-3 py-3">Invoice</th>
              <th className="px-3 py-3">Tarikh</th>
              <th className="px-3 py-3">Telefon</th>
              <th className="px-3 py-3">Jenis Baju</th>
              <th className="px-3 py-3">Saiz</th>
              <th className="px-3 py-3">Pcs</th>
              <th className="px-3 py-3">Jumlah</th>
              <th className="px-3 py-3">Designer</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3">Bayaran</th>
              <th className="px-3 py-3">Print</th>
              <th className="px-3 py-3">Hari</th>
              <th className="px-3 py-3">Postage</th>
              <th className="px-3 py-3">Label</th>
              <th className="px-3 py-3">Buka</th>
            </tr>
          </thead>

          <tbody>
            {filteredOrders.map((order) => {
              const itemSummary = getOrderItemsSummary(order);

              return (
                <tr key={order.id} className="border-b text-sm">
                  <td className="px-3 py-3 font-bold text-gray-900">
                    {order.invoice_no}
                  </td>
                  <td className="px-3 py-3 text-gray-700">
                    {formatDate(order.order_date)}
                  </td>
                  <td className="px-3 py-3 text-gray-700">
                    {order.customer_phone || "-"}
                  </td>
                  <td className="px-3 py-3 font-semibold text-gray-900">
                    {getItemText(order)}
                  </td>
                  <td className="px-3 py-3 text-gray-700">
                    {getSizeText(order)}
                  </td>
                  <td className="px-3 py-3 font-bold text-gray-900">
                    {itemSummary.totalQuantity || order.quantity || 0}
                  </td>
                  <td className="px-3 py-3 text-gray-700">
                    RM{" "}
                    {Number(
                      itemSummary.totalAmount || order.total_amount || 0
                    ).toFixed(2)}
                  </td>
                  <td className="px-3 py-3 text-gray-700">
                    {order.designer_name || "-"}
                  </td>
                  <td className="px-3 py-3">
                    <InlineStatusSelect order={order} />
                  </td>
                  <td className="px-3 py-3 text-gray-700">
                    {getMalayLabel(order.payment_status)}
                  </td>
                  <td className="px-3 py-3 text-gray-700">
                    {getMalayLabel(order.print_status)}
                  </td>
                  <td className="px-3 py-3">
                    <OrderAgeBadge order={order} />
                  </td>
                  <td className="px-3 py-3 text-gray-700">
                    <div className="flex flex-col gap-1">
                      <span>{order.courier || "-"}</span>
                      <span className="text-xs text-gray-500">
                        {order.tracking_no || order.tracking_pickup_note || "-"}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex flex-wrap gap-1">
                      {order.has_customer_design && (
                        <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-bold text-blue-700">
                          Artwork
                        </span>
                      )}
                      {order.is_urgent && (
                        <span className="rounded-full bg-red-100 px-2 py-1 text-xs font-bold text-red-700">
                          Urgent
                        </span>
                      )}
                      {!order.has_customer_design && !order.is_urgent && (
                        <span className="rounded-full bg-gray-100 px-2 py-1 text-xs font-bold text-gray-600">
                          Normal
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <Link
                      href={`/orders/${order.id}`}
                      className="font-semibold text-[#168A96]"
                    >
                      Buka
                    </Link>
                  </td>
                </tr>
              );
            })}

            {filteredOrders.length === 0 && (
              <tr>
                <td colSpan={15} className="py-8 text-center text-gray-500">
                  Tiada tempahan dijumpai.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
