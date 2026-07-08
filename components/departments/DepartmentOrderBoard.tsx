"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  type DepartmentAction,
  type DepartmentConfig,
  filterDepartmentOrders,
  getDepartmentActionUpdates,
} from "@/lib/departmentWorkflow";
import { getMalayLabel } from "@/lib/translations";
import type { Order } from "@/types/order";
import OrderAgeBadge from "@/components/orders/OrderAgeBadge";
import StatusBadge from "@/components/orders/StatusBadge";

type DepartmentOrderBoardProps = {
  config: DepartmentConfig;
  orders: Order[];
  selectedDesigner?: string;
  designerNames: string[];
};

function canRunAction(order: Order, action: DepartmentAction) {
  const currentStatus = order.order_status || "";

  if (currentStatus === action.nextStatus) {
    return false;
  }

  if (action.allowedFromStatuses) {
    return action.allowedFromStatuses.includes(currentStatus);
  }

  return true;
}

function countOrdersByStatus(orders: Order[], statuses: string[]) {
  return statuses.map((status) => ({
    status,
    count: orders.filter((order) => order.order_status === status).length,
  }));
}

const summaryColors = [
  "#073D4D",
  "#168A96",
  "#26B6C6",
  "#14b8a6",
  "#5F7376",
  "#eab308",
  "#ef4444",
];

function buildSummaryGradient(
  summary: { status: string; count: number }[],
  total: number
) {
  if (total === 0) {
    return "conic-gradient(#e5e7eb 0% 100%)";
  }

  let currentPercentage = 0;
  const gradientParts = summary
    .map((item, index) => ({ ...item, color: summaryColors[index % summaryColors.length] }))
    .filter((item) => item.count > 0)
    .map((item) => {
      const percentage = (item.count / total) * 100;
      const start = currentPercentage;
      const end = currentPercentage + percentage;

      currentPercentage = end;

      return `${item.color} ${start}% ${end}%`;
    });

  return `conic-gradient(${gradientParts.join(", ")})`;
}

