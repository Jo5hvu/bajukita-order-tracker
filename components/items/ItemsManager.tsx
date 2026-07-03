"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import type { SalesItem } from "@/types/salesItem";

type ItemsManagerProps = {
  items: SalesItem[];
  setupError?: string;
};

export default function ItemsManager({
  items,
  setupError,
}: ItemsManagerProps) {
  const router = useRouter();
  const [itemName, setItemName] = useState("");
  const [basePrice, setBasePrice] = useState("");
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState("");
  const [errorMessage, setErrorMessage] = useState(setupError || "");

  async function addItem(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!itemName.trim()) {
      setErrorMessage("Sila masukkan nama item.");
      return;
    }

    setSaving(true);
    setErrorMessage("");

    const { error } = await supabase.from("sales_items").insert({
      item_name: itemName.trim(),
      base_price: Number(basePrice || 0),
      is_active: true,
    });

    setSaving(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setItemName("");
    setBasePrice("");
    router.refresh();
  }

  async function updateItemStatus(item: SalesItem, isActive: boolean) {
    setUpdatingId(item.id);
    setErrorMessage("");

    const { error } = await supabase
      .from("sales_items")
      .update({ is_active: isActive })
      .eq("id", item.id);

    setUpdatingId("");

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    router.refresh();
  }

  const activeItems = items.filter((item) => item.is_active);
  const inactiveItems = items.filter((item) => !item.is_active);

  return (
    <section className="space-y-6 rounded-3xl border border-[#D7E6E4]/30 bg-[#FFFFFF]/95 p-6 shadow-xl shadow-black/20">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Item Jualan</h2>
        <p className="text-sm text-gray-500">
          Tambah item baru dan nyahaktifkan item yang tidak lagi dijual.
        </p>
      </div>

      {errorMessage && (
        <div className="rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-700">
          {errorMessage}
        </div>
      )}

      <form onSubmit={addItem} className="grid gap-3 md:grid-cols-[1fr_180px_auto]">
        <input
          type="text"
          value={itemName}
          onChange={(event) => setItemName(event.target.value)}
          placeholder="Nama item"
          className="rounded-2xl border border-[#D7E6E4]/60 bg-[#F7FBFA] px-4 py-3 text-sm font-semibold text-[#073D4D] outline-none focus:border-[#168A96]"
        />

        <input
          type="number"
          min="0"
          step="0.01"
          value={basePrice}
          onChange={(event) => setBasePrice(event.target.value)}
          placeholder="Harga asas"
          className="rounded-2xl border border-[#D7E6E4]/60 bg-[#F7FBFA] px-4 py-3 text-sm font-semibold text-[#073D4D] outline-none focus:border-[#168A96]"
        />

        <button
          type="submit"
          disabled={saving || Boolean(setupError)}
          className="rounded-2xl bg-[#073D4D] px-5 py-3 text-sm font-bold text-[#E6FFFA] disabled:opacity-60"
        >
          {saving ? "Menyimpan..." : "Tambah Item"}
        </button>
      </form>

      <div className="grid gap-5 lg:grid-cols-2">
        <ItemList
          title="Sedang Dijual"
          emptyText="Tiada item aktif."
          items={activeItems}
          actionLabel="Tidak Jual Lagi"
          updatingId={updatingId}
          onToggle={(item) => updateItemStatus(item, false)}
        />

        <ItemList
          title="Tidak Lagi Dijual"
          emptyText="Tiada item tidak aktif."
          items={inactiveItems}
          actionLabel="Jual Semula"
          updatingId={updatingId}
          onToggle={(item) => updateItemStatus(item, true)}
        />
      </div>
    </section>
  );
}

function ItemList({
  title,
  emptyText,
  items,
  actionLabel,
  updatingId,
  onToggle,
}: {
  title: string;
  emptyText: string;
  items: SalesItem[];
  actionLabel: string;
  updatingId: string;
  onToggle: (item: SalesItem) => void;
}) {
  return (
    <div className="rounded-2xl border border-[#D7E6E4] bg-[#F7FBFA] p-4">
      <h3 className="mb-3 font-bold text-gray-900">{title}</h3>

      <div className="space-y-2">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col gap-2 rounded-2xl bg-white p-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="font-bold text-gray-900">{item.item_name}</p>
              <p className="text-sm text-gray-500">
                RM {Number(item.base_price || 0).toFixed(2)}
              </p>
            </div>

            <button
              type="button"
              disabled={updatingId === item.id}
              onClick={() => onToggle(item)}
              className="rounded-full border border-[#D7E6E4] bg-white px-4 py-2 text-xs font-bold text-[#073D4D] hover:bg-[#E7F2F0] disabled:opacity-60"
            >
              {updatingId === item.id ? "Mengemas kini..." : actionLabel}
            </button>
          </div>
        ))}

        {items.length === 0 && (
          <p className="rounded-2xl bg-white p-4 text-sm text-gray-500">
            {emptyText}
          </p>
        )}
      </div>
    </div>
  );
}
