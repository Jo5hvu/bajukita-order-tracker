export type StockMaterial = {
  id: string;
  material_name: string;
  supplier_name: string | null;
  stock_location: string | null;
  current_stock: number | null;
  current_needed_sheets: number | null;
  minimum_order_qty: number | null;
  reorder_level: number | null;
  extra_defect_buffer: number | null;
  sheet_price: number | null;
  created_at: string | null;
  updated_at: string | null;
};
