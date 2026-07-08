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
    label: "Dashboard Sales",
    shortLabel: "Sales",
    description: "Invoice yang dibuka oleh sales dan tempahan pelanggan yang ditahan sementara.",
    queueStatuses: ["Sales: Invoice Opened", "Customer on Hold"],
    actions: [
      {
        label: "Tahan Pelanggan",
        nextStatus: "Customer on Hold",
        allowedFromStatuses: ["Sales: Invoice Opened"],
      },
      {
        label: "Aktifkan Semula",
        nextStatus: "Sales: Invoice Opened",
        allowedFromStatuses: ["Customer on Hold"],
      },
    ],
  },
  {
    key: "designer",
    label: "Dashboard Designer",
    shortLabel: "Designer",
    description:
      "Invoice baru, kerja design pelanggan, kutipan bayaran dan handoff ke DTF print.",
    queueStatuses: [
      "Sales: Invoice Opened",
      "Designer: Waiting Customer Design",
      "Designer: Design In Progress",
      "Designer: Waiting Payment",
      "Designer: Payment Collected",
      "Designer: Sticker Not Enough",
      "Designer: Sticker and Shirt Not Enough",
    ],
    actions: [
      {
        label: "Bayaran Diterima",
        nextStatus: "Designer: Payment Collected",
        allowedFromStatuses: [
          "Sales: Invoice Opened",
          "Designer: Waiting Customer Design",
          "Designer: Design In Progress",
          "Designer: Waiting Payment",
        ],
        updates: {
          payment_status: "Paid",
          full_payment_status: "Paid",
          design_status: "Approved",
        },
      },
      {
        label: "Print DTF",
        nextStatus: "DTF: Ready to Print",
        allowedFromStatuses: [
          "Designer: Payment Collected",
          "Designer: Sticker Not Enough",
          "Designer: Sticker and Shirt Not Enough",
        ],
        updates: {
          print_status: "Ready to Print",
        },
      },
    ],
  },
  {
    key: "dtf",
    label: "Dashboard Printer DTF",
    shortLabel: "DTF Printer",
    description: "Tempahan berbayar yang sedia untuk print, sedang print, atau menunggu production.",
    queueStatuses: [
      "DTF: Ready to Print",
      "DTF: Reprint Ready to Print",
      "DTF: Printing",
      "DTF: Reprint Printing",
      "DTF: Printed",
    ],
    actions: [
      {
        label: "Done Print",
        nextStatus: "Production: Ready for Pressing",
        allowedFromStatuses: [
          "DTF: Ready to Print",
          "DTF: Reprint Ready to Print",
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
    label: "Dashboard Production",
    shortLabel: "Production",
    description: "Transfer yang sudah print dan sedia untuk pressing serta packing tempahan.",
    queueStatuses: [
      "Production: Ready for Pressing",
      "Production: Shirt Not Enough",
    ],
    actions: [
      {
        label: "Siap Untuk Dipos",
        nextStatus: "Production: Ready for Postage",
        allowedFromStatuses: [
          "Production: Ready for Pressing",
          "Production: Shirt Not Enough",
        ],
      },
      {
        label: "DTF Sticker Tidak Cukup",
        nextStatus: "Designer: Sticker Not Enough",
        allowedFromStatuses: [
          "Production: Ready for Pressing",
          "Production: Shirt Not Enough",
        ],
        updates: {
          print_status: "Ready to Print",
        },
      },
      {
        label: "Baju Tidak Cukup",
        nextStatus: "Production: Shirt Not Enough",
        allowedFromStatuses: [
          "Production: Ready for Pressing",
        ],
      },
      {
        label: "Sticker & Baju Tidak Cukup",
        nextStatus: "Designer: Sticker and Shirt Not Enough",
        allowedFromStatuses: [
          "Production: Ready for Pressing",
          "Production: Shirt Not Enough",
        ],
        updates: {
          print_status: "Ready to Print",
        },
      },
    ],
  },
  {
    key: "postage",
    label: "Dashboard Postage",
    shortLabel: "Postage",
    description: "Tempahan yang sudah packing dan menunggu courier, pickup, atau penutupan delivery.",
    queueStatuses: [
      "Production: Ready for Postage",
      "Production: Posted",
      "Production: Delivered",
    ],
    actions: [
      {
        label: "Tanda Sudah Dipos",
        nextStatus: "Production: Posted",
        allowedFromStatuses: ["Production: Ready for Postage"],
      },
      {
        label: "Tanda Sudah Dihantar",
        nextStatus: "Production: Delivered",
        allowedFromStatuses: ["Production: Posted"],
      },
    ],
  },
];

export function getDepartmentConfig(key: string) {
  return departments.find((department) => department.key === key);
}

export function getDepartmentActionStatuses() {
  const statuses: string[] = [];

  departments.forEach((department) => {
    department.actions.forEach((action) => {
      if (!statuses.includes(action.nextStatus)) {
        statuses.push(action.nextStatus);
      }
    });
  });

  return statuses;
}

export function getDepartmentStatuses() {
  const statuses: string[] = [];

  departments.forEach((department) => {
    [...department.queueStatuses, ...department.actions.map((action) => action.nextStatus)]
      .forEach((status) => {
        if (!statuses.includes(status)) {
          statuses.push(status);
        }
      });
  });

  return statuses;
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
