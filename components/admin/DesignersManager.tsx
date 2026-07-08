"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import type { Designer } from "@/types/designer";

type DesignersManagerProps = {
  designers: Designer[];
  setupError?: string;
};

export default function DesignersManager({
  designers,
  setupError,
}: DesignersManagerProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [sortOrder, setSortOrder] = useState("");
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState("");
  const [editingId, setEditingId] = useState("");
  const [editName, setEditName] = useState("");
  const [editSortOrder, setEditSortOrder] = useState("");
  const [errorMessage, setErrorMessage] = useState(setupError || "");

  async function addDesigner(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim()) {
      setErrorMessage("Sila masukkan nama designer.");
      return;
    }

    setSaving(true);
    setErrorMessage("");

    const { error } = await supabase.from("designers").insert({
      name: name.trim(),
      sort_order: Number(sortOrder || designers.length + 1),
      is_active: true,
    });

    setSaving(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setName("");
    setSortOrder("");
    router.refresh();
  }

  async function updateDesignerStatus(designer: Designer, isActive: boolean) {
    setUpdatingId(designer.id);
    setErrorMessage("");

    const { error } = await supabase
      .from("designers")
      .update({ is_active: isActive })
      .eq("id", designer.id);

    setUpdatingId("");

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    router.refresh();
  }

  function startEditing(designer: Designer) {
    setEditingId(designer.id);
    setEditName(designer.name);
    setEditSortOrder(String(designer.sort_order || ""));
    setErrorMessage("");
  }

  function cancelEditing() {
    setEditingId("");
    setEditName("");
    setEditSortOrder("");
  }

  async function updateDesignerDetails(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!editingId) return;

    if (!editName.trim()) {
      setErrorMessage("Sila masukkan nama designer.");
      return;
    }

    setUpdatingId(editingId);
    setErrorMessage("");

    const { error } = await supabase
      .from("designers")
      .update({
        name: editName.trim(),
        sort_order: Number(editSortOrder || 0),
      })
      .eq("id", editingId);

    setUpdatingId("");

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    cancelEditing();
    router.refresh();
  }

  const activeDesigners = designers.filter((designer) => designer.is_active);
  const inactiveDesigners = designers.filter((designer) => !designer.is_active);

  return (
    <section className="space-y-5 rounded-2xl border border-[#D7E6E4]/30 bg-[#FFFFFF]/95 p-5 shadow-xl shadow-black/20">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Designer</h2>
        <p className="text-sm text-gray-500">
          Tambah designer baru atau nyahaktifkan designer lama tanpa memadam sejarah order.
        </p>
      </div>

      {errorMessage && (
        <div className="rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-700">
          {errorMessage}
        </div>
      )}

      <form onSubmit={addDesigner} className="grid gap-3 md:grid-cols-[1fr_140px_auto]">
        <input
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Nama designer"
          className="rounded-2xl border border-[#D7E6E4]/60 bg-[#F7FBFA] px-4 py-3 text-sm font-semibold text-[#073D4D] outline-none focus:border-[#168A96]"
        />

        <input
          type="number"
          min="0"
          step="1"
          value={sortOrder}
          onChange={(event) => setSortOrder(event.target.value)}
          placeholder="Susunan"
          className="rounded-2xl border border-[#D7E6E4]/60 bg-[#F7FBFA] px-4 py-3 text-sm font-semibold text-[#073D4D] outline-none focus:border-[#168A96]"
        />

        <button
          type="submit"
          disabled={saving || Boolean(setupError)}
          className="rounded-2xl bg-[#073D4D] px-5 py-3 text-sm font-bold text-[#E6FFFA] disabled:opacity-60"
        >
          {saving ? "Menyimpan..." : "Tambah Designer"}
        </button>
      </form>

      <div className="grid gap-5 lg:grid-cols-2">
        <DesignerList
          title="Aktif"
          emptyText="Tiada designer aktif."
          designers={activeDesigners}
          actionLabel="Nyahaktif"
          updatingId={updatingId}
          editingId={editingId}
          editName={editName}
          editSortOrder={editSortOrder}
          editDisabled={Boolean(setupError)}
          onToggle={(designer) => updateDesignerStatus(designer, false)}
          onEdit={startEditing}
          onCancelEdit={cancelEditing}
          onEditNameChange={setEditName}
          onEditSortOrderChange={setEditSortOrder}
          onSaveEdit={updateDesignerDetails}
        />

        <DesignerList
          title="Tidak Aktif"
          emptyText="Tiada designer tidak aktif."
          designers={inactiveDesigners}
          actionLabel="Aktifkan"
          updatingId={updatingId}
          editingId={editingId}
          editName={editName}
          editSortOrder={editSortOrder}
          editDisabled={Boolean(setupError)}
          onToggle={(designer) => updateDesignerStatus(designer, true)}
          onEdit={startEditing}
          onCancelEdit={cancelEditing}
          onEditNameChange={setEditName}
          onEditSortOrderChange={setEditSortOrder}
          onSaveEdit={updateDesignerDetails}
        />
      </div>
    </section>
  );
}

