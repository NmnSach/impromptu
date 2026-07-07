/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { createBrowserClient } from "@supabase/ssr";

import { Database } from "@/lib/types";
import { getPublicEnv } from "@/lib/env";

export function createClient() {
  const env = getPublicEnv();

  // Browser auth flows stay flexible until generated Supabase types are added.
  return createBrowserClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  ) as any;
}
