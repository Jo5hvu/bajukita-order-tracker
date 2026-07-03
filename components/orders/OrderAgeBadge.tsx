import type { Order } from "@/types/order";
import { getOrderAgeLabel, getOrderAgeStatus } from "@/lib/orderAgeUtils";

type OrderAgeBadgeProps = {
  order: Order;
};

export default function OrderAgeBadge({ order }: OrderAgeBadgeProps) {
  const status = getOrderAgeStatus(order);
  const label = getOrderAgeLabel(order);

  const className =
    status === "Overdue"
      ? "bg-red-500 text-white"
      : status === "Customer Urgent"
      ? "bg-[#073D4D] text-[#E6FFFA]"
      : status === "Warning"
      ? "bg-[#D7E6E4] text-[#073D4D]"
      : "bg-gray-100 text-gray-700";

  return (
    <div className="flex flex-col gap-1">
      <span className={`w-fit rounded-full px-3 py-1 text-xs font-bold ${className}`}>
        {label}
      </span>

      {status === "Customer Urgent" && (
        <span className="text-xs font-semibold text-[#168A96]">
          Urgent
        </span>
      )}

      {status === "Warning" && (
        <span className="text-xs font-semibold text-[#168A96]">
          Perhatian
        </span>
      )}

      {status === "Overdue" && (
        <span className="text-xs font-semibold text-red-500">
          Tindakan susulan
        </span>
      )}
    </div>
  );
}
