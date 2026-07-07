/* eslint-disable @typescript-eslint/no-explicit-any */

import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

import { Database } from "@/lib/types";
import { getPublicEnv } from "@/lib/env";

export function createClient() {
  const cookieStore = cookies();
  const env = getPublicEnv();

  // The SSR client uses runtime cookies and a handwritten schema during scaffolding.
  return createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        get(name) {
          return cookieStore.get(name)?.value;
        },
        set(name, value, options) {
          try {
            cookieStore.set({ name, value, ...options });
          } catch {
            // Server Components can read auth cookies but cannot persist refreshes.
          }
        },
        remove(name, options) {
          try {
            cookieStore.set({ name, value: "", ...options });
          } catch {
            // Route handlers and server actions will still write cookies normally.
          }
        },
      },
    },
  ) as any;
}
