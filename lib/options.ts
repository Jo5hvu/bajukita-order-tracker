export const materials = [
  "Lengan Pendek microfiber",
  "Lengan Pendek cotton",
  "Lengan Panjang",
  "Muslimah",
  "Berkolar",
];

export const shirtSizes = [
  "S",
  "M",
  "L",
  "XL",
  "2XL",
  "3XL",
  "4XL",
  "5XL",
  "6XL",
  "7XL",
];

export const designers = [
  "Aimi", 
  "Nadiah",
  "Rina",
  "Idah",
  "Aina",
];

export const depositStatuses = ["Pending", "Paid", "Not Required"];

export const designStatuses = [
  "Not Started",
  "Waiting Customer Details",
  "Design In Progress",
  "Draft Sent",
  "Revision Needed",
  "Waiting Approval",
  "Approved",
];

export const orderStatuses = [
  "Sales: Invoice Opened",
  "Designer: Waiting Customer Design",
  "Designer: Design In Progress",
  "Designer: Waiting Payment",
  "Designer: Payment Collected",
  "Designer: Sticker Not Enough",
  "DTF: Ready to Print",
  "DTF: Reprint Ready to Print",
  "DTF: Printing",
  "DTF: Reprint Printing",
  "DTF: Printed",
  "Production: Ready for Pressing",
  "Production: Pressing",
  "Production: Ready for Postage",
  "Production: Posted",
  "Production: Delivered",
  "Customer on Hold",
];

export const paymentStatuses = ["Pending", "Paid", "Partial"];

export const printStatuses = [
  "Not Started",
  "Ready to Print",
  "Printing",
  "Printed",
  "Packing",
  "Ready for Pickup / Delivery",
  "Delivered / Picked Up",
];

export const deliveryMethods = ["Pickup", "Delivery"];

export const workflowSteps = [
  {
    department: "Sales",
    status: "Sales: Invoice Opened",
    description: "Invoice opened and order details captured.",
  },
  {
    department: "Designer",
    status: "Designer: Design In Progress",
    description: "Designer works with customer and collects payment.",
  },
  {
    department: "DTF Print",
    status: "DTF: Ready to Print",
    description: "Approved DTF sticker artwork is sent for printing.",
  },
  {
    department: "Production",
    status: "Production: Ready for Pressing",
    description: "Production presses the DTF sticker and prepares postage.",
  },
  {
    department: "Postage",
    status: "Production: Posted",
    description: "Parcel is posted or marked delivered.",
  },
];
