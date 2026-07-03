const statusLabels: Record<string, string> = {
  Pending: "Belum Selesai",
  Paid: "Sudah Bayar",
  "Not Required": "Tidak Diperlukan",
  Partial: "Sebahagian",
  "Not Started": "Belum Mula",
  "Waiting Customer Details": "Menunggu Maklumat Pelanggan",
  "Design In Progress": "Design Sedang Dibuat",
  "Draft Sent": "Draft Dihantar",
  "Revision Needed": "Perlu Pembetulan",
  "Waiting Approval": "Menunggu Kelulusan",
  Approved: "Diluluskan",
  "Ready to Print": "Sedia Untuk Print",
  Printing: "Sedang Print",
  Printed: "Sudah Print",
  Packing: "Sedang Packing",
  "Ready for Pickup / Delivery": "Sedia Untuk Pickup / Delivery",
  "Delivered / Picked Up": "Dihantar / Diambil",
  Pickup: "Pickup",
  Delivery: "Delivery",
  "Sales: Invoice Opened": "Sales: Invoice Dibuka",
  "Designer: Waiting Customer Design": "Designer: Menunggu Design Pelanggan",
  "Designer: Design In Progress": "Designer: Design Sedang Dibuat",
  "Designer: Waiting Payment": "Designer: Menunggu Bayaran",
  "Designer: Payment Collected": "Designer: Bayaran Diterima",
  "Designer: Sticker Not Enough": "Designer: Sticker Tidak Cukup",
  "Designer: Sticker and Shirt Not Enough": "Designer: Sticker dan Baju Tidak Cukup",
  "DTF: Ready to Print": "DTF: Sedia Untuk Print",
  "DTF: Reprint Ready to Print": "DTF: Reprint Sedia Untuk Print",
  "DTF: Printing": "DTF: Sedang Print",
  "DTF: Reprint Printing": "DTF: Sedang Reprint",
  "DTF: Printed": "DTF: Sudah Print",
  "Production: Ready for Pressing": "Production: Sedia Untuk Pressing",
  "Production: Pressing": "Production: Sedang Pressing",
  "Production: Shirt Not Enough": "Production: Baju Tidak Cukup",
  "Production: Ready for Postage": "Production: Sedia Untuk Postage",
  "Production: Posted": "Production: Sudah Dipos",
  "Production: Delivered": "Production: Sudah Dihantar",
  "Customer on Hold": "Pelanggan Ditahan Sementara",
  "Customer On Hold": "Pelanggan Ditahan Sementara",
  Posted: "Sudah Dipos",
  Delivered: "Sudah Dihantar",
};

export function getMalayLabel(value?: string | null) {
  if (!value) return "-";

  return statusLabels[value] || value;
}

export function getMalayOptionLabel(value: string) {
  return getMalayLabel(value);
}
