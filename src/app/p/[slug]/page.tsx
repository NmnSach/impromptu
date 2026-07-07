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
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="rounded-[2rem] border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-stone-500">
            {tool.label}
          </span>
          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">
            {titleCase(prompt.content_type)}
          </span>
          {prompt.tags.map((tag) => (
            <span key={tag} className="rounded-full bg-stone-50 px-3 py-1 text-xs font-medium text-stone-600">
              #{tag}
            </span>
          ))}
        </div>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-stone-950 sm:text-4xl">{prompt.title}</h1>
        <p className="mt-3 text-sm font-medium text-stone-500">by {prompt.creator_name}</p>
        {prompt.description ? (
          <p className="mt-4 max-w-2xl text-base leading-7 text-stone-600">{prompt.description}</p>
        ) : null}
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-[2rem] border border-stone-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-semibold text-stone-950">Prompt</h2>
            <p className="text-sm font-semibold text-stone-500">
              {prompt.is_paid ? formatPrice(prompt.price_cents) : "Free"}
            </p>
          </div>
          {prompt.is_unlocked && prompt.body_text ? (
            <pre className="mt-5 whitespace-pre-wrap rounded-[1.5rem] bg-stone-950 p-5 text-sm leading-7 text-stone-100">
              {prompt.body_text}
            </pre>
          ) : (
            <div className="mt-5 rounded-[1.5rem] border border-stone-200 bg-stone-50 p-5">
              <p className="text-sm uppercase tracking-[0.18em] text-stone-400">Preview</p>
              <p className="mt-3 text-base leading-7 text-stone-700 blur-[2px]">
                {prompt.preview_text}...
              </p>
              <p className="mt-4 text-sm text-stone-600">
                Unlock this prompt to see the full text and use it in {tool.label}.
              </p>
            </div>
          )}
        </div>

        <aside className="space-y-4 rounded-[2rem] border border-stone-200 bg-white p-6 shadow-sm">
          <div>
            <h2 className="text-lg font-semibold text-stone-950">Use this prompt</h2>
            <p className="mt-2 text-sm leading-6 text-stone-600">
              Copy the prompt, jump into {tool.label}, and paste it straight into the chat box.
            </p>
          </div>

          {prompt.is_unlocked && prompt.body_text ? (
            <>
              <CopyOpenButton
                promptId={prompt.id}
                promptText={prompt.body_text}
                toolLabel={tool.label}
                webUrl={tool.webUrl}
              />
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
    <div className="space-y-3 rounded-2xl border border-stone-200 bg-stone-50 p-4">
      <p className="text-sm font-semibold text-stone-900">
        Paid prompt: {formatPrice(priceCents)}
      </p>
      <p className="text-sm text-stone-600">
        Stripe is installed and the checkout routes are scaffolded, but paid unlocks are parked until the free MVP loop is tested.
      </p>
    </div>
  );
}
