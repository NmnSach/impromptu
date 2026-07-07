import { NextResponse } from "next/server";

import { logPromptEvent } from "@/lib/prompt-service";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const { promptId, collectionId } = (await request.json()) as {
    promptId?: string;
    collectionId?: string | null;
  };

  if (!promptId) {
    return NextResponse.json({ error: "Missing promptId." }, { status: 400 });
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  const admin = createAdminClient();
  const { error } = await admin.from("saved_prompts").upsert(
    {
      user_id: user.id,
      prompt_id: promptId,
      collection_id: collectionId ?? null,
    },
    { onConflict: "user_id,prompt_id" },
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await logPromptEvent(promptId, "save");
  return NextResponse.json({ ok: true });
}
