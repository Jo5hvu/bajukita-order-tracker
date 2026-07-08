"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import FormInput from "@/components/forms/FormInput";
import FormSelect from "@/components/forms/FormSelect";
import { shirtSizes } from "@/lib/options";
import { extraSizePrices, getShirtUnitPrice } from "@/lib/shirtPricing";
import { normalizeOrderItems } from "@/lib/orderItems";
import {
  getActiveSalesItems,
  getSalesItemNames,
  getSalesItemPrice,
} from "@/lib/salesItems";
import type { Order } from "@/types/order";
import type { SalesItem } from "@/types/salesItem";

type FullOrderEditFormProps = {
  order: Order;
  salesItems: SalesItem[];
  designerNames: string[];
};

type FormItem = {
  material: string;
  size: string;
  quantity: string;
  unit_price: string;
  total_amount: string;
};

function getDefaultItem(salesItems: SalesItem[]): FormItem {
  return {
    material: getActiveSalesItems(salesItems)[0]?.item_name || "Lengan Pendek microfiber",
    size: "S",
    quantity: "",
    unit_price: "",
    total_amount: "",
  };
}

function getSalesUnitPrice(item: FormItem, salesItems: SalesItem[]) {
  const hasSalesItem = salesItems.some(
    (salesItem) => salesItem.item_name === item.material
  );
  const basePrice = hasSalesItem
    ? getSalesItemPrice(salesItems, item.material)
    : getShirtUnitPrice(item.material, "S");
  const extraSizePrice =
    extraSizePrices[item.size as keyof typeof extraSizePrices] || 0;

  return basePrice + extraSizePrice;
}

function calculateItem(item: FormItem, salesItems: SalesItem[]) {
  const unitPrice = item.unit_price
    ? Number(item.unit_price || 0)
    : getSalesUnitPrice(item, salesItems);
  const totalAmount = unitPrice * Math.max(Number(item.quantity || 0), 0);

  return {
    ...item,
    unit_price: unitPrice.toFixed(2),
    total_amount:
      item.unit_price && Number(item.quantity || 0) > 0
        ? (unitPrice * Number(item.quantity || 0)).toFixed(2)
        : totalAmount.toFixed(2),
  };
}

