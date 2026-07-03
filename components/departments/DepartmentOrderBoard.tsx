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
import { designers } from "@/lib/options";
import { getMalayLabel } from "@/lib/translations";
import type { Order } from "@/types/order";
import OrderAgeBadge from "@/components/orders/OrderAgeBadge";
import StatusBadge from "@/components/orders/StatusBadge";

type DepartmentOrderBoardProps = {
  config: DepartmentConfig;
  orders: Order[];
  selectedDesigner?: string;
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

export default function DepartmentOrderBoard({
  config,
  orders,
  selectedDesigner = "All",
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

  const totalDepartmentOrders = useMemo(
    () => filterDepartmentOrders(orders, config).length,
    [config, orders]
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
    <section className="rounded-3xl border border-[#D7E6E4]/30 bg-[#FFFFFF]/95 p-6 shadow-xl shadow-black/20">
      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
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
          className="rounded-full bg-[#073D4D] px-5 py-3 text-center text-sm font-bold text-[#E6FFFA] shadow-sm"
        >
          Tambah Tempahan
        </Link>
      </div>

      {errorMessage && (
        <div className="mb-5 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-700">
          {errorMessage}
        </div>
      )}

      <div className="mb-5 grid gap-3 md:grid-cols-4">
        <input
          type="text"
          value={searchValue}
          onChange={(event) => setSearchValue(event.target.value)}
          placeholder="Cari invoice / telefon / pelanggan"
          className="rounded-2xl border border-[#D7E6E4]/60 bg-[#F7FBFA] px-4 py-3 text-sm font-semibold text-[#073D4D] outline-none focus:border-[#168A96]"
        />

        <select
          value={statusValue}
          onChange={(event) => setStatusValue(event.target.value)}
          className="rounded-2xl border border-[#D7E6E4]/60 bg-[#F7FBFA] px-4 py-3 text-sm font-semibold text-[#073D4D] outline-none focus:border-[#168A96]"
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
          className="rounded-2xl border border-[#D7E6E4]/60 bg-[#F7FBFA] px-4 py-3 text-sm font-semibold text-[#073D4D] outline-none focus:border-[#168A96]"
        >
          <option value="All">Semua Designer</option>
          {designers.map((designer) => (
            <option key={designer} value={designer}>
              {designer}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={clearFilters}
          className="rounded-2xl bg-[#D7E6E4] px-5 py-3 text-sm font-bold text-[#073D4D] hover:bg-[#D7E6E4]"
        >
          Reset Filter
        </button>
      </div>

      <div className="overflow-auto">
        <table className="w-full min-w-[1050px] text-left">
          <thead>
            <tr className="border-b border-[#D7E6E4]/40 text-sm text-[#5F7376]">
              <th className="py-3">Invoice</th>
              <th className="py-3">Pelanggan</th>
              <th className="py-3">Designer</th>
              <th className="py-3">Status</th>
              <th className="py-3">Hari</th>
              <th className="py-3">Tindakan</th>
              <th className="py-3">Buka</th>
            </tr>
          </thead>

          <tbody>
            {queueOrders.map((order) => {
              const availableActions = config.actions
                .map((action, index) => ({ action, index }))
                .filter(({ action }) => canRunAction(order, action));

              return (
                <tr key={order.id} className="border-b border-[#D7E6E4]/35 text-sm">
                  <td className="py-4 font-bold text-gray-900">
                    {order.invoice_no}
                  </td>
                  <td className="py-4 text-gray-700">
                    <div className="flex flex-col">
                      <span>{order.customer_phone || "-"}</span>
                      <span className="text-xs text-gray-500">
                        {order.customer_name || "-"}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 text-gray-700">
                    {order.designer_name || "-"}
                  </td>
                  <td className="py-4">
                    <StatusBadge label={order.order_status} />
                  </td>
                  <td className="py-4">
                    <OrderAgeBadge order={order} />
                  </td>
                  <td className="py-4">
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
                            className="rounded-full border border-[#D7E6E4] bg-white px-3 py-2 text-xs font-bold text-[#073D4D] hover:bg-[#E7F2F0] disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400"
                          >
                            {updating === `${order.id}:${action.nextStatus}`
                              ? "Mengemas kini..."
                              : action.label}
                          </button>
                        );
                      })}
                    </div>
                  </td>
                  <td className="py-4">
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
