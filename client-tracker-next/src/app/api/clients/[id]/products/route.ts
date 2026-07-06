import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type Params = { params: Promise<{ id: string }> };

/** POST /api/clients/[id]/products — body: { product_id, qty?, interest?, status? } */
export async function POST(request: Request, { params }: Params) {
  const { id } = await params;
  const supabase = await createClient();
  const body = await request.json();
  if (!body.product_id) {
    return NextResponse.json({ error: "product_id required" }, { status: 400 });
  }
  const { data, error } = await supabase
    .from("client_products")
    .insert({
      client_id: id,
      product_id: body.product_id,
      qty: body.qty ?? 1,
      interest: body.interest ?? "Medium",
      status: body.status ?? "Interested",
    })
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await supabase.from("activities").insert({
    client_id: id,
    label: "Product " + body.product_id + " added to interests",
    type: "prod",
    author: "Admin",
  });

  return NextResponse.json(data, { status: 201 });
}