function DesignerList({
  title,
  emptyText,
  designers,
  actionLabel,
  updatingId,
  editingId,
  editName,
  editSortOrder,
  editDisabled,
  onToggle,
  onEdit,
  onCancelEdit,
  onEditNameChange,
  onEditSortOrderChange,
  onSaveEdit,
}: {
  title: string;
  emptyText: string;
  designers: Designer[];
  actionLabel: string;
  updatingId: string;
  editingId: string;
  editName: string;
  editSortOrder: string;
  editDisabled: boolean;
  onToggle: (designer: Designer) => void;
  onEdit: (designer: Designer) => void;
  onCancelEdit: () => void;
  onEditNameChange: (value: string) => void;
  onEditSortOrderChange: (value: string) => void;
  onSaveEdit: (event: React.FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="rounded-2xl border border-[#D7E6E4] bg-[#F7FBFA] p-4">
      <h3 className="mb-3 font-bold text-gray-900">{title}</h3>

      <div className="space-y-2">
        {designers.map((designer) =>
          editingId === designer.id ? (
            <form
              key={designer.id}
              onSubmit={onSaveEdit}
              className="grid gap-2 rounded-2xl bg-white p-3 sm:grid-cols-[1fr_100px_auto_auto]"
            >
              <input
                type="text"
                value={editName}
                onChange={(event) => onEditNameChange(event.target.value)}
                className="rounded-xl border border-[#D7E6E4]/60 bg-[#F7FBFA] px-3 py-2 text-sm font-semibold text-[#073D4D] outline-none focus:border-[#168A96]"
              />

              <input
                type="number"
                min="0"
                step="1"
                value={editSortOrder}
                onChange={(event) => onEditSortOrderChange(event.target.value)}
                className="rounded-xl border border-[#D7E6E4]/60 bg-[#F7FBFA] px-3 py-2 text-sm font-semibold text-[#073D4D] outline-none focus:border-[#168A96]"
              />

              <button
                type="submit"
                disabled={updatingId === designer.id || editDisabled}
                className="rounded-full bg-[#073D4D] px-4 py-2 text-xs font-bold text-[#E6FFFA] disabled:opacity-60"
              >
                {updatingId === designer.id ? "Menyimpan..." : "Simpan"}
              </button>

              <button
                type="button"
                disabled={updatingId === designer.id}
                onClick={onCancelEdit}
                className="rounded-full border border-[#D7E6E4] bg-white px-4 py-2 text-xs font-bold text-[#073D4D] hover:bg-[#E7F2F0] disabled:opacity-60"
              >
                Batal
              </button>
            </form>
          ) : (
            <div
              key={designer.id}
              className="flex flex-col gap-2 rounded-2xl bg-white p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-bold text-gray-900">{designer.name}</p>
                <p className="text-sm text-gray-500">
                  Susunan {designer.sort_order || 0}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={updatingId === designer.id || editDisabled}
                  onClick={() => onEdit(designer)}
                  className="rounded-full border border-[#D7E6E4] bg-white px-4 py-2 text-xs font-bold text-[#073D4D] hover:bg-[#E7F2F0] disabled:opacity-60"
                >
                  Edit
                </button>

                <button
                  type="button"
                  disabled={updatingId === designer.id}
                  onClick={() => onToggle(designer)}
                  className="rounded-full border border-[#D7E6E4] bg-white px-4 py-2 text-xs font-bold text-[#073D4D] hover:bg-[#E7F2F0] disabled:opacity-60"
                >
                  {updatingId === designer.id ? "Mengemas kini..." : actionLabel}
                </button>
              </div>
            </div>
          )
        )}

        {designers.length === 0 && (
          <p className="rounded-2xl bg-white p-4 text-sm text-gray-500">
            {emptyText}
          </p>
        )}
      </div>
    </div>
  );
}
