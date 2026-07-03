import type { Order } from "@/types/order";
import { getOrderAgeStatus } from "@/lib/orderAgeUtils";

type DashboardCardsProps = {
  orders?: Order[];
};

type StatusGroup = {
  label: string;
  count: number;
  color: string;
};

function normalizeStatus(order: Order) {
  return (order.order_status || "").trim().toLowerCase();
}

function isCompletedOrder(order: Order) {
  const status = normalizeStatus(order);

  return (
    status === "posted" ||
    status === "delivered" ||
    status === "production: posted" ||
    status === "production: delivered"
  );
}

function isOnHoldOrder(order: Order) {
  return normalizeStatus(order) === "customer on hold";
}

function isPriorityOrder(order: Order) {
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

function getOrderGroups(orders: Order[]): StatusGroup[] {
  const groups = {
    priority: 0,
    sales: 0,
    designer: 0,
    dtfPrint: 0,
    production: 0,
    postage: 0,
    onHold: 0,
    completed: 0,
  };

  orders.forEach((order) => {
    // These counts are independent.
    // One order can be counted in more than one category.

    if (isPriorityOrder(order)) {
      groups.priority += 1;
    }

    const status = normalizeStatus(order);

    if (status.startsWith("sales:")) {
      groups.sales += 1;
    }

    if (status.startsWith("designer:")) {
      groups.designer += 1;
    }

    if (status.startsWith("dtf:")) {
      groups.dtfPrint += 1;
    }

    if (status.startsWith("production:")) {
      groups.production += 1;
    }

    if (
      status === "production: ready for postage" ||
      status === "production: posted" ||
      status === "production: delivered"
    ) {
      groups.postage += 1;
    }

    if (isOnHoldOrder(order)) {
      groups.onHold += 1;
    }

    if (isCompletedOrder(order)) {
      groups.completed += 1;
    }

  });

  return [
    {
      label: "Keutamaan",
      count: groups.priority,
      color: "#ef4444",
    },
    {
      label: "Sales",
      count: groups.sales,
      color: "#38A7B2",
    },
    {
      label: "Designer",
      count: groups.designer,
      color: "#073D4D",
    },
    {
      label: "DTF Print",
      count: groups.dtfPrint,
      color: "#26B6C6",
    },
    {
      label: "Production",
      count: groups.production,
      color: "#5F7376",
    },
    {
      label: "Postage",
      count: groups.postage,
      color: "#14b8a6",
    },
    {
      label: "Ditahan",
      count: groups.onHold,
      color: "#eab308",
    },
    {
      label: "Selesai",
      count: groups.completed,
      color: "#22c55e",
    },
  ];
}

function buildConicGradient(groups: StatusGroup[], total: number) {
  if (total === 0) {
    return "conic-gradient(#e5e7eb 0% 100%)";
  }

  let currentPercentage = 0;

  const gradientParts = groups
    .filter((group) => group.count > 0)
    .map((group) => {
      const percentage = (group.count / total) * 100;
      const start = currentPercentage;
      const end = currentPercentage + percentage;

      currentPercentage = end;

      return `${group.color} ${start}% ${end}%`;
    });

  return `conic-gradient(${gradientParts.join(", ")})`;
}

export default function DashboardCards({ orders = [] }: DashboardCardsProps) {
  const groups = getOrderGroups(orders);
  const totalUniqueOrders = orders.length;
  const totalCategoryCount = groups.reduce((sum, group) => sum + group.count, 0);
  const chartBackground = buildConicGradient(groups, totalCategoryCount);

  return (
    <section className="rounded-3xl border border-[#D7E6E4] bg-white/95 p-6 shadow-xl shadow-[#073D4D]/10">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">
          Ringkasan Status Tempahan
        </h2>
        <p className="text-sm text-gray-500">
          Jumlah dipaparkan mengikut kategori. Keutamaan mungkin bertindih dengan status lain.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[320px_1fr] lg:items-center">
        <div className="flex justify-center">
          <div
            className="relative flex h-64 w-64 items-center justify-center rounded-full"
            style={{
              background: chartBackground,
            }}
          >
            <div className="flex h-36 w-36 flex-col items-center justify-center rounded-full border border-[#D7E6E4] bg-[#073D4D] shadow-sm">
              <p className="text-3xl font-bold text-[#E6FFFA]">
                {totalUniqueOrders}
              </p>
              <p className="text-sm font-semibold text-[#BFD6D4]">
                Jumlah Tempahan
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {groups.map((group) => (
            <div
              key={group.label}
              className="rounded-2xl border border-[#D7E6E4] bg-[#F7FBFA] p-4 shadow-sm"
            >
              <div className="mb-2 flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: group.color }}
                />
                <p className="text-sm font-bold text-gray-700">
                  {group.label}
                </p>
              </div>

              <p className="text-2xl font-bold text-gray-900">
                {group.count}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
