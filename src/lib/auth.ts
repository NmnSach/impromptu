import { User } from "@supabase/supabase-js";

import { createAdminClient } from "@/lib/supabase/admin";
import { Database } from "@/lib/types";

function generateUsername(user: User) {
  const base =
    user.user_metadata?.user_name ||
    user.user_metadata?.preferred_username ||
    user.email?.split("@")[0] ||
    "creator";

  return `${String(base).toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 16) || "creator"}-${user.id.slice(0, 6)}`;
}

export async function ensureUserProfile(
  user: User,
  options?: {
    isCreator?: boolean;
  },
) {
  const admin = createAdminClient();

  const displayName =
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.email?.split("@")[0] ||
    "impromptu creator";

  const { data: existingUser } = await admin
    .from("users")
    .select("is_creator")
    .eq("id", user.id)
    .maybeSingle();

  const profile: Database["public"]["Tables"]["users"]["Insert"] = {
    id: user.id,
    username: generateUsername(user),
    display_name: displayName,
    is_creator: options?.isCreator ?? existingUser?.is_creator ?? false,
  };

  const { error: userError } = await admin.from("users").upsert(
    profile,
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
