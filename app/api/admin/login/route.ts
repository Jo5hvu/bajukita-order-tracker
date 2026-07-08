import { NextResponse } from "next/server";
import {
  adminSessionCookieName,
  createAdminSessionValue,
  getAdminSessionCookieOptions,
  verifyAdminPassword,
} from "@/lib/adminAuth";

export async function POST(request: Request) {
  const formData = await request.formData();
  const password = String(formData.get("password") || "");
  const redirectUrl = new URL("/admin", request.url);

  if (!verifyAdminPassword(password)) {
    return NextResponse.redirect(new URL("/admin/login?error=1", request.url));
  }

  const response = NextResponse.redirect(redirectUrl);
  response.cookies.set(
    adminSessionCookieName,
    createAdminSessionValue(),
    getAdminSessionCookieOptions()
  );

  return response;
}