export default function DepartmentOrderBoard({
  config,
  orders,
  selectedDesigner = "All",
  designerNames,
}: DepartmentOrderBoardProps) {
  const router = useRouter();
  const [updating, setUpdating] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [searchValue, setSearchValue] = useState("");
  const [statusValue, setStatusValue] = useState("All");
  const [designerValue, setDesignerValue] = useState(selectedDesigner);

  const queueOrders = useMemo(
    () => {
      const search = searchValue.trim().toLowerCase();

      return filterDepartmentOrders(orders, config).filter((order) => {
        const matchesSearch =
          !search ||
          order.invoice_no?.toLowerCase().includes(search) ||
          order.customer_phone?.toLowerCase().includes(search) ||
          order.customer_name?.toLowerCase().includes(search);

        const matchesStatus =
          statusValue === "All" || order.order_status === statusValue;

        const matchesDesigner =
          designerValue === "All" || order.designer_name === designerValue;

        return matchesSearch && matchesStatus && matchesDesigner;
      }).sort((a, b) => {
        return (
          new Date(a.created_at || a.order_date || "").getTime() -
          new Date(b.created_at || b.order_date || "").getTime()
        );
      });
    },
    [config, designerValue, orders, searchValue, statusValue]
  );

  const departmentOrders = useMemo(
    () => filterDepartmentOrders(orders, config),
    [config, orders]
  );

  const summaryOrders = useMemo(
    () =>
      config.key === "designer" && selectedDesigner !== "All"
        ? departmentOrders.filter(
            (order) => order.designer_name === selectedDesigner
          )
        : departmentOrders,
    [config.key, departmentOrders, selectedDesigner]
  );

  const totalDepartmentOrders = departmentOrders.length;
  const totalSummaryOrders = summaryOrders.length;

  const statusSummary = useMemo(
    () => countOrdersByStatus(summaryOrders, config.queueStatuses),
    [config.queueStatuses, summaryOrders]
  );
  const summaryChartBackground = useMemo(
    () => buildSummaryGradient(statusSummary, totalSummaryOrders),
    [statusSummary, totalSummaryOrders]
  );

  function clearFilters() {
    setSearchValue("");
    setStatusValue("All");
    setDesignerValue("All");
  }

  async function runAction(order: Order, actionIndex: number) {
    const action = config.actions[actionIndex];

    if (!action) return;

    const confirmed = window.confirm(
      `Tukar status ${order.invoice_no} kepada "${getMalayLabel(
        action.nextStatus
      )}"?`
    );

    if (!confirmed) return;

    setUpdating(`${order.id}:${action.nextStatus}`);
    setErrorMessage("");

    const { data, error } = await supabase
      .from("orders")
      .update(getDepartmentActionUpdates(order, action))
      .eq("id", order.id)
      .select("id");

    setUpdating("");

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    if (!data || data.length === 0) {
      setErrorMessage("Tiada tempahan dikemas kini. Sila semak polisi Supabase.");
      return;
    }

    router.refresh();
  }

  return (
    <section className="rounded-2xl border border-[#D7E6E4]/30 bg-[#FFFFFF]/95 p-4 shadow-xl shadow-black/20">
      <div className="mb-4 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-lg font-bold text-gray-900">
            {selectedDesigner !== "All"
              ? `Queue Designer ${selectedDesigner}`
              : `Queue ${config.shortLabel}`}
          </h2>
          <p className="text-sm text-gray-500">
            Memaparkan {queueOrders.length} daripada {totalDepartmentOrders} tempahan yang menunggu di sini.
          </p>
        </div>

        <Link
          href="/orders/new"
          className="rounded-full bg-[#073D4D] px-4 py-2 text-center text-xs font-bold text-[#E6FFFA] shadow-sm"
        >
          Tambah Tempahan
        </Link>
      </div>

      <div className="mb-5 rounded-2xl border border-[#D7E6E4]/60 bg-[#F7FBFA] p-4">
        <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold text-[#168A96]">
              Ringkasan Status
            </p>
            <h3 className="text-xl font-bold text-gray-900">
              {totalSummaryOrders} Tempahan
            </h3>
          </div>
          <p className="text-sm text-gray-500">
            Jumlah mengikut status dalam queue{" "}
            {selectedDesigner !== "All" ? selectedDesigner : config.shortLabel}.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-[170px_1fr] lg:items-center">
          <div className="flex justify-center">
            <div
              className="flex h-36 w-36 items-center justify-center rounded-full"
              style={{ background: summaryChartBackground }}
            >
              <div className="flex h-20 w-20 flex-col items-center justify-center rounded-full bg-white">
                <p className="text-2xl font-bold text-[#073D4D]">
                  {totalSummaryOrders}
                </p>
                <p className="text-[10px] font-semibold text-gray-500">
                  tempahan
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {statusSummary.map(({ status, count }, index) => (
              <div
                key={status}
                className="rounded-xl border border-[#D7E6E4]/50 bg-white p-2.5"
              >
                <div className="mb-1 flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor:
                        summaryColors[index % summaryColors.length],
                    }}
                  />
                  <p className="text-xl font-bold text-[#073D4D]">{count}</p>
                </div>
                <p className="text-xs font-semibold text-gray-500">
                  {getMalayLabel(status)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {errorMessage && (
        <div className="mb-4 rounded-2xl bg-red-50 p-3 text-sm font-semibold text-red-700">
          {errorMessage}
        </div>
      )}

      <div className="mb-4 grid gap-2 md:grid-cols-4">
        <input
          type="text"
          value={searchValue}
          onChange={(event) => setSearchValue(event.target.value)}
          placeholder="Cari invoice / telefon / pelanggan"
          className="rounded-xl border border-[#D7E6E4]/60 bg-[#F7FBFA] px-3 py-2 text-xs font-semibold text-[#073D4D] outline-none focus:border-[#168A96]"
        />

        <select
          value={statusValue}
          onChange={(event) => setStatusValue(event.target.value)}
          className="rounded-xl border border-[#D7E6E4]/60 bg-[#F7FBFA] px-3 py-2 text-xs font-semibold text-[#073D4D] outline-none focus:border-[#168A96]"
        >
          <option value="All">Semua Status</option>
          {config.queueStatuses.map((status) => (
            <option key={status} value={status}>
              {getMalayLabel(status)}
            </option>
          ))}
        </select>

        <select
          value={designerValue}
          onChange={(event) => setDesignerValue(event.target.value)}
          className="rounded-xl border border-[#D7E6E4]/60 bg-[#F7FBFA] px-3 py-2 text-xs font-semibold text-[#073D4D] outline-none focus:border-[#168A96]"
        >
          <option value="All">Semua Designer</option>
          {designerNames.map((designer) => (
            <option key={designer} value={designer}>
              {designer}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={clearFilters}
          className="rounded-xl bg-[#D7E6E4] px-4 py-2 text-xs font-bold text-[#073D4D] hover:bg-[#D7E6E4]"
        >
          Reset Filter
        </button>
      </div>

      <div className="overflow-auto">
        <table className="w-full min-w-[1050px] text-left">
          <thead>
            <tr className="border-b border-[#D7E6E4]/40 text-xs text-[#5F7376]">
              <th className="py-2">Invoice</th>
              <th className="py-2">Pelanggan</th>
              <th className="py-2">Designer</th>
              <th className="py-2">Status</th>
              <th className="py-2">Hari</th>
              <th className="py-2">Tindakan</th>
              <th className="py-2">Buka</th>
            </tr>
          </thead>

          <tbody>
            {queueOrders.map((order) => {
              const availableActions = config.actions
                .map((action, index) => ({ action, index }))
                .filter(({ action }) => canRunAction(order, action));

              return (
                <tr key={order.id} className="border-b border-[#D7E6E4]/35 text-xs">
                  <td className="py-2.5 font-bold text-gray-900">
                    {order.invoice_no}
                  </td>
                  <td className="py-2.5 text-gray-700">
                    <div className="flex flex-col">
                      <span>{order.customer_phone || "-"}</span>
                      <span className="text-xs text-gray-500">
                        {order.customer_name || "-"}
                      </span>
                    </div>
                  </td>
                  <td className="py-2.5 text-gray-700">
                    {order.designer_name || "-"}
                  </td>
                  <td className="py-2.5">
                    <StatusBadge label={order.order_status} />
                  </td>
                  <td className="py-2.5">
                    <OrderAgeBadge order={order} />
                  </td>
                  <td className="py-2.5">
                    <div className="flex flex-wrap gap-2">
                      {availableActions.map(({ action, index }) => {
                        const loading =
                          updating === `${order.id}:${action.nextStatus}`;
                        return (
                          <button
                            key={action.nextStatus}
                            type="button"
                            disabled={loading}
                            onClick={() => runAction(order, index)}
                            className="rounded-full border border-[#D7E6E4] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#073D4D] hover:bg-[#E7F2F0] disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400"
                          >
                            {updating === `${order.id}:${action.nextStatus}`
                              ? "Mengemas kini..."
                              : action.label}
                          </button>
                        );
                      })}
                    </div>
                  </td>
                  <td className="py-2.5">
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

            {queueOrders.length === 0 && (
              <tr>
                <td colSpan={7} className="py-8 text-center text-gray-500">
                  Tiada tempahan dalam queue department ini.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
