"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { orderStatuses } from "@/lib/options";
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
    return "bg-blue-100 text-blue-700 border-blue-200";
  }

  if (status.startsWith("DTF:")) {
    return "bg-purple-100 text-purple-700 border-purple-200";
  }

  if (status.startsWith("Designer:")) {
    return "bg-orange-100 text-orange-700 border-orange-200";
  }

  if (status.startsWith("Sales:")) {
    return "bg-sky-100 text-sky-700 border-sky-200";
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
  const legacyStatus =
    order.order_status &&
    order.order_status !== "Customer Unresponsive" &&
    !orderStatuses.includes(order.order_status)
      ? order.order_status
      : null;
  const statusOptions =
    legacyStatus
      ? [legacyStatus, ...orderStatuses]
      : orderStatuses;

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
      alert(`Failed to update status: ${error.message}`);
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
          {item}
        </option>
      ))}
    </select>
  );
}
