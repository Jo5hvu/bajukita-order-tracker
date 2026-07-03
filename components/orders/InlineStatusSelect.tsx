"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { getDepartmentActionStatuses } from "@/lib/departmentWorkflow";
import { getMalayLabel } from "@/lib/translations";
import type { Order } from "@/types/order";

type InlineStatusSelectProps = {
  order: Order;
};

function getStatusClass(status: string) {
  if (
    status === "Posted" ||
    status === "Delivered" ||
    status === "Production: Posted" ||
    status === "Production: Delivered"
  ) {
    return "bg-green-100 text-green-700 border-green-200";
  }

  if (status.startsWith("Production:")) {
    return "bg-[#D7E6E4] text-[#073D4D] border-[#D7E6E4]";
  }

  if (status.startsWith("DTF:")) {
    return "bg-[#168A96] text-white border-[#168A96]";
  }

  if (status.startsWith("Designer:")) {
    return "bg-[#073D4D] text-[#E6FFFA] border-[#073D4D]";
  }

  if (status.startsWith("Sales:")) {
    return "bg-[#E7F2F0] text-[#073D4D] border-[#D7E6E4]";
  }

  return "bg-gray-100 text-gray-700 border-gray-200";
}

export default function InlineStatusSelect({ order }: InlineStatusSelectProps) {
  const router = useRouter();
  const initialStatus =
    order.order_status === "Customer Unresponsive"
      ? "Sales: Invoice Opened"
      : order.order_status || "";
  const [status, setStatus] = useState(initialStatus);
  const [updating, setUpdating] = useState(false);
  const actionStatuses = getDepartmentActionStatuses();
  const legacyStatus =
    order.order_status &&
    order.order_status !== "Customer Unresponsive" &&
    !actionStatuses.includes(order.order_status)
      ? order.order_status
      : null;
  const statusOptions =
    legacyStatus
      ? [legacyStatus, ...actionStatuses]
      : actionStatuses;

  async function updateStatus(newStatus: string) {
    setStatus(newStatus);
    setUpdating(true);

    const updateData: {
      order_status: string;
      completion_date?: string;
    } = {
      order_status: newStatus,
    };

    if (
      (newStatus === "Posted" ||
        newStatus === "Delivered" ||
        newStatus === "Production: Posted" ||
        newStatus === "Production: Delivered") &&
      !order.completion_date
    ) {
      updateData.completion_date = new Date().toISOString().slice(0, 10);
    }

    const { error } = await supabase
      .from("orders")
      .update(updateData)
      .eq("id", order.id);

    setUpdating(false);

    if (error) {
      alert(`Gagal kemas kini status: ${error.message}`);
      setStatus(order.order_status || "");
      return;
    }

    router.refresh();
  }

  return (
    <select
      value={status}
      disabled={updating}
      onChange={(e) => updateStatus(e.target.value)}
      className={`rounded-xl border px-3 py-2 text-sm font-bold outline-none disabled:opacity-60 ${getStatusClass(
        status
      )}`}
    >
      {statusOptions.map((item) => (
        <option key={item} value={item} className="bg-white text-gray-900">
          {getMalayLabel(item)}
        </option>
      ))}
    </select>
  );
}
