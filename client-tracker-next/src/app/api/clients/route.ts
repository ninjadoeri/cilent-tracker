import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const CLIENT_SELECT =
  "*, client_products(*), notes(*), activities(*)";

/** GET /api/clients — all clients for the signed-in user, with children */
export async function GET() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("clients")
    .select(CLIENT_SELECT)
    .order("created_at", { ascending: false })
    .order("created_at", { referencedTable: "notes", ascending: false })
    .order("created_at", { referencedTable: "activities", ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

/**
 * POST /api/clients — create a client.
 * Body: client fields + optional { product: { product_id, qty }, note?: string }
 */
export async function POST(request: Request) {
  const supabase = await createClient();
  const body = await request.json();
  const { product, note, ...fields } = body;

  if (!fields.name?.trim() || !fields.phone?.trim()) {
    return NextResponse.json(
      { error: "Client name and phone number are required." },
      { status: 400 }
    );
  }

  const { data: client, error } = await supabase
    .from("clients")
    .insert(fields)
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  if (product?.product_id) {
    await supabase.from("client_products").insert({
      client_id: client.id,
      product_id: product.product_id,
      qty: product.qty ?? 1,
      interest: "Medium",
      status: fields.status ?? "New Lead",
    });
  }
  if (note?.trim()) {
    await supabase
      .from("notes")
      .insert({ client_id: client.id, body: note.trim(), author: "Admin" });
  }
  await supabase.from("activities").insert({
    client_id: client.id,
    label: "Client added",
    type: "add",
    author: "Admin",
  });

  const { data: full } = await supabase
    .from("clients")
    .select(CLIENT_SELECT)
    .eq("id", client.id)
    .single();

  return NextResponse.json(full, { status: 201 });
}
