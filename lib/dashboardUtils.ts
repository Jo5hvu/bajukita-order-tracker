import type { Order } from "@/types/order";
import { isOrderOverdue } from "@/lib/orderUtils";
import { isCompletedOrder } from "@/lib/orderStatusUtils";

export function getDashboardSummary(orders: Order[]) {
  const totalOrders = orders.length;

  const designPending = orders.filter(
    (order) =>
      order.design_status === "Not Started" ||
      order.design_status === "Waiting Customer Details" ||
      order.order_status === "Designer: Waiting Customer Design" ||
      order.order_status === "Designer: Design In Progress"
  ).length;

  const waitingApproval = orders.filter(
    (order) =>
      order.design_status === "Waiting Approval" ||
      order.order_status === "Designer: Waiting Payment"
  ).length;

  const readyToPrint = orders.filter(
    (order) =>
      order.order_status === "Ready to Print" ||
      order.order_status === "DTF: Ready to Print" ||
      order.order_status === "DTF: Reprint Ready to Print" ||
      order.print_status === "Ready to Print"
  ).length;

  const printing = orders.filter(
    (order) =>
      order.order_status === "Printing" ||
      order.order_status === "DTF: Printing" ||
      order.order_status === "DTF: Reprint Printing" ||
      order.print_status === "Printing"
  ).length;

  const completed = orders.filter(
    (order) =>
      isCompletedOrder(order)
  ).length;

  const overdue = orders.filter((order) =>
    isOrderOverdue(order.design_deadline, order.completion_date)
  ).length;

  const totalUnpaidBalance = orders.reduce((sum, order) => {
    const isCompleted = isCompletedOrder(order);

    if (isCompleted) return sum;

    return sum + Number(order.balance_amount || 0);
  }, 0);

  return {
    totalOrders,
    designPending,
    waitingApproval,
    readyToPrint,
    printing,
    completed,
    overdue,
    totalUnpaidBalance,
  };
}
