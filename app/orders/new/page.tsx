import Link from "next/link";
import OrderForm from "@/components/orders/OrderForm";

export default function NewOrderPage() {
  return (
    <main className="min-h-screen bg-orange-50 p-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <Link href="/" className="text-sm font-semibold text-orange-600">
            Back to Dashboard
          </Link>

          <h1 className="mt-3 text-3xl font-bold text-gray-900">
            Open Sales Invoice
          </h1>

          <p className="mt-1 text-gray-500">
            Create the invoice and assign it to the designer for artwork, payment and DTF printing.
          </p>
        </div>

        <OrderForm />
      </div>
    </main>
  );
}
