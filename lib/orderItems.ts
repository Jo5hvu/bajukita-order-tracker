import type { Order, OrderItem } from "@/types/order";

export function normalizeOrderItems(order: Order): OrderItem[] {
  if (Array.isArray(order.order_items) && order.order_items.length > 0) {
    return order.order_items
      .map((item) => ({
        material: item.material || "",
        size: item.size || "",
        quantity: Number(item.quantity || 0),
        unit_price: Number(item.unit_price || 0),
        total_amount: Number(item.total_amount || 0),
      }))
      .filter((item) => item.material && item.quantity > 0);
  }

  if (!order.material && !order.quantity) {
    return [];
  }

  return [
    {
      material: order.material || "",
      size: order.size || order.shape || "",
      quantity: Number(order.quantity || 0),
      unit_price: Number(order.price_per_package || 0),
      total_amount: Number(order.total_amount || 0),
    },
  ].filter((item) => item.material && item.quantity > 0);
}

export function getOrderItemsSummary(order: Order) {
  const items = normalizeOrderItems(order);
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = items.reduce((sum, item) => sum + item.total_amount, 0);
  const firstItem = items[0];

  return {
    items,
    firstItem,
    itemCount: items.length,
    totalQuantity,
    totalAmount,
  };
}
