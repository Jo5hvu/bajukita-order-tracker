"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { getDepartmentActionStatuses } from "@/lib/departmentWorkflow";
import { getMalayLabel } from "@/lib/translations";
import type { Order } from "@/types/order";

type QuickActionsProps = {
  order: Order;
};

export default function QuickActions({ order }: QuickActionsProps) {
  const router = useRouter();
  const [loadingStatus, setLoadingStatus] = useState("");
  const actionStatuses = getDepartmentActionStatuses();

  async function updateStatus(status: string) {
    setLoadingStatus(status);

    const { data, error } = await supabase
      .from("orders")
      .update({
        order_status: status,
        completion_date:
          (status === "Posted" ||
            status === "Delivered" ||
            status === "Production: Posted" ||
            status === "Production: Delivered") &&
          !order.completion_date
            ? new Date().toISOString().slice(0, 10)
            : order.completion_date,
      })
      .eq("id", order.id)
      .select();

    setLoadingStatus("");

    if (error) {
      alert(`Kemas kini gagal: ${error.message}`);
      return;
    }

    if (!data || data.length === 0) {
      alert("Tiada tempahan dikemas kini. Sila semak polisi Supabase.");
      return;
    }

    router.refresh();
  }

  return (
    <div className="rounded-3xl border border-[#D7E6E4]/30 bg-[#FFFFFF]/95 p-6 shadow-xl shadow-black/20">
      <h2 className="text-xl font-bold text-gray-900">Kemas Kini Status Pantas</h2>

      <p className="mt-1 text-sm text-gray-500">
        Status semasa:{" "}
        <span className="font-semibold text-[#168A96]">
          {getMalayLabel(order.order_status)}
        </span>
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {actionStatuses.map((status) => (
          <button
            key={status}
            type="button"
            disabled={loadingStatus === status}
            onClick={() => updateStatus(status)}
            className={`rounded-2xl px-4 py-3 text-sm font-bold shadow-sm disabled:opacity-60 ${
              order.order_status === status
                ? "bg-[#073D4D] text-[#E6FFFA]"
                : "bg-[#D7E6E4] text-[#073D4D]"
            }`}
          >
            {loadingStatus === status ? "Mengemas kini..." : getMalayLabel(status)}
          </button>
        ))}
      </div>
    </div>
  );
}
