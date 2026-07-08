import Link from "next/link";
import { redirect } from "next/navigation";
import LogoBackground from "@/components/layout/LogoBackground";
import {
  getAdminAuthSetupError,
  isAdminAuthenticated,
} from "@/lib/adminAuth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type AdminLoginPageProps = {
  searchParams?: Promise<{
    error?: string;
  }>;
};

export default async function AdminLoginPage({
  searchParams,
}: AdminLoginPageProps) {
  if (await isAdminAuthenticated()) {
    redirect("/admin");
  }

  const query = await searchParams;
  const setupError = getAdminAuthSetupError();

  return (
    <LogoBackground>
      <div className="mx-auto flex min-h-[70vh] max-w-md items-center">
        <section className="w-full rounded-3xl border border-[#D7E6E4]/30 bg-[#FFFFFF]/95 p-6 shadow-xl shadow-black/20">
          <Link href="/" className="text-sm font-semibold text-[#168A96]">
            Kembali ke Dashboard
          </Link>

          <h1 className="mt-4 text-3xl font-bold text-gray-900">
            Admin Login
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Masukkan kata laluan admin untuk urus designer dan item jualan.
          </p>

          {setupError && (
            <div className="mt-5 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-700">
              {setupError}
            </div>
          )}

          {query?.error && !setupError && (
            <div className="mt-5 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-700">
              Kata laluan admin tidak betul.
            </div>
          )}

          <form action="/api/admin/login" method="post" className="mt-5 space-y-4">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-gray-900">
                Kata Laluan Admin
              </span>
              <input
                type="password"
                name="password"
                disabled={Boolean(setupError)}
                className="w-full rounded-2xl border border-[#D7E6E4]/60 bg-[#F7FBFA] px-4 py-3 text-[#073D4D] outline-none focus:border-[#168A96] disabled:opacity-60"
                required
              />
            </label>

            <button
              type="submit"
              disabled={Boolean(setupError)}
              className="w-full rounded-full bg-[#073D4D] px-5 py-4 font-bold text-[#E6FFFA] shadow-sm disabled:opacity-60"
            >
              Masuk Admin
            </button>
          </form>
        </section>
      </div>
    </LogoBackground>
  );
}
