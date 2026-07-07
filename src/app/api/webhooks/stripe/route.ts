import { headers } from "next/headers";
import { NextResponse } from "next/server";

import { getServerEnv } from "@/lib/env";
import { getStripeClient, logPromptEvent } from "@/lib/prompt-service";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.text();
  const signature = headers().get("stripe-signature");

  if (!signature) {
    return new NextResponse("Missing Stripe signature.", { status: 400 });
  }

  const env = getServerEnv();
  const stripe = getStripeClient();

  let event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, env.STRIPE_WEBHOOK_SECRET);
  } catch (error) {
    return new NextResponse(
      error instanceof Error ? error.message : "Invalid webhook signature.",
      { status: 400 },
    );
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const promptId = session.metadata?.promptId;
    const userId = session.metadata?.userId;
    const paymentIntentId =
      typeof session.payment_intent === "string"
        ? session.payment_intent
        : session.payment_intent?.id;

    if (promptId && userId && paymentIntentId && session.amount_total) {
      const admin = createAdminClient();
      await admin.from("purchases").upsert(
        {
          user_id: userId,
          prompt_id: promptId,
          stripe_payment_intent_id: paymentIntentId,
          amount_cents: session.amount_total,
        },
        { onConflict: "user_id,prompt_id" },
      );

      await logPromptEvent(promptId, "purchase");
    }
  }

  return NextResponse.json({ received: true });
}
