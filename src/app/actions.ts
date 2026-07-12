"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { ensureUserProfile } from "@/lib/auth";
import { generatePromptSlug } from "@/lib/slug";
import { parseTags } from "@/lib/utils";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { ActionState, ContentType, Database, ToolKey } from "@/lib/types";

function getString(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function getRole(formData: FormData) {
  return getString(formData, "role") === "creator";
}

export async function signupAction(
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const email = getString(formData, "email");
  const password = getString(formData, "password");
  const isCreator = getRole(formData);
  const supabase = createClient();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  if (data.user) {
    await ensureUserProfile(data.user, { isCreator });
  }

  redirect("/home");
}

export async function loginAction(
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const email = getString(formData, "email");
  const password = getString(formData, "password");
  const supabase = createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: error.message };
  }

  if (data.user) {
    await ensureUserProfile(data.user);
  }

  redirect("/home");
}

export async function createPromptAction(
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const supabase = createClient();
  const admin = createAdminClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const title = getString(formData, "title");
  const bodyText = getString(formData, "body_text");
  const description = getString(formData, "description") || null;
  const tool = getString(formData, "tool") as ToolKey;
  const contentType = getString(formData, "content_type") as ContentType;
  const toolOtherLabel = getString(formData, "tool_other_label") || null;
  const tags = parseTags(getString(formData, "tags"));
  const isPaid = formData.get("is_paid") === "on";
  const priceRaw = getString(formData, "price_cents");
  const priceCents = isPaid ? Number(priceRaw || "0") : null;

  if (!title || !bodyText) {
    return { error: "Title and prompt body are required." };
  }

  if (isPaid && (!priceCents || Number.isNaN(priceCents) || priceCents < 50)) {
    return { error: "Paid prompts need a valid price of at least 50 cents." };
  }

  const slug = generatePromptSlug(title);
  const payload: Database["public"]["Tables"]["prompts"]["Insert"] = {
    creator_id: user.id,
    title,
    body_text: bodyText,
    description,
    tool,
    tool_other_label: tool === "other" ? toolOtherLabel : null,
    content_type: contentType,
    tags,
    is_paid: isPaid,
    price_cents: priceCents,
    slug,
  };

  const { error } = await admin.from("prompts").insert(payload);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard");
  redirect(`/dashboard?created=${slug}`);
}

export async function updatePromptAction(
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const supabase = createClient();
  const admin = createAdminClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const promptId = getString(formData, "prompt_id");
  const title = getString(formData, "title");
  const bodyText = getString(formData, "body_text");
  const description = getString(formData, "description") || null;
  const tool = getString(formData, "tool") as ToolKey;
  const contentType = getString(formData, "content_type") as ContentType;
  const toolOtherLabel = getString(formData, "tool_other_label") || null;
  const tags = parseTags(getString(formData, "tags"));
  const isPaid = formData.get("is_paid") === "on";
  const priceRaw = getString(formData, "price_cents");
  const priceCents = isPaid ? Number(priceRaw || "0") : null;

  if (!promptId) {
    return { error: "Missing prompt id." };
  }

  const payload: Database["public"]["Tables"]["prompts"]["Update"] = {
    title,
    body_text: bodyText,
    description,
    tool,
    tool_other_label: tool === "other" ? toolOtherLabel : null,
    content_type: contentType,
    tags,
    is_paid: isPaid,
    price_cents: priceCents,
  };

  const { error } = await admin
    .from("prompts")
    .update(payload)
    .eq("id", promptId)
    .eq("creator_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/${promptId}/edit`);
  redirect("/dashboard");
}
