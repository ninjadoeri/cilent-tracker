import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** GET /api/products — product catalog */
export async function GET() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("products").select("*").order("id");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
