import { getMalayLabel } from "@/lib/translations";

type StatusBadgeProps = {
  label?: string | null;
};

export default function StatusBadge({ label }: StatusBadgeProps) {
  const status = label || "-";
  const normalizedStatus = status.trim().toLowerCase();

  const className =
    normalizedStatus === "customer on hold"
      ? "bg-[#D7E6E4] text-[#073D4D]"
      : status === "Delivered" ||
        status === "Posted" ||
        status === "Production: Posted" ||
        status === "Production: Delivered"
      ? "bg-green-100 text-green-700"
      : status.startsWith("Production:")
      ? "bg-[#D7E6E4] text-[#073D4D]"
      : status.startsWith("DTF:")
      ? "bg-[#168A96] text-white"
      : status.startsWith("Designer:")
      ? "bg-[#073D4D] text-[#E6FFFA]"
      : status.startsWith("Sales:")
      ? "bg-[#E7F2F0] text-[#073D4D]"
      : "bg-gray-100 text-gray-700";

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-bold ${className}`}>
      {getMalayLabel(status)}
    </span>
  );
}
