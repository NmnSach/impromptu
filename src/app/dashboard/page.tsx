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
  const promptIds = typedPrompts.map((prompt) => prompt.id);
  const { data: events } = promptIds.length
    ? await admin.from("prompt_events").select("prompt_id, event_type").in("prompt_id", promptIds)
    : { data: [] };
  const { data: purchases } = promptIds.length
    ? await admin.from("purchases").select("prompt_id").in("prompt_id", promptIds)
    : { data: [] };

  const counts = new Map<string, { views: number; saves: number; uses: number; purchases: number }>();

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
    if (stats) stats.purchases += 1;
  }

  const totals = typedPrompts.reduce(
    (accumulator, prompt) => {
      const stats = counts.get(prompt.id) ?? { views: 0, saves: 0, uses: 0, purchases: 0 };
      accumulator.views += stats.views;
      accumulator.saves += stats.saves;
      accumulator.uses += stats.uses;
      accumulator.purchases += stats.purchases;
      return accumulator;
    },
    { views: 0, saves: 0, uses: 0, purchases: 0 },
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="ink-panel-soft hidden h-fit overflow-hidden lg:block lg:sticky lg:top-24">
        <div className="border-b-2 border-black px-5 py-6">
          <p className="font-display text-4xl font-black uppercase leading-none">Library</p>
          <p className="mt-2 font-mono text-xs uppercase tracking-wide text-stone-600">V.01 Archive</p>
        </div>
        <div className="divide-y-2 divide-black">
          {["All prompts", "Staff picks", "Visual arts", "Copywriting", "My collections"].map((item, index) => (
            <div key={item} className={`px-5 py-4 font-mono text-sm font-bold uppercase tracking-wide ${index === 0 ? "bg-black text-white" : ""}`}>
              {item}
            </div>
          ))}
        </div>
        <div className="p-5">
          <Link className="ink-button ink-button-inverse w-full justify-center" href="/dashboard/new">
            New prompt
          </Link>
        </div>
      </aside>

      <div className="space-y-6">
        <section className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
          <div>
            <h1 className="font-display text-5xl font-black uppercase leading-[0.9] tracking-tight sm:text-7xl">
              Creator Hub
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-stone-700">
              Welcome back. Review archive health, engagement, and prompt inventory from one responsive dashboard.
            </p>
          </div>
          <div className="ink-panel-soft px-5 py-4">
            <p className="font-mono text-xs uppercase tracking-wide text-stone-600">Status</p>
            <p className="mt-2 font-mono text-sm font-bold uppercase">Synchronized</p>
          </div>
        </section>

        {searchParams.created ? (
          <div className="ink-panel bg-[var(--accent-peach)] p-4">
            <p className="font-mono text-xs uppercase tracking-wide">Prompt created</p>
            <Link className="mt-2 block font-display text-2xl font-black uppercase underline" href={`/p/${searchParams.created}`}>
              /p/{searchParams.created}
            </Link>
          </div>
        ) : null}

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard label="Total impressions" value={totals.views} accent="bg-white" />
          <MetricCard label="Collections" value={totals.saves} accent="bg-[var(--accent-peach)]" />
          <MetricCard label="Prompt launches" value={totals.uses} accent="bg-white" />
          <MetricCard label="Purchases" value={totals.purchases} accent="bg-white" />
        </section>

        <section className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-display text-3xl font-black uppercase tracking-tight">Active logics &amp; archives</h2>
            <Link className="ink-button ink-button-inverse" href="/dashboard/new">
              Initialize logic
            </Link>
          </div>

          {typedPrompts.length ? (
            <div className="overflow-hidden border-2 border-black bg-[var(--surface)]">
              {typedPrompts.map((prompt) => {
                const stats = counts.get(prompt.id) ?? { views: 0, saves: 0, uses: 0, purchases: 0 };

                return (
                  <div
                    key={prompt.id}
                    className="grid gap-4 border-b-2 border-black px-4 py-5 last:border-b-0 md:grid-cols-[140px_minmax(0,1fr)_auto]"
                  >
                    <div className="font-mono text-xs uppercase tracking-wide text-stone-600">
                      <p>Arch_ID</p>
                      <p className="mt-2 text-sm font-bold text-stone-900">#{prompt.slug}</p>
                    </div>
                    <div>
                      <h3 className="font-display text-3xl font-black uppercase leading-tight tracking-tight">
                        {prompt.title}
                      </h3>
                      <p className="mt-2 max-w-2xl text-base leading-7 text-stone-700">
                        {prompt.description || "No description added yet."}
                      </p>
                    </div>
                    <div className="flex flex-col gap-3 md:items-end">
                      <div className="flex flex-wrap gap-2">
                        <span className="ink-tag">{prompt.content_type}</span>
                        <span className="ink-tag bg-[var(--accent-peach)]">{prompt.tool}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 font-mono text-xs uppercase tracking-wide text-stone-600">
                        <span>Views {stats.views}</span>
                        <span>Saves {stats.saves}</span>
                        <span>Launch {stats.uses}</span>
                        <span>Paid {stats.purchases}</span>
                      </div>
                      <Link className="ink-button" href={`/dashboard/${prompt.id}/edit`}>
                        Edit prompt
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="ink-panel p-8">
              <p className="font-display text-3xl font-black uppercase">No prompts yet</p>
              <p className="mt-3 max-w-xl text-base leading-7 text-stone-700">
                Create your first prompt and the archive will generate a public share page immediately.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: string;
}) {
  return (
    <div className={`ink-panel p-5 ${accent}`}>
      <p className="font-mono text-xs font-bold uppercase tracking-wide text-stone-600">{label}</p>
      <p className="mt-5 font-display text-5xl font-black uppercase leading-none tracking-tight">{value}</p>
    </div>
  );
}
