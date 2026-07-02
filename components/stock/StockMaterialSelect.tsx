import type { StockMaterial } from "@/types/stock";

type StockMaterialSelectProps = {
  label: string;
  value: string;
  materials: StockMaterial[];
  onChange: (value: string) => void;
};

export default function StockMaterialSelect({
  label,
  value,
  materials,
  onChange,
}: StockMaterialSelectProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-gray-700">
        {label}
      </span>

      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-2xl border border-[#D7E6E4]/60 bg-[#F7FBFA] px-4 py-3 text-[#073D4D] outline-none focus:border-[#168A96]"
      >
        {materials.map((material) => (
          <option key={material.id} value={material.id} className="text-gray-900">
            {material.material_name}
          </option>
        ))}
      </select>
    </label>
  );
}
