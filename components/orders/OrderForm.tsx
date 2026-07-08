"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import FormInput from "@/components/forms/FormInput";
import FormSelect from "@/components/forms/FormSelect";
import { shirtSizes } from "@/lib/options";
import { generateFolderName } from "@/lib/orderUtils";
import { extraSizePrices, getShirtUnitPrice } from "@/lib/shirtPricing";
import { getMalayOptionLabel } from "@/lib/translations";
import {
  getActiveSalesItems,
  getSalesItemNames,
  getSalesItemPrice,
} from "@/lib/salesItems";
import type { SalesItem } from "@/types/salesItem";

type FormItem = {
  material: string;
  size: string;
  quantity: string;
  unit_price: string;
  total_amount: string;
};

type SubmitAction = "save" | "save-and-excel";

type OrderFormProps = {
  salesItems: SalesItem[];
  designerNames: string[];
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

export default function OrderForm({
  salesItems,
  designerNames,
}: OrderFormProps) {
  const router = useRouter();
  const activeSalesItems = getActiveSalesItems(salesItems);
  const materialOptions = getSalesItemNames(activeSalesItems);
  const emptyItem = getDefaultItem(salesItems);

  const [form, setForm] = useState({
    invoice_no: "",
    customer_phone: "",
    product_type: "BAJU",
    designer_name: designerNames[0] || "",
    cutting_type: "Print baju",
    has_customer_design: false,
    is_urgent: false,
  });

  const [items, setItems] = useState<FormItem[]>([{ ...emptyItem }]);
  const [savingAction, setSavingAction] = useState<SubmitAction | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  function updateField(name: string, value: string) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function updateCheckbox(name: string, checked: boolean) {
    setForm((prev) => ({ ...prev, [name]: checked }));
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

  const folderName = generateFolderName(
    form.invoice_no,
    form.customer_phone,
    form.product_type,
    form.designer_name
  );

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
  const saving = savingAction !== null;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (validItems.length === 0) {
      setErrorMessage("Sila tambah sekurang-kurangnya satu item dengan kuantiti.");
      return;
    }

    const submitter = (e.nativeEvent as SubmitEvent)
      .submitter as HTMLButtonElement | null;
    const action =
      submitter?.value === "save-and-excel" ? "save-and-excel" : "save";
    const invoiceWindow =
      action === "save-and-excel" ? window.open("about:blank", "_blank") : null;
    const orderDate = new Date().toISOString().slice(0, 10);
    const orderPayload = {
      invoice_no: form.invoice_no,
      customer_phone: form.customer_phone,
      product_type: form.product_type,
      designer_name: form.designer_name,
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
      cutting_type: form.cutting_type,
      folder_name: folderName,
      order_status: "Sales: Invoice Opened",
      order_date: orderDate,
      design_status: form.has_customer_design ? "Approved" : "Not Started",
      payment_status: "Pending",
      print_status: "Not Started",
      has_customer_design: form.has_customer_design,
      is_urgent: form.is_urgent,
    };

    setSavingAction(action);
    setErrorMessage("");

    const { data, error } = await supabase
      .from("orders")
      .insert(orderPayload)
      .select("id")
      .single();

    setSavingAction(null);

    if (error) {
      invoiceWindow?.close();

      if (error.message.includes("orders_invoice_no_key")) {
        setErrorMessage(
          "Nombor invoice ini sudah wujud. Sila guna nombor invoice lain."
        );
      } else {
        setErrorMessage(error.message);
      }

      return;
    }

    if (action === "save-and-excel" && data?.id) {
      if (invoiceWindow) {
        invoiceWindow.location.href = `/api/invoices/${data.id}`;
      } else {
        window.open(`/api/invoices/${data.id}`, "_blank");
      }
    }

    router.push("/");
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-3xl border border-[#D7E6E4]/30 bg-[#FFFFFF]/95 p-6 shadow-xl shadow-black/20"
    >
      {errorMessage && (
        <div className="rounded-2xl bg-red-50 p-4 text-sm font-medium text-red-700">
          {errorMessage}
        </div>
      )}

      <section>
        <h2 className="mb-4 text-xl font-bold text-gray-900">Maklumat Tempahan</h2>

        <div className="grid gap-4 md:grid-cols-2">
          <FormInput
            label="Nombor Invoice"
            value={form.invoice_no}
            onChange={(v) => updateField("invoice_no", v)}
            placeholder="Contoh: BJK1606101"
            required
          />

          <FormInput
            label="Nombor Telefon Pelanggan"
            value={form.customer_phone}
            onChange={(v) => updateField("customer_phone", v)}
            placeholder="Contoh: 0123456789"
            required
          />

          <FormSelect
            label="Designer Ditugaskan"
            value={form.designer_name}
            options={designerNames}
            onChange={(v) => updateField("designer_name", v)}
          />

          <FormInput
            label="Jenis Production"
            value={form.cutting_type}
            onChange={(v) => updateField("cutting_type", v)}
            placeholder="Print baju"
          />
        </div>
      </section>

      <section>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Item Ditempah</h2>
            <p className="text-sm text-gray-500">
              Tambah sehingga 6 item baju untuk satu tempahan pelanggan.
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
                <h3 className="font-bold text-gray-900">Item {index + 1}</h3>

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
                  placeholder="Contoh: 10"
                  required={index === 0}
                />

                <FormInput
                  label="Harga Seunit (RM)"
                  type="number"
                  step="0.01"
                  min="0"
                  value={item.unit_price}
                  onChange={(v) => updateItem(index, "unit_price", v)}
                  placeholder="Auto"
                />

                <FormInput
                  label="Jumlah Baris (RM)"
                  type="number"
                  step="0.01"
                  min="0"
                  value={item.total_amount}
                  onChange={(v) => updateItem(index, "total_amount", v)}
                  placeholder="Auto"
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

      <section className="grid gap-4">
        <label className="flex items-center gap-3 rounded-2xl bg-blue-50 p-4">
          <input
            type="checkbox"
            checked={form.has_customer_design}
            onChange={(e) => updateCheckbox("has_customer_design", e.target.checked)}
            className="h-5 w-5 accent-blue-600"
          />

          <div>
            <p className="font-bold text-gray-900">Pelanggan sudah ada artwork</p>
            <p className="text-sm text-gray-500">
              Tanda ini jika pelanggan beri fail artwork sendiri.
            </p>
          </div>
        </label>

        <label className="flex items-center gap-3 rounded-2xl bg-red-50 p-4">
          <input
            type="checkbox"
            checked={form.is_urgent}
            onChange={(e) => updateCheckbox("is_urgent", e.target.checked)}
            className="h-5 w-5 accent-red-600"
          />

          <div>
            <p className="font-bold text-gray-900">Tanda sebagai tempahan urgent</p>
            <p className="text-sm text-gray-500">
              Guna ini jika pelanggan mahu tempahan disiapkan dalam masa singkat.
            </p>
          </div>
        </label>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold text-gray-900">
          Rujukan Folder Local
        </h2>

        <div className="rounded-2xl bg-[#E7F2F0] p-4">
          <p className="text-sm text-gray-500">Nama Folder Dijana</p>
          <p className="mt-1 break-all font-semibold text-gray-900">
            {folderName}
          </p>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold text-gray-900">
          Status Permulaan
        </h2>

        <div className="rounded-2xl bg-gray-50 p-4">
          <p className="text-sm text-gray-500">Status Tempahan</p>
          <p className="mt-1 font-semibold text-gray-900">
            {getMalayOptionLabel("Sales: Invoice Opened")}
          </p>
        </div>
      </section>

      <div className="grid gap-3 md:grid-cols-2">
        <button
          type="submit"
          name="submitAction"
          value="save"
          disabled={saving}
          className="w-full rounded-full bg-[#073D4D] px-5 py-4 font-bold text-[#E6FFFA] shadow-sm disabled:opacity-60"
        >
          {savingAction === "save" ? "Menyimpan..." : "Simpan Tempahan"}
        </button>

        <button
          type="submit"
          name="submitAction"
          value="save-and-excel"
          disabled={saving}
          className="w-full rounded-full border border-green-200 bg-green-50 px-5 py-4 font-bold text-green-700 shadow-sm disabled:opacity-60"
        >
          {savingAction === "save-and-excel"
            ? "Menyimpan..."
            : "Simpan dan Jana Invoice"}
        </button>
      </div>
    </form>
  );
}
