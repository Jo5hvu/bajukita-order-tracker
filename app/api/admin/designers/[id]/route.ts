import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { createSupabaseAdminClient } from "@/lib/supabaseAdmin";

type DesignerRouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function PATCH(request: Request, context: DesignerRouteContext) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await request.json();
  const updates: Record<string, string | number | boolean> = {};

  if ("name" in body) {
    const name = String(body.name || "").trim();

    if (!name) {
      return NextResponse.json(
        { error: "Nama designer diperlukan." },
        { status: 400 }
      );
    }

    updates.name = name;
  }
  if ("sort_order" in body) updates.sort_order = Number(body.sort_order || 0);
  if ("is_active" in body) updates.is_active = Boolean(body.is_active);

  try {
    const supabase = createSupabaseAdminClient();
    const { error } = await supabase
      .from("designers")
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
