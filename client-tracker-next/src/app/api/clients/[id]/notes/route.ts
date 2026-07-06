import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type Params = { params: Promise<{ id: string }> };

/** POST /api/clients/[id]/notes — body: { body: string } */
export async function POST(request: Request, { params }: Params) {
  const { id } = await params;
  const supabase = await createClient();
  const { body } = await request.json();
  if (!body?.trim()) {
    return NextResponse.json({ error: "Note body required" }, { status: 400 });
  }
  const { data, error } = await supabase
    .from("notes")
    .insert({ client_id: id, body: body.trim(), author: "Admin" })
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
