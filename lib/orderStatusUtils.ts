import type { Order } from "@/types/order";
import { getOrderAgeStatus } from "@/lib/orderAgeUtils";

export function normalizeOrderStatus(order: Order) {
  return (order.order_status || "").trim().toLowerCase();
}

export function isCompletedOrder(order: Order) {
  const status = normalizeOrderStatus(order);

  return (
    status === "posted" ||
    status === "delivered" ||
    status === "production: posted" ||
    status === "production: delivered"
  );
}

export function isOnHoldOrder(order: Order) {
  return normalizeOrderStatus(order) === "customer on hold";
}

export function isPriorityOrder(order: Order) {
  const ageStatus = getOrderAgeStatus(order);

  if (isCompletedOrder(order)) return false;
  if (isOnHoldOrder(order)) return false;

  return (
    Boolean(order.is_urgent) ||
    Boolean(order.has_customer_design) ||
    ageStatus === "Overdue" ||
    ageStatus === "Warning" ||
    ageStatus === "Customer Urgent"
  );
}

export function isActiveOrder(order: Order) {
  return !isCompletedOrder(order) && !isOnHoldOrder(order);
}

export function getPrimaryOrderGroup(order: Order) {
  const status = normalizeOrderStatus(order);

  if (isOnHoldOrder(order)) return "onHold";
  if (isCompletedOrder(order)) return "completed";
  if (status.startsWith("sales:")) return "sales";
  if (status.startsWith("designer:")) return "designer";
  if (status.startsWith("dtf:")) return "dtfPrint";

  if (status === "production: ready for postage") {
    return "postage";
  }

  if (status.startsWith("production:")) {
    return "production";
  }

  return "other";
}

export function isOrderInDashboardView(order: Order, view: string) {
  const primaryGroup = getPrimaryOrderGroup(order);

  if (view === "sales") return primaryGroup === "sales";
  if (view === "designer-work") return primaryGroup === "designer";
  if (view === "dtf-print") return primaryGroup === "dtfPrint";
  if (view === "production") return primaryGroup === "production";
  if (view === "postage") return primaryGroup === "postage";
  if (view === "priority") return isPriorityOrder(order);
  if (view === "on-hold") return primaryGroup === "onHold";
  if (view === "completed") return primaryGroup === "completed";
  if (view === "all") return true;

  return isActiveOrder(order);
}
