type StockStatusBadgeProps = {
  status: string;
};

export default function StockStatusBadge({ status }: StockStatusBadgeProps) {
  const label =
    status === "Out of Stock"
      ? "Stok Habis"
      : status === "Low Stock"
      ? "Stok Rendah"
      : "OK";

  const className =
    status === "Out of Stock"
      ? "bg-red-100 text-red-700"
      : status === "Low Stock"
      ? "bg-[#D7E6E4] text-[#073D4D]"
      : "bg-green-100 text-green-700";

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-bold ${className}`}>
      {label}
    </span>
  );
}
