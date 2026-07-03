"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { designers } from "@/lib/options";
import { getDepartmentActionStatuses } from "@/lib/departmentWorkflow";
import { getMalayLabel } from "@/lib/translations";

type DashboardFiltersProps = {
  search?: string;
  status?: string;
  designer?: string;
  view?: string;
};

const views = [
  { label: "Aktif", value: "active" },
  { label: "Sales", value: "sales" },
  { label: "Designer", value: "designer-work" },
  { label: "DTF Print", value: "dtf-print" },
  { label: "Production", value: "production" },
  { label: "Postage", value: "postage" },
  { label: "Keutamaan", value: "priority" },
  { label: "Ditahan", value: "on-hold" },
  { label: "Selesai", value: "completed" },
  { label: "Semua", value: "all" },
];

export default function DashboardFilters({
  search = "",
  status = "All",
  designer = "All",
}: DashboardFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentView = searchParams.get("view") || "active";

  const [searchValue, setSearchValue] = useState(search);
  const [statusValue, setStatusValue] = useState(status);
  const [designerValue, setDesignerValue] = useState(designer);
  const actionStatuses = getDepartmentActionStatuses();

  const updateUrl = useCallback(
    ({
      newView = currentView,
      newSearch = searchValue,
      newStatus = statusValue,
      newDesigner = designerValue,
    }: {
      newView?: string;
      newSearch?: string;
      newStatus?: string;
      newDesigner?: string;
    }) => {
      const params = new URLSearchParams();

      params.set("view", newView || "active");

      if (newSearch.trim()) {
        params.set("search", newSearch.trim());
      }

      if (newStatus && newStatus !== "All") {
        params.set("status", newStatus);
      }

      if (newDesigner && newDesigner !== "All") {
        params.set("designer", newDesigner);
      }

      router.push(`/?${params.toString()}`, { scroll: false });
      router.refresh();
    },
    [currentView, designerValue, router, searchValue, statusValue]
  );

  function updateView(newView: string) {
    updateUrl({ newView });
  }

  function updateStatus(newStatus: string) {
    setStatusValue(newStatus);
    updateUrl({ newStatus });
  }

  function updateDesigner(newDesigner: string) {
    setDesignerValue(newDesigner);
    updateUrl({ newDesigner });
  }

  function clearFilter() {
    setSearchValue("");
    setStatusValue("All");
    setDesignerValue("All");

    router.push("/?view=active", { scroll: false });
    router.refresh();
  }

  useEffect(() => {
    const timeout = setTimeout(() => {
      updateUrl({ newSearch: searchValue });
    }, 500);

    return () => clearTimeout(timeout);
  }, [searchValue, updateUrl]);

  return (
    <section className="rounded-3xl border border-[#D7E6E4]/30 bg-[#FFFFFF]/95 p-6 shadow-xl shadow-black/20">
      <div className="mb-5">
        <h2 className="text-xl font-bold text-gray-900">Filter Tempahan</h2>
        <p className="text-sm text-gray-500">
          Filter dikemas kini automatik apabila anda menaip atau memilih pilihan.
        </p>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {views.map((item) => {
          const active = currentView === item.value;

          return (
            <button
              key={item.value}
              type="button"
              onClick={() => updateView(item.value)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                active
                  ? "bg-[#073D4D] text-[#E6FFFA]"
                  : "bg-[#E7F2F0] text-[#073D4D] hover:bg-[#D7E6E4]"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="grid gap-3 md:grid-cols-4">
        <input
          type="text"
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          placeholder="Cari invoice / telefon"
          className="rounded-2xl border border-[#D7E6E4]/60 bg-[#F7FBFA] px-4 py-3 text-sm font-semibold text-[#073D4D] outline-none focus:border-[#168A96]"
        />

        <select
          value={statusValue}
          onChange={(e) => updateStatus(e.target.value)}
          className="rounded-2xl border border-[#D7E6E4]/60 bg-[#F7FBFA] px-4 py-3 text-sm font-semibold text-[#073D4D] outline-none focus:border-[#168A96]"
        >
          <option value="All">Semua Status</option>
          {actionStatuses.map((item) => (
            <option key={item} value={item}>
              {getMalayLabel(item)}
            </option>
          ))}
        </select>

        <select
          value={designerValue}
          onChange={(e) => updateDesigner(e.target.value)}
          className="rounded-2xl border border-[#D7E6E4]/60 bg-[#F7FBFA] px-4 py-3 text-sm font-semibold text-[#073D4D] outline-none focus:border-[#168A96]"
        >
          <option value="All">Semua Designer</option>
          {designers.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={clearFilter}
          className="rounded-2xl bg-gray-100 px-5 py-3 text-sm font-bold text-gray-700 hover:bg-gray-200"
        >
          Reset Filter
        </button>
      </div>
    </section>
  );
}
