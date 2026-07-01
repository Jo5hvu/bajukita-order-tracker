export const shirtBasePrices = {
  "Lengan Pendek microfiber": 14.9,
  "Lengan Pendek cotton": 15.9,
  "Lengan Panjang": 18.9,
  Muslimah: 24.9,
  Berkolar: 22.9,
} as const;

export const extraSizePrices = {
  S: 0,
  M: 0,
  L: 0,
  XL: 0,
  "2XL": 0,
  "3XL": 2.5,
  "4XL": 5,
  "5XL": 7.5,
  "6XL": 10,
  "7XL": 12.5,
} as const;

export type ShirtType = keyof typeof shirtBasePrices;
export type ShirtSize = keyof typeof extraSizePrices;

export function getShirtUnitPrice(shirtType: string, size: string) {
  const basePrice = shirtBasePrices[shirtType as ShirtType] || 0;
  const extraSizePrice = extraSizePrices[size as ShirtSize] || 0;

  return basePrice + extraSizePrice;
}

export function calculateShirtTotal(shirtType: string, size: string, quantity: number) {
  const unitPrice = getShirtUnitPrice(shirtType, size);
  const total = unitPrice * Math.max(quantity, 0);

  return Math.round(total * 100) / 100;
}
