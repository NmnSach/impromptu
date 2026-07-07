import { User } from "@supabase/supabase-js";

import { createAdminClient } from "@/lib/supabase/admin";

function generateUsername(user: User) {
  const base =
    user.user_metadata?.user_name ||
    user.user_metadata?.preferred_username ||
    user.email?.split("@")[0] ||
    "creator";

  return `${String(base).toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 16) || "creator"}-${user.id.slice(0, 6)}`;
}

export async function ensureUserProfile(user: User) {
  const admin = createAdminClient();

  const displayName =
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.email?.split("@")[0] ||
    "Prompt creator";

  const { error: userError } = await admin.from("users").upsert(
    {
      id: user.id,
      username: generateUsername(user),
      display_name: displayName,
      is_creator: true,
    },
    { onConflict: "id" },
  );

  if (userError) {
    throw userError;
  }

  const { data: existingCollection } = await admin
    .from("collections")
    .select("id")
    .eq("user_id", user.id)
    .eq("name", "Unsorted")
    .maybeSingle();

  if (!existingCollection) {
    const { error: collectionError } = await admin.from("collections").insert({
      user_id: user.id,
      name: "Unsorted",
    });

    if (collectionError) {
      throw collectionError;
    }
  }
}
