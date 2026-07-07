/* eslint-disable @typescript-eslint/no-explicit-any */

import { createClient } from "@supabase/supabase-js";

import { getServerEnv } from "@/lib/env";
import { Database } from "@/lib/types";

export function createAdminClient() {
  const env = getServerEnv();

  // The admin client bypasses RLS for server-only workflows; we keep the surface flexible
  // until generated database types are wired in from the live Supabase project.
  return createClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.SUPABASE_SERVICE_ROLE_KEY,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  ) as any;
}
