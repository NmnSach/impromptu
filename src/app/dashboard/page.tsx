import Link from "next/link";
import { redirect } from "next/navigation";

import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/prompt-service";
import { Database } from "@/lib/types";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: { created?: string };
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const admin = createAdminClient();
  const { data: prompts } = await admin
    .from("prompts")
    .select("*")
    .eq("creator_id", user.id)
    .order("created_at", { ascending: false });

  const typedPrompts = (prompts ?? []) as Array<Database["public"]["Tables"]["prompts"]["Row"]>;
  const promptIds = typedPrompts.map((prompt: Database["public"]["Tables"]["prompts"]["Row"]) => prompt.id);
  const { data: events } = promptIds.length
    ? await admin
        .from("prompt_events")
        .select("prompt_id, event_type")
        .in("prompt_id", promptIds)
    : { data: [] };
  const { data: purchases } = promptIds.length
    ? await admin.from("purchases").select("prompt_id").in("prompt_id", promptIds)
    : { data: [] };

  const counts = new Map<
    string,
    { views: number; saves: number; uses: number; purchases: number }
  >();

  for (const promptId of promptIds) {
    counts.set(promptId, { views: 0, saves: 0, uses: 0, purchases: 0 });
  }

  for (const event of (events ?? []) as Array<Database["public"]["Tables"]["prompt_events"]["Row"]>) {
    const stats = counts.get(event.prompt_id);
    if (!stats) continue;
    if (event.event_type === "view") stats.views += 1;
    if (event.event_type === "save") stats.saves += 1;
    if (event.event_type === "use_click") stats.uses += 1;
  }

  for (const purchase of (purchases ?? []) as Array<Database["public"]["Tables"]["purchases"]["Row"]>) {
    const stats = counts.get(purchase.prompt_id);
    if (stats) {
      stats.purchases += 1;
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 rounded-[2rem] border border-stone-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-stone-950">Your prompts</h1>
          <p className="mt-2 text-stone-600">
            Manage your share links, pricing, and early engagement signals from one place.
          </p>
        </div>
        <Link
          className="inline-flex items-center justify-center rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-700"
          href="/dashboard/new"
        >
          New prompt
        </Link>
      </div>

      {searchParams.created ? (
        <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          Prompt created. Share link:{" "}
          <Link className="font-semibold underline underline-offset-4" href={`/p/${searchParams.created}`}>
            /p/{searchParams.created}
          </Link>
        </div>
      ) : null}

      <div className="grid gap-4">
        {typedPrompts.length ? (
          typedPrompts.map((prompt: Database["public"]["Tables"]["prompts"]["Row"]) => {
            const stats = counts.get(prompt.id) ?? {
              views: 0,
              saves: 0,
              uses: 0,
              purchases: 0,
            };

            return (
              <div key={prompt.id} className="rounded-[1.75rem] border border-stone-200 bg-white p-5 shadow-sm">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl font-semibold text-stone-950">{prompt.title}</h2>
                      <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-stone-500">
                        {prompt.tool}
                      </span>
                    </div>
                    <p className="text-sm text-stone-600">/p/{prompt.slug}</p>
                  </div>
                  <Link
                    className="inline-flex rounded-full border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-900 transition hover:border-stone-900"
                    href={`/dashboard/${prompt.id}/edit`}
                  >
                    Edit prompt
                  </Link>
                </div>
                <div className="mt-5 grid gap-3 text-sm text-stone-600 sm:grid-cols-4">
                  <div className="rounded-2xl bg-stone-50 px-4 py-3">Views: {stats.views}</div>
                  <div className="rounded-2xl bg-stone-50 px-4 py-3">Saves: {stats.saves}</div>
                  <div className="rounded-2xl bg-stone-50 px-4 py-3">Use clicks: {stats.uses}</div>
                  <div className="rounded-2xl bg-stone-50 px-4 py-3">Purchases: {stats.purchases}</div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="rounded-[1.75rem] border border-dashed border-stone-300 bg-white/70 p-8 text-stone-600">
            No prompts yet. Create your first prompt and you’ll get a public share link immediately.
          </div>
        )}
      </div>
    </div>
  );
}
