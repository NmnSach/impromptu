import { notFound } from "next/navigation";

import { CopyOpenButton } from "@/components/copy-open-button";
import { SavePromptButton } from "@/components/save-prompt-button";
import { formatPrice, titleCase } from "@/lib/utils";
import { getCollectionsForUser, getCurrentUser, getPromptBySlug, logPromptEvent } from "@/lib/prompt-service";
import { getToolConfig } from "@/lib/tools";
import { Database } from "@/lib/types";

interface PromptPageProps {
  params: {
    slug: string;
  };
}

export default async function PromptPage({ params }: PromptPageProps) {
  const [user, prompt] = await Promise.all([getCurrentUser(), getPromptBySlug(params.slug)]);

  if (!prompt) {
    notFound();
  }

  void logPromptEvent(prompt.id, "view");

  const collections = (user ? await getCollectionsForUser(user.id) : []) as Array<
    Database["public"]["Tables"]["collections"]["Row"]
  >;
  const tool = getToolConfig(prompt.tool, prompt.tool_other_label);

  return (
    <div className="space-y-6">
      <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            <span className="ink-tag bg-[var(--accent-orange)] text-white">{titleCase(prompt.content_type)}</span>
            <span className="ink-tag">Reference #{prompt.slug.slice(0, 6)}</span>
          </div>

          <div>
            <h1 className="font-display text-4xl font-black uppercase leading-tight tracking-tight sm:text-6xl">
              {prompt.title}
            </h1>
            <p className="mt-4 text-lg leading-8 text-stone-700">
              {prompt.description || "Prompt archive entry ready for saving, unlocking, and launching."}
            </p>
          </div>

          <div className="ink-rule flex flex-col gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-black bg-white font-mono text-sm font-bold">
                @{prompt.creator_name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <p className="font-mono text-xs uppercase tracking-wide text-stone-600">Archived by</p>
                <p className="font-display text-2xl font-bold uppercase tracking-tight">{prompt.creator_name}</p>
              </div>
            </div>
            <div className="ink-button pointer-events-none">Follow</div>
          </div>

          <div className="ink-panel overflow-hidden">
            {prompt.is_unlocked && prompt.body_text ? (
              <div className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-black pb-4">
                  <span className="font-mono text-xs font-bold uppercase tracking-wide text-stone-600">
                    Prompt body
                  </span>
                  <span className="ink-tag bg-black text-white">{tool.label}</span>
                </div>
                <pre className="mt-5 whitespace-pre-wrap text-sm leading-7 text-stone-800">{prompt.body_text}</pre>
              </div>
            ) : (
              <div className="grid gap-6 p-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.55fr)]">
                <div className="relative overflow-hidden border-2 border-black bg-[repeating-linear-gradient(135deg,#f4efe6_0,#f4efe6_14px,#fffdf9_14px,#fffdf9_28px)] p-5">
                  <div className="absolute inset-0 bg-white/20 blur-sm" />
                  <div className="relative z-10 mx-auto max-w-xl border-2 border-black bg-[var(--surface)] p-6 text-center shadow-[6px_6px_0_0_#111]">
                    <p className="font-display text-5xl font-black">[]</p>
                    <p className="mt-4 font-display text-2xl font-black uppercase">Locked archive</p>
                    <p className="mt-4 text-base leading-8 text-stone-700">
                      The parameters for this generative prompt are restricted to collectors.
                    </p>
                    <div className="mt-6">
                      <UnlockPromptNotice priceCents={prompt.price_cents} />
                    </div>
                  </div>
                </div>
                <div className="space-y-5">
                  <div className="ink-panel p-6">
                    <p className="font-display text-2xl font-black uppercase">Access parameters</p>
                    <p className="mt-4 text-base leading-8 text-stone-700">
                      Purchase includes the full prompt string, reusable variations, and the clean launch flow into{" "}
                      {tool.label}.
                    </p>
                    <div className="mt-6 space-y-3 font-mono text-sm uppercase tracking-wide">
                      <p>[x] Commercial license</p>
                      <p>[x] Prompt variations included</p>
                      <p>[x] Priority support</p>
                    </div>
                  </div>
                  <div className="ink-panel-soft border-dashed p-6">
                    <p className="font-mono text-xs uppercase tracking-wide text-stone-600">Archive membership</p>
                    <p className="mt-4 text-lg leading-8">
                      Get unlimited access to the entire archive once paid unlocks are switched on.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <section className="ink-panel p-6">
              <p className="font-display text-2xl font-black uppercase">Archive metadata</p>
              <div className="mt-5 space-y-4">
                <MetaRow label="Model" value={tool.label} />
                <MetaRow label="Format" value={titleCase(prompt.content_type)} />
                <MetaRow label="Visibility" value={prompt.is_paid ? "Collector paid" : "Open archive"} />
              </div>
            </section>
            <section className="ink-panel p-6">
              <p className="font-display text-2xl font-black uppercase">Collection info</p>
              <p className="mt-5 text-base leading-7 text-stone-700">
                This entry is tuned for reusable workflows and saved-tool launches. Tags stay attached to the archive
                so collectors can filter quickly later.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {prompt.tags.length ? prompt.tags.map((tag) => <span key={tag} className="ink-tag">#{tag}</span>) : <span className="ink-tag">#archive</span>}
              </div>
            </section>
          </div>
        </div>

        <aside className="space-y-5 xl:sticky xl:top-24 xl:h-fit">
          <div className="ink-panel p-6">
            <p className="font-display text-2xl font-black uppercase">Use this prompt</p>
            <p className="mt-4 text-base leading-7 text-stone-700">
              Copy the prompt, jump into {tool.label}, and paste it directly into your working session.
            </p>
            <div className="mt-6 space-y-4">
              {prompt.is_unlocked && prompt.body_text ? (
                <>
                  <CopyOpenButton promptId={prompt.id} promptText={prompt.body_text} toolLabel={tool.label} webUrl={tool.webUrl} />
                  <SavePromptButton
                    collections={collections.map((collection) => ({
                      id: collection.id,
                      name: collection.name,
                    }))}
                    isLoggedIn={Boolean(user)}
                    promptId={prompt.id}
                    promptSlug={prompt.slug}
                  />
                </>
              ) : (
                <UnlockPromptNotice priceCents={prompt.price_cents} />
              )}
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}

function UnlockPromptNotice({
  priceCents,
}: {
  priceCents: number | null;
}) {
  return (
    <div className="space-y-4">
      <div className="ink-button ink-button-inverse w-full justify-center text-base">
        Unlock for {formatPrice(priceCents)}
      </div>
      <div className="ink-button w-full justify-center">Add to cart</div>
      <p className="text-center font-mono text-xs uppercase tracking-wide text-stone-600">
        Paid unlocks are scaffolded and ready for the next checkout pass.
      </p>
    </div>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-black/20 pb-3">
      <span className="font-mono text-xs font-bold uppercase tracking-wide text-stone-600">{label}</span>
      <span className="text-right font-display text-xl font-bold uppercase tracking-tight">{value}</span>
    </div>
  );
}