export default function FullOrderEditForm({
  order,
  salesItems,
  designerNames,
}: FullOrderEditFormProps) {
  const router = useRouter();
  const initialItems = normalizeOrderItems(order);
  const emptyItem = getDefaultItem(salesItems);
  const activeItemNames = getSalesItemNames(getActiveSalesItems(salesItems));
  const selectedItemNames = initialItems.map((item) => item.material);
  const materialOptions = Array.from(
    new Set([...activeItemNames, ...selectedItemNames].filter(Boolean))
  );

  const [form, setForm] = useState({
    invoice_no: order.invoice_no || "",
    order_date: order.order_date || "",
    customer_phone: order.customer_phone || "",
    designer_name: order.designer_name || designerNames[0] || "",
  });

  const [items, setItems] = useState<FormItem[]>(
    initialItems.length > 0
      ? initialItems.map((item) => ({
          material: item.material || "Lengan Pendek microfiber",
          size: item.size || "S",
          quantity: item.quantity?.toString() || "",
          unit_price: item.unit_price?.toString() || "",
          total_amount: item.total_amount?.toString() || "",
        }))
      : [{ ...emptyItem }]
  );

  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  function updateField(name: string, value: string) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function updateItem(index: number, field: keyof FormItem, value: string) {
    setItems((prev) =>
      prev.map((item, itemIndex) => {
        if (itemIndex !== index) return item;

        const nextItem = { ...item, [field]: value };

        if (field === "material" || field === "size") {
          const unitPrice = getSalesUnitPrice(nextItem, salesItems);
          return calculateItem({
            ...nextItem,
            unit_price: unitPrice.toFixed(2),
          }, salesItems);
        }

        if (field === "quantity" || field === "unit_price") {
          return calculateItem(nextItem, salesItems);
        }

        return nextItem;
      })
    );
  }

  function addItem() {
    if (items.length >= 6) return;

    setItems((prev) => [...prev, { ...emptyItem }]);
  }

  function removeItem(index: number) {
    if (items.length === 1) return;

    setItems((prev) => prev.filter((_, itemIndex) => itemIndex !== index));
  }

  function calculateAllItems() {
    setItems((prev) => prev.map((item) => calculateItem(item, salesItems)));
  }

  const validItems = items
    .map((item) => calculateItem(item, salesItems))
    .filter((item) => item.material && Number(item.quantity || 0) > 0)
    .map((item) => ({
      material: item.material,
      size: item.size,
      quantity: Number(item.quantity || 0),
      unit_price: Number(item.unit_price || 0),
      total_amount: Number(item.total_amount || 0),
    }));

  const firstItem = validItems[0];
  const totalQuantity = validItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = validItems.reduce((sum, item) => sum + item.total_amount, 0);

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();

    if (validItems.length === 0) {
      setErrorMessage("Sila tambah sekurang-kurangnya satu item dengan kuantiti.");
      return;
    }

    setSaving(true);
    setErrorMessage("");

    const { error } = await supabase
      .from("orders")
      .update({
        invoice_no: form.invoice_no,
        order_date: form.order_date || null,
        customer_phone: form.customer_phone,
        material:
          validItems.length > 1
            ? `${firstItem.material} + ${validItems.length - 1} more`
            : firstItem.material,
        size: firstItem.size,
        shape: firstItem.size,
        quantity: totalQuantity,
        price_per_package: firstItem.unit_price,
        total_amount: totalAmount,
        order_items: validItems,
        designer_name: form.designer_name,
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
    <form
      onSubmit={handleUpdate}
      className="space-y-6 rounded-3xl border border-[#D7E6E4]/30 bg-[#FFFFFF]/95 p-6 shadow-xl shadow-black/20"
    >
      <div>
        <h2 className="text-xl font-bold text-gray-900">Edit Maklumat Tempahan</h2>
        <p className="mt-1 text-sm text-gray-500">
          Edit invoice, tarikh, telefon, designer, dan sehingga 6 item tempahan.
        </p>
      </div>

      {errorMessage && (
        <div className="rounded-2xl bg-red-50 p-4 text-sm font-medium text-red-700">
          {errorMessage}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <FormInput
          label="Nombor Invoice"
          value={form.invoice_no}
          onChange={(v) => updateField("invoice_no", v)}
          required
        />

        <FormInput
          label="Tarikh Tempahan"
          type="date"
          value={form.order_date}
          onChange={(v) => updateField("order_date", v)}
          required
        />

        <FormInput
          label="Nombor Telefon"
          value={form.customer_phone}
          onChange={(v) => updateField("customer_phone", v)}
          required
        />

        <FormSelect
          label="Designer"
          value={form.designer_name}
          options={designerNames}
          onChange={(v) => updateField("designer_name", v)}
        />
      </div>

      <section>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-bold text-gray-900">Item Ditempah</h3>
            <p className="text-sm text-gray-500">
              Edit sehingga 6 item baju untuk tempahan ini.
            </p>
          </div>

          <button
            type="button"
            onClick={addItem}
            disabled={items.length >= 6}
            className="rounded-full bg-[#D7E6E4] px-5 py-3 text-sm font-bold text-[#073D4D] disabled:opacity-50"
          >
            Tambah Item
          </button>
        </div>

        <div className="space-y-4">
          {items.map((item, index) => (
            <div
              key={index}
              className="rounded-2xl border border-gray-200 bg-gray-50 p-4"
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <h4 className="font-bold text-gray-900">Item {index + 1}</h4>

                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-700"
                  >
                    Buang
                  </button>
                )}
              </div>

              <div className="grid gap-4 md:grid-cols-5">
                <FormSelect
                  label="Jenis Baju"
                  value={item.material}
                  options={materialOptions}
                  onChange={(v) => updateItem(index, "material", v)}
                />

                <FormSelect
                  label="Saiz"
                  value={item.size}
                  options={shirtSizes}
                  onChange={(v) => updateItem(index, "size", v)}
                />

                <FormInput
                  label="Kuantiti"
                  type="number"
                  step="1"
                  min="1"
                  value={item.quantity}
                  onChange={(v) => updateItem(index, "quantity", v)}
                  required={index === 0}
                />

                <FormInput
                  label="Harga Seunit (RM)"
                  type="number"
                  step="0.01"
                  min="0"
                  value={item.unit_price}
                  onChange={(v) => updateItem(index, "unit_price", v)}
                />

                <FormInput
                  label="Jumlah Baris (RM)"
                  type="number"
                  step="0.01"
                  min="0"
                  value={item.total_amount}
                  onChange={(v) => updateItem(index, "total_amount", v)}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-[1fr_auto] md:items-center">
          <div className="rounded-2xl bg-[#E7F2F0] p-4">
            <p className="text-sm text-gray-500">Jumlah Tempahan</p>
            <p className="text-2xl font-bold text-gray-900">
              {totalQuantity} pcs | RM {totalAmount.toFixed(2)}
            </p>
          </div>

          <button
            type="button"
            onClick={calculateAllItems}
            className="rounded-2xl bg-green-600 px-5 py-3 font-bold text-white transition-colors hover:bg-green-700"
          >
            Kira Semua
          </button>
        </div>
      </section>

      <button
        type="submit"
        disabled={saving}
        className="w-full rounded-full bg-[#073D4D] px-5 py-4 font-bold text-[#E6FFFA] shadow-sm disabled:opacity-60"
      >
        {saving ? "Menyimpan..." : "Simpan Tempahan Yang Diedit"}
      </button>
    </form>
  );
}
