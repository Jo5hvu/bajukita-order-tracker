import type { Order } from "@/types/order";
import { getPrimaryOrderGroup } from "@/lib/orderStatusUtils";

type DashboardCardsProps = {
  orders?: Order[];
};

type StatusGroup = {
  label: string;
  count: number;
  color: string;
};

function getOrderGroups(orders: Order[]): StatusGroup[] {
  const groups = {
    sales: 0,
    designer: 0,
    dtfPrint: 0,
    production: 0,
    postage: 0,
    onHold: 0,
    completed: 0,
    other: 0,
  };

  orders.forEach((order) => {
    const group = getPrimaryOrderGroup(order);

    if (group === "sales") {
      groups.sales += 1;
    }

    if (group === "designer") {
      groups.designer += 1;
    }

    if (group === "dtfPrint") {
      groups.dtfPrint += 1;
    }

    if (group === "production") {
      groups.production += 1;
    }

    if (group === "postage") {
      groups.postage += 1;
    }

    if (group === "onHold") {
      groups.onHold += 1;
    }

    if (group === "completed") {
      groups.completed += 1;
    }

    if (group === "other") {
      groups.other += 1;
    }
  });

  return [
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
    {
      label: "Lain-lain",
      count: groups.other,
      color: "#9ca3af",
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
          Setiap tempahan dikira sekali sahaja mengikut status semasa.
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
