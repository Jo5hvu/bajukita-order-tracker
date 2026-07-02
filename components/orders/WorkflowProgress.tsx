import { orderStatuses, workflowSteps } from "@/lib/options";
import type { Order } from "@/types/order";

type WorkflowProgressProps = {
  order: Order;
};

function getCurrentStepIndex(status: string | null) {
  const statusIndex = orderStatuses.findIndex((item) => item === status);

  if (statusIndex < 0) return 0;
  if (statusIndex <= 0) return 0;
  if (statusIndex <= 4) return 1;
  if (statusIndex <= 7) return 2;
  if (statusIndex <= 10) return 3;

  return 4;
}

export default function WorkflowProgress({ order }: WorkflowProgressProps) {
  const currentStepIndex = getCurrentStepIndex(order.order_status);

  return (
    <section className="rounded-3xl bg-white/90 p-6 shadow-sm">
      <div className="mb-5">
        <h2 className="text-xl font-bold text-gray-900">Workflow Progress</h2>
        <p className="text-sm text-gray-500">
          Sales opens the invoice, Design prepares artwork and payment, DTF prints,
          Production presses, then Postage closes the order.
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
                  ? "border-orange-300 bg-orange-50"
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
                      ? "bg-orange-500"
                      : complete
                      ? "bg-green-500"
                      : "bg-gray-300"
                  }`}
                />
              </div>

              <p className="text-sm font-semibold text-gray-700">
                {step.status}
              </p>
              <p className="mt-2 text-xs text-gray-500">{step.description}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
