"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import FormInput from "@/components/forms/FormInput";
import FormSelect from "@/components/forms/FormSelect";
import {
  deliveryMethods,
  designStatuses,
  orderStatuses,
  paymentStatuses,
  printStatuses,
} from "@/lib/options";
import type { Order } from "@/types/order";

type OrderUpdateFormProps = {
  order: Order;
};

export default function OrderUpdateForm({ order }: OrderUpdateFormProps) {
  const router = useRouter();
  const initialOrderStatus =
    order.order_status === "Customer Unresponsive"
      ? "Sales: Invoice Opened"
      : order.order_status || "Sales: Invoice Opened";

  const [form, setForm] = useState({
    order_status: initialOrderStatus,
    design_status: order.design_status || "Not Started",
    payment_status: order.payment_status || "Pending",
    full_payment_status: order.full_payment_status || "Pending",
    print_status: order.print_status || "Not Started",
    design_file_link: order.design_file_link || "",
    assigned_date: order.assigned_date || "",
    draft_sent_date: order.draft_sent_date || "",
    approval_date: order.approval_date || "",
    courier: order.courier || "",
    tracking_no: order.tracking_no || "",
    delivery_method: order.delivery_method || "Delivery",
    posted_date: order.posted_date || "",
    tracking_pickup_note: order.tracking_pickup_note || "",
    completion_date: order.completion_date || "",
    remarks: order.remarks || "",
  });

  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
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

  function updateField(name: string, value: string) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();

    setSaving(true);
    setErrorMessage("");

    const { error } = await supabase
      .from("orders")
      .update({
        order_status: form.order_status,
        design_status: form.design_status,
        payment_status: form.payment_status,
        full_payment_status: form.full_payment_status,
        print_status: form.print_status,
        design_file_link: form.design_file_link || null,
        assigned_date: form.assigned_date || null,
        draft_sent_date: form.draft_sent_date || null,
        approval_date: form.approval_date || null,
        courier: form.courier || null,
        tracking_no: form.tracking_no || null,
        delivery_method: form.delivery_method,
        posted_date: form.posted_date || null,
        tracking_pickup_note: form.tracking_pickup_note,
        completion_date: form.completion_date || null,
        remarks: form.remarks,
      })
      .eq("id", order.id);

    setSaving(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    router.refresh();
  }

  return (
    <form onSubmit={handleUpdate} className="space-y-6 rounded-3xl border border-[#D7E6E4]/30 bg-[#FFFFFF]/95 p-6 shadow-xl shadow-black/20">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Department Workflow</h2>
        <p className="mt-1 text-sm text-gray-500">
          Update the handoff from Sales to Designer, DTF print, Production and Postage.
        </p>
      </div>

      {errorMessage && (
        <div className="rounded-2xl bg-red-50 p-4 text-sm font-medium text-red-700">
          {errorMessage}
        </div>
      )}

      <section className="grid gap-4 md:grid-cols-2">
        <FormSelect
          label="Main Workflow Status"
          value={form.order_status}
          options={statusOptions}
          onChange={(v) => updateField("order_status", v)}
        />

        <FormSelect
          label="Design Status"
          value={form.design_status}
          options={designStatuses}
          onChange={(v) => updateField("design_status", v)}
        />

        <FormSelect
          label="Customer Payment"
          value={form.payment_status}
          options={paymentStatuses}
          onChange={(v) => updateField("payment_status", v)}
        />

        <FormSelect
          label="Full Payment"
          value={form.full_payment_status}
          options={paymentStatuses}
          onChange={(v) => updateField("full_payment_status", v)}
        />
      </section>

      <section>
        <h3 className="mb-4 text-lg font-bold text-gray-900">Designer</h3>

        <div className="grid gap-4 md:grid-cols-2">
          <FormInput
            label="Assigned Date"
            type="date"
            value={form.assigned_date}
            onChange={(v) => updateField("assigned_date", v)}
          />

          <FormInput
            label="Draft Sent Date"
            type="date"
            value={form.draft_sent_date}
            onChange={(v) => updateField("draft_sent_date", v)}
          />

          <FormInput
            label="Approval Date"
            type="date"
            value={form.approval_date}
            onChange={(v) => updateField("approval_date", v)}
          />

          <FormInput
            label="DTF Design File Link"
            value={form.design_file_link}
            onChange={(v) => updateField("design_file_link", v)}
            placeholder="Paste Google Drive / Canva / file link"
          />
        </div>
      </section>

      <section>
        <h3 className="mb-4 text-lg font-bold text-gray-900">DTF Print</h3>

        <FormSelect
          label="Print Status"
          value={form.print_status}
          options={printStatuses}
          onChange={(v) => updateField("print_status", v)}
        />
      </section>

      <section>
        <h3 className="mb-4 text-lg font-bold text-gray-900">Production and Postage</h3>

        <div className="grid gap-4 md:grid-cols-2">
          <FormSelect
            label="Delivery Method"
            value={form.delivery_method}
            options={deliveryMethods}
            onChange={(v) => updateField("delivery_method", v)}
          />

          <FormInput
            label="Courier"
            value={form.courier}
            onChange={(v) => updateField("courier", v)}
            placeholder="Example: J&T / PosLaju / Pickup"
          />

          <FormInput
            label="Tracking Number"
            value={form.tracking_no}
            onChange={(v) => updateField("tracking_no", v)}
            placeholder="Example: 6300xxxxxxx"
          />

          <FormInput
            label="Posted Date"
            type="date"
            value={form.posted_date}
            onChange={(v) => updateField("posted_date", v)}
          />

          <FormInput
            label="Completion Date"
            type="date"
            value={form.completion_date}
            onChange={(v) => updateField("completion_date", v)}
          />
        </div>
      </section>

      <FormInput
        label="Tracking / Pickup Note"
        value={form.tracking_pickup_note}
        onChange={(v) => updateField("tracking_pickup_note", v)}
        placeholder="Example: J&T 6300xxxxxxx / Pickup at shop"
      />

      <label className="block">
        <span className="mb-2 block text-sm font-semibold text-gray-700">
          Remarks
        </span>
        <textarea
          value={form.remarks}
          onChange={(e) => updateField("remarks", e.target.value)}
          rows={4}
        className="w-full rounded-2xl border border-[#D7E6E4]/60 bg-[#F7FBFA] px-4 py-3 outline-none focus:border-[#168A96]"
          placeholder="Add customer request, issue, revision note, production note..."
        />
      </label>

      <button
        type="submit"
        disabled={saving}
        className="w-full rounded-full bg-[#073D4D] px-5 py-4 font-bold text-[#E6FFFA] shadow-sm disabled:opacity-60"
      >
        {saving ? "Updating..." : "Update Order"}
      </button>
    </form>
  );
}
