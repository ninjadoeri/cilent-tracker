import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** POST /api/push/subscribe — body: { token } (FCM registration token) */
export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  const uid = userData.user?.id;
  if (!uid) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { token } = await request.json();
  if (!token) return NextResponse.json({ error: "token required" }, { status: 400 });

  const { error } = await supabase
    .from("push_tokens")
    .upsert({ token, user_id: uid }, { onConflict: "token" });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
