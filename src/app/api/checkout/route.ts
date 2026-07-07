import { NextResponse } from "next/server";

import { getStripeClient } from "@/lib/prompt-service";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { getServerEnv } from "@/lib/env";

export async function POST(request: Request) {
  const { promptId } = (await request.json()) as { promptId?: string };

  if (!promptId) {
    return NextResponse.json({ error: "Missing promptId" }, { status: 400 });
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "You must be logged in to unlock prompts." }, { status: 401 });
  }

  const admin = createAdminClient();
  const { data: prompt, error } = await admin
    .from("prompts")
    .select("id, title, slug, price_cents, is_paid")
    .eq("id", promptId)
    .maybeSingle();

  if (error || !prompt) {
    return NextResponse.json({ error: "Prompt not found." }, { status: 404 });
  }

  if (!prompt.is_paid || !prompt.price_cents) {
    return NextResponse.json({ error: "This prompt is already free." }, { status: 400 });
  }

  const env = getServerEnv();
  const stripe = getStripeClient();
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    success_url: `${env.NEXT_PUBLIC_SITE_URL}/p/${prompt.slug}?unlocked=true`,
    cancel_url: `${env.NEXT_PUBLIC_SITE_URL}/p/${prompt.slug}`,
    customer_email: user.email,
    metadata: {
      promptId: prompt.id,
      userId: user.id,
    },
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: prompt.price_cents,
          product_data: {
            name: prompt.title,
            description: "PromptLibrary prompt unlock",
          },
        },
      },
    ],
  });

  return NextResponse.json({ url: session.url });
}
