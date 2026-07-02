import type { Order } from "@/types/order";

export type DepartmentKey = "sales" | "designer" | "dtf" | "production" | "postage";

type DepartmentUpdateValue = string | boolean | number | null;

export type DepartmentAction = {
  label: string;
  nextStatus: string;
  allowedFromStatuses?: string[];
  updates?: Record<string, DepartmentUpdateValue>;
};

export type DepartmentConfig = {
  key: DepartmentKey;
  label: string;
  shortLabel: string;
  description: string;
  queueStatuses: string[];
  actions: DepartmentAction[];
};

export const departments: DepartmentConfig[] = [
  {
    key: "sales",
    label: "Sales Dashboard",
    shortLabel: "Sales",
    description: "Invoices opened by sales and waiting for a designer to attend.",
    queueStatuses: ["Sales: Invoice Opened"],
    actions: [
      {
        label: "Customer on Hold",
        nextStatus: "Customer on Hold",
        allowedFromStatuses: ["Sales: Invoice Opened"],
      },
    ],
  },
  {
    key: "designer",
    label: "Designer Dashboard",
    shortLabel: "Designer",
    description:
      "New invoices, customer design work, payment collection and handoff to DTF print.",
    queueStatuses: [
      "Sales: Invoice Opened",
      "Designer: Waiting Customer Design",
      "Designer: Design In Progress",
      "Designer: Waiting Payment",
      "Designer: Payment Collected",
      "Designer: Sticker Not Enough",
    ],
    actions: [
      {
        label: "Start Attend",
        nextStatus: "Designer: Design In Progress",
        allowedFromStatuses: [
          "Sales: Invoice Opened",
          "Designer: Waiting Customer Design",
        ],
        updates: {
          design_status: "Design In Progress",
        },
      },
      {
        label: "Waiting Payment",
        nextStatus: "Designer: Waiting Payment",
        allowedFromStatuses: [
          "Designer: Design In Progress",
          "Designer: Payment Collected",
        ],
        updates: {
          design_status: "Approved",
          full_payment_status: "Pending",
        },
      },
      {
        label: "Payment Collected",
        nextStatus: "DTF: Ready to Print",
        allowedFromStatuses: ["Designer: Waiting Payment"],
        updates: {
          payment_status: "Paid",
          full_payment_status: "Paid",
          print_status: "Ready to Print",
        },
      },
      {
        label: "Send Reprint DTF",
        nextStatus: "DTF: Reprint Ready to Print",
        allowedFromStatuses: ["Designer: Sticker Not Enough"],
        updates: {
          print_status: "Ready to Print",
        },
      },
    ],
  },
  {
    key: "dtf",
    label: "DTF Printer Dashboard",
    shortLabel: "DTF Printer",
    description: "Paid orders that are ready to print, printing, or waiting for production.",
    queueStatuses: [
      "DTF: Ready to Print",
      "DTF: Reprint Ready to Print",
      "DTF: Printing",
      "DTF: Reprint Printing",
      "DTF: Printed",
    ],
    actions: [
      {
        label: "Start Printing",
        nextStatus: "DTF: Printing",
        allowedFromStatuses: ["DTF: Ready to Print"],
        updates: {
          print_status: "Printing",
        },
      },
      {
        label: "Start Reprint",
        nextStatus: "DTF: Reprint Printing",
        allowedFromStatuses: ["DTF: Reprint Ready to Print"],
        updates: {
          print_status: "Printing",
        },
      },
      {
        label: "Mark Printed",
        nextStatus: "Production: Ready for Pressing",
        allowedFromStatuses: [
          "DTF: Printing",
          "DTF: Reprint Printing",
          "DTF: Printed",
        ],
        updates: {
          print_status: "Printed",
        },
      },
    ],
  },
  {
    key: "production",
    label: "Production Dashboard",
    shortLabel: "Production",
    description: "Printed transfers ready for pressing and order packing.",
    queueStatuses: [
      "Production: Ready for Pressing",
      "Production: Pressing",
      "Production: Ready for Postage",
    ],
    actions: [
      {
        label: "Start Pressing",
        nextStatus: "Production: Pressing",
        allowedFromStatuses: ["Production: Ready for Pressing"],
      },
      {
        label: "Ready Postage",
        nextStatus: "Production: Ready for Postage",
        allowedFromStatuses: ["Production: Pressing"],
      },
      {
        label: "Sticker Not Enough",
        nextStatus: "Designer: Sticker Not Enough",
        allowedFromStatuses: [
          "Production: Pressing",
          "Production: Ready for Postage",
        ],
        updates: {
          print_status: "Ready to Print",
        },
      },
    ],
  },
  {
    key: "postage",
    label: "Postage Dashboard",
    shortLabel: "Postage",
    description: "Packed orders waiting for courier, pickup, or final delivery closure.",
    queueStatuses: [
      "Production: Ready for Postage",
      "Production: Posted",
      "Production: Delivered",
    ],
    actions: [
      {
        label: "Mark Posted",
        nextStatus: "Production: Posted",
        allowedFromStatuses: ["Production: Ready for Postage"],
      },
      {
        label: "Mark Delivered",
        nextStatus: "Production: Delivered",
        allowedFromStatuses: ["Production: Posted"],
      },
    ],
  },
];

export function getDepartmentConfig(key: string) {
  return departments.find((department) => department.key === key);
}

export function filterDepartmentOrders(orders: Order[], config: DepartmentConfig) {
  return orders.filter((order) =>
    config.queueStatuses.includes(order.order_status || "")
  );
}

export function getDepartmentActionUpdates(
  order: Order,
  action: DepartmentAction
) {
  const today = new Date().toISOString().slice(0, 10);
  const updates: Record<string, DepartmentUpdateValue> = {
    order_status: action.nextStatus,
    ...(action.updates || {}),
  };

  if (action.nextStatus === "Designer: Design In Progress" && !order.assigned_date) {
    updates.assigned_date = today;
  }

  if (action.nextStatus === "DTF: Ready to Print" && !order.approval_date) {
    updates.approval_date = today;
  }

  if (
    (action.nextStatus === "Production: Posted" ||
      action.nextStatus === "Production: Delivered") &&
    !order.posted_date
  ) {
    updates.posted_date = today;
  }

  if (
    action.nextStatus === "Production: Delivered" &&
    !order.completion_date
  ) {
    updates.completion_date = today;
  }

  return updates;
}
