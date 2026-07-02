type StatusBadgeProps = {
  label?: string | null;
};

export default function StatusBadge({ label }: StatusBadgeProps) {
  const status = label || "-";

  const className =
    status === "Customer On Hold"
      ? "bg-yellow-100 text-yellow-700"
      : status === "Delivered" ||
        status === "Posted" ||
        status === "Production: Posted" ||
        status === "Production: Delivered"
      ? "bg-green-100 text-green-700"
      : status.startsWith("Production:")
      ? "bg-blue-100 text-blue-700"
      : status.startsWith("DTF:")
      ? "bg-purple-100 text-purple-700"
      : status.startsWith("Designer:")
      ? "bg-orange-100 text-orange-700"
      : status.startsWith("Sales:")
      ? "bg-sky-100 text-sky-700"
      : "bg-gray-100 text-gray-700";

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-bold ${className}`}>
      {status}
    </span>
  );
}
