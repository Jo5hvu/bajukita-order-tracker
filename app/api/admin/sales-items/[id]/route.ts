import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { createSupabaseAdminClient } from "@/lib/supabaseAdmin";

type SalesItemRouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function PATCH(request: Request, context: SalesItemRouteContext) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await request.json();
  const updates: Record<string, string | number | boolean> = {};

  if ("item_name" in body) {
    const itemName = String(body.item_name || "").trim();

    if (!itemName) {
      return NextResponse.json(
        { error: "Nama item diperlukan." },
        { status: 400 }
      );
    }

    updates.item_name = itemName;
  }
  if ("base_price" in body) updates.base_price = Number(body.base_price || 0);
  if ("is_active" in body) updates.is_active = Boolean(body.is_active);

  try {
    const supabase = createSupabaseAdminClient();
    const { error } = await supabase
      .from("sales_items")
      .update(updates)
      .eq("id", id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Server error" },
      { status: 500 }
    );
  }
}
