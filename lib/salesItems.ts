import { materials } from "@/lib/options";
import { shirtBasePrices } from "@/lib/shirtPricing";
import type { SalesItem } from "@/types/salesItem";

export const fallbackSalesItems: SalesItem[] = materials.map((itemName) => ({
  id: itemName,
  item_name: itemName,
  base_price: shirtBasePrices[itemName as keyof typeof shirtBasePrices] || 0,
  is_active: true,
  created_at: "",
  updated_at: "",
}));

export function getActiveSalesItems(items: SalesItem[]) {
  return items.filter((item) => item.is_active);
}

export function getSalesItemNames(items: SalesItem[]) {
  return items.map((item) => item.item_name);
}

export function getSalesItemPrice(items: SalesItem[], itemName: string) {
  const item = items.find((salesItem) => salesItem.item_name === itemName);

  return Number(item?.base_price || 0);
}
