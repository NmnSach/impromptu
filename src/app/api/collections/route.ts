import { NextResponse } from "next/server";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const { name } = (await request.json()) as { name?: string };
  const trimmedName = name?.trim();

  if (!trimmedName) {
    return NextResponse.json({ error: "Collection name is required." }, { status: 400 });
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("collections")
    .insert({
      user_id: user.id,
      name: trimmedName,
    })
    .select("id, name")
    .single();

  if (error) {
    const duplicateMessage = error.code === "23505" ? "That collection already exists." : error.message;
    return NextResponse.json({ error: duplicateMessage }, { status: 400 });
  }

  return NextResponse.json({ collection: data });
}
