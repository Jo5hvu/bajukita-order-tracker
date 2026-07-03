import { workflowSteps } from "@/lib/options";
import { getMalayLabel } from "@/lib/translations";
import type { Order } from "@/types/order";

type WorkflowProgressProps = {
  order: Order;
};

function getCurrentStepIndex(status: string | null) {
  const currentStatus = status || "";

  if (currentStatus.startsWith("Sales:")) return 0;
  if (currentStatus.startsWith("Designer:")) return 1;
  if (currentStatus.startsWith("DTF:")) return 2;
  if (
    currentStatus === "Production: Ready for Postage" ||
    currentStatus === "Production: Posted" ||
    currentStatus === "Production: Delivered"
  ) {
    return 4;
  }
  if (currentStatus.startsWith("Production:")) return 3;

  return 0;
}

export default function WorkflowProgress({ order }: WorkflowProgressProps) {
  const currentStepIndex = getCurrentStepIndex(order.order_status);

  return (
    <section className="rounded-3xl border border-[#D7E6E4]/30 bg-[#FFFFFF]/95 p-6 shadow-xl shadow-black/20">
      <div className="mb-5">
        <h2 className="text-xl font-bold text-gray-900">Progress Workflow</h2>
        <p className="text-sm text-gray-500">
          Sales buka invoice, Design sediakan artwork dan bayaran, DTF buat print,
          Production buat pressing, kemudian Postage tutup tempahan. Jika sticker
          tidak cukup, status akan hantar semula kepada Designer dan DTF untuk reprint.
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-5">
        {workflowSteps.map((step, index) => {
          const active = index === currentStepIndex;
          const complete = index < currentStepIndex;

          return (
            <div
              key={step.department}
              className={`rounded-2xl border p-4 ${
                active
                  ? "border-[#168A96] bg-[#E7F2F0]"
                  : complete
                  ? "border-green-200 bg-green-50"
                  : "border-gray-200 bg-gray-50"
              }`}
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="font-bold text-gray-900">{step.department}</p>
                <span
                  className={`h-3 w-3 rounded-full ${
                    active
                      ? "bg-[#168A96]"
                      : complete
                      ? "bg-green-500"
                      : "bg-gray-300"
                  }`}
                />
              </div>

              <p className="text-sm font-semibold text-gray-700">
                {getMalayLabel(step.status)}
              </p>
              <p className="mt-2 text-xs text-gray-500">{step.description}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
