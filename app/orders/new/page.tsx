import Link from "next/link";
import OrderForm from "@/components/orders/OrderForm";
import LogoBackground from "@/components/layout/LogoBackground";

export default function NewOrderPage() {
  return (
    <LogoBackground>
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="rounded-3xl border border-[#D7E6E4]/30 bg-[#FFFFFF]/95 p-6 shadow-xl shadow-black/20">
          <Link href="/" className="text-sm font-semibold text-[#168A96]">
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
    </LogoBackground>
  );
}
