import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type Params = { params: Promise<{ id: string }> };

const CLIENT_SELECT = "*, client_products(*), notes(*), activities(*)";

/** GET /api/clients/[id] */
export async function GET(_request: Request, { params }: Params) {
  const { id } = await params;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("clients")
    .select(CLIENT_SELECT)
    .eq("id", id)
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 404 });
  return NextResponse.json(data);
}

/**
 * PATCH /api/clients/[id] — partial update.
 * Body: any client columns + optional activity: { label, type } to log.
 */
export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params;
  const supabase = await createClient();
  const body = await request.json();
  const { activity, ...fields } = body;

  const allowed = [
    "name", "phone", "alt_phones", "email", "address", "status",
    "followup_date", "followup_time", "reminder_on", "reminder_freq",
    "staff", "last_contacted",
  ];
  const patch: Record<string, unknown> = {};
  for (const k of allowed) if (k in fields) patch[k] = fields[k];

  if (Object.keys(patch).length > 0) {
    const { error } = await supabase.from("clients").update(patch).eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (activity?.label) {
    await supabase.from("activities").insert({
      client_id: id,
      label: activity.label,
      type: activity.type ?? "status",
      author: "Admin",
    });
  }

  const { data, error } = await supabase
    .from("clients")
    .select(CLIENT_SELECT)
    .eq("id", id)
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

/** DELETE /api/clients/[id] */
export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params;
  const supabase = await createClient();
  const { error } = await supabase.from("clients").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
