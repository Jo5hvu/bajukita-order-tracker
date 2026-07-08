"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { SalesItem } from "@/types/salesItem";

type ItemsManagerProps = {
  items: SalesItem[];
  setupError?: string;
};

async function requestAdminUpdate(url: string, options: RequestInit) {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(result.error || "Admin update failed.");
  }
}

export default function ItemsManager({
  items,
  setupError,
}: ItemsManagerProps) {
  const router = useRouter();
  const [itemName, setItemName] = useState("");
  const [basePrice, setBasePrice] = useState("");
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState("");
  const [editingId, setEditingId] = useState("");
  const [editItemName, setEditItemName] = useState("");
  const [editBasePrice, setEditBasePrice] = useState("");
  const [errorMessage, setErrorMessage] = useState(setupError || "");

  async function addItem(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!itemName.trim()) {
      setErrorMessage("Sila masukkan nama item.");
      return;
    }

    setSaving(true);
    setErrorMessage("");

    try {
      await requestAdminUpdate("/api/admin/sales-items", {
        method: "POST",
        body: JSON.stringify({
          item_name: itemName.trim(),
          base_price: Number(basePrice || 0),
        }),
      });
    } catch (error) {
      setSaving(false);
      setErrorMessage(error instanceof Error ? error.message : "Gagal simpan item.");
      return;
    }

    setSaving(false);
    setItemName("");
    setBasePrice("");
    router.refresh();
  }

  async function updateItemStatus(item: SalesItem, isActive: boolean) {
    setUpdatingId(item.id);
    setErrorMessage("");

    try {
      await requestAdminUpdate(`/api/admin/sales-items/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_active: isActive }),
      });
    } catch (error) {
      setUpdatingId("");
      setErrorMessage(error instanceof Error ? error.message : "Gagal kemas kini item.");
      return;
    }

    setUpdatingId("");
    router.refresh();
  }

  function startEditing(item: SalesItem) {
    setEditingId(item.id);
    setEditItemName(item.item_name);
    setEditBasePrice(String(item.base_price || ""));
    setErrorMessage("");
  }

  function cancelEditing() {
    setEditingId("");
    setEditItemName("");
    setEditBasePrice("");
  }

  async function updateItemDetails(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!editingId) return;

    if (!editItemName.trim()) {
      setErrorMessage("Sila masukkan nama item.");
      return;
    }

    setUpdatingId(editingId);
    setErrorMessage("");

    try {
      await requestAdminUpdate(`/api/admin/sales-items/${editingId}`, {
        method: "PATCH",
        body: JSON.stringify({
          item_name: editItemName.trim(),
          base_price: Number(editBasePrice || 0),
        }),
      });
    } catch (error) {
      setUpdatingId("");
      setErrorMessage(error instanceof Error ? error.message : "Gagal kemas kini item.");
      return;
    }

    setUpdatingId("");
    cancelEditing();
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
          editingId={editingId}
          editItemName={editItemName}
          editBasePrice={editBasePrice}
          editDisabled={Boolean(setupError)}
          onToggle={(item) => updateItemStatus(item, false)}
          onEdit={startEditing}
          onCancelEdit={cancelEditing}
          onEditNameChange={setEditItemName}
          onEditPriceChange={setEditBasePrice}
          onSaveEdit={updateItemDetails}
        />

        <ItemList
          title="Tidak Lagi Dijual"
          emptyText="Tiada item tidak aktif."
          items={inactiveItems}
          actionLabel="Jual Semula"
          updatingId={updatingId}
          editingId={editingId}
          editItemName={editItemName}
          editBasePrice={editBasePrice}
          editDisabled={Boolean(setupError)}
          onToggle={(item) => updateItemStatus(item, true)}
          onEdit={startEditing}
          onCancelEdit={cancelEditing}
          onEditNameChange={setEditItemName}
          onEditPriceChange={setEditBasePrice}
          onSaveEdit={updateItemDetails}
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
  editingId,
  editItemName,
  editBasePrice,
  editDisabled,
  onToggle,
  onEdit,
  onCancelEdit,
  onEditNameChange,
  onEditPriceChange,
  onSaveEdit,
}: {
  title: string;
  emptyText: string;
  items: SalesItem[];
  actionLabel: string;
  updatingId: string;
  editingId: string;
  editItemName: string;
  editBasePrice: string;
  editDisabled: boolean;
  onToggle: (item: SalesItem) => void;
  onEdit: (item: SalesItem) => void;
  onCancelEdit: () => void;
  onEditNameChange: (value: string) => void;
  onEditPriceChange: (value: string) => void;
  onSaveEdit: (event: React.FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="rounded-2xl border border-[#D7E6E4] bg-[#F7FBFA] p-4">
      <h3 className="mb-3 font-bold text-gray-900">{title}</h3>

      <div className="space-y-2">
        {items.map((item) => (
          editingId === item.id ? (
            <form
              key={item.id}
              onSubmit={onSaveEdit}
              className="grid gap-2 rounded-2xl bg-white p-3 sm:grid-cols-[1fr_120px_auto_auto]"
            >
              <input
                type="text"
                value={editItemName}
                onChange={(event) => onEditNameChange(event.target.value)}
                className="rounded-xl border border-[#D7E6E4]/60 bg-[#F7FBFA] px-3 py-2 text-sm font-semibold text-[#073D4D] outline-none focus:border-[#168A96]"
              />

              <input
                type="number"
                min="0"
                step="0.01"
                value={editBasePrice}
                onChange={(event) => onEditPriceChange(event.target.value)}
                className="rounded-xl border border-[#D7E6E4]/60 bg-[#F7FBFA] px-3 py-2 text-sm font-semibold text-[#073D4D] outline-none focus:border-[#168A96]"
              />

              <button
                type="submit"
                disabled={updatingId === item.id || editDisabled}
                className="rounded-full bg-[#073D4D] px-4 py-2 text-xs font-bold text-[#E6FFFA] disabled:opacity-60"
              >
                {updatingId === item.id ? "Menyimpan..." : "Simpan"}
              </button>

              <button
                type="button"
                disabled={updatingId === item.id}
                onClick={onCancelEdit}
                className="rounded-full border border-[#D7E6E4] bg-white px-4 py-2 text-xs font-bold text-[#073D4D] hover:bg-[#E7F2F0] disabled:opacity-60"
              >
                Batal
              </button>
            </form>
          ) : (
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

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={updatingId === item.id || editDisabled}
                  onClick={() => onEdit(item)}
                  className="rounded-full border border-[#D7E6E4] bg-white px-4 py-2 text-xs font-bold text-[#073D4D] hover:bg-[#E7F2F0] disabled:opacity-60"
                >
                  Edit
                </button>

                <button
                  type="button"
                  disabled={updatingId === item.id}
                  onClick={() => onToggle(item)}
                  className="rounded-full border border-[#D7E6E4] bg-white px-4 py-2 text-xs font-bold text-[#073D4D] hover:bg-[#E7F2F0] disabled:opacity-60"
                >
                  {updatingId === item.id ? "Mengemas kini..." : actionLabel}
                </button>
              </div>
            </div>
          )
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
