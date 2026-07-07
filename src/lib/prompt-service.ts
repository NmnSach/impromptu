import Stripe from "stripe";

import { getServerEnv } from "@/lib/env";
import { PromptEventType, PromptViewModel } from "@/lib/types";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export async function getCurrentUser() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user;
}

export async function getPromptBySlug(slug: string): Promise<PromptViewModel | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase.rpc("get_prompt_for_viewer", {
    prompt_slug: slug,
    viewer_id: user?.id ?? null,
  });

  if (error) {
    throw error;
  }

  return data?.[0] ?? null;
}

export async function getCollectionsForUser(userId: string) {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("collections")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (error) {
    throw error;
  }

  return data;
}

export async function logPromptEvent(promptId: string, eventType: PromptEventType) {
  const admin = createAdminClient();
  await admin.from("prompt_events").insert({
    prompt_id: promptId,
    event_type: eventType,
  });
}

export function getStripeClient() {
  const env = getServerEnv();

  return new Stripe(env.STRIPE_SECRET_KEY, {
    apiVersion: "2026-06-24.dahlia",
  });
}
