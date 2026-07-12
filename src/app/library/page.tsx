import Link from "next/link";
import { redirect } from "next/navigation";

import { CreateCollectionForm } from "@/components/create-collection-form";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/prompt-service";
import { titleCase } from "@/lib/utils";
import { Database } from "@/lib/types";

interface LibraryPageProps {
  searchParams: {
    collection?: string;
    tool?: string;
    content_type?: string;
    tag?: string;
  };
}

export default async function LibraryPage({ searchParams }: LibraryPageProps) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const admin = createAdminClient();
  const { data: collections } = await admin
    .from("collections")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });
  const typedCollections = (collections ?? []) as Array<Database["public"]["Tables"]["collections"]["Row"]>;

  const { data: savedPrompts } = await admin
    .from("saved_prompts")
    .select("id, collection_id, prompts(*)")
    .eq("user_id", user.id)
    .order("saved_at", { ascending: false });

  const typedSavedPrompts = (savedPrompts ?? []) as Array<{
    id: string;
    collection_id: string | null;
    prompts:
      | Database["public"]["Tables"]["prompts"]["Row"]
      | Database["public"]["Tables"]["prompts"]["Row"][]
      | null;
  }>;

  const filtered = typedSavedPrompts.filter((entry) => {
    const prompt = Array.isArray(entry.prompts) ? entry.prompts[0] : entry.prompts;
    if (!prompt) return false;
    if (searchParams.collection && entry.collection_id !== searchParams.collection) return false;
    if (searchParams.tool && prompt.tool !== searchParams.tool) return false;
    if (searchParams.content_type && prompt.content_type !== searchParams.content_type) return false;
    if (searchParams.tag && !prompt.tags.includes(searchParams.tag)) return false;
    return true;
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="ink-panel-soft h-fit overflow-hidden lg:sticky lg:top-24">
        <div className="border-b-2 border-black px-5 py-6">
          <p className="font-display text-4xl font-black uppercase leading-none">Library</p>
          <p className="mt-2 font-mono text-xs uppercase tracking-wide text-stone-600">V.01 Archive</p>
        </div>
        <div className="space-y-3 border-b-2 border-black p-5">
          <Link className={`ink-tag ${!searchParams.collection ? "bg-black text-white" : ""}`} href="/library">
            All prompts
          </Link>
          {typedCollections.map((collection) => (
            <Link
              key={collection.id}
              className={`block border-2 border-black px-4 py-3 font-mono text-xs font-bold uppercase tracking-wide ${
                searchParams.collection === collection.id ? "bg-black text-white" : "bg-[var(--surface)]"
              }`}
              href={`/library?collection=${collection.id}`}
            >
              {collection.name}
            </Link>
          ))}
        </div>
        <div className="p-5">
          <CreateCollectionForm />
        </div>
      </aside>

      <div className="space-y-6">
        <section className="space-y-4">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <h1 className="font-display text-5xl font-black uppercase leading-[0.9] tracking-tight sm:text-7xl">
                All_Archives
              </h1>
              <p className="mt-4 max-w-2xl text-lg leading-8 text-stone-700">
                Saved prompts stay organized by collection, tool, and content type so your working archive stays fast
                to scan on phone, tablet, and desktop.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="ink-tag bg-black text-white">Sort by newest</span>
              <span className="ink-tag">Grid on</span>
            </div>
          </div>
        </section>

        {filtered.length ? (
          <section className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
            {filtered.map((entry, index) => {
              const prompt = Array.isArray(entry.prompts) ? entry.prompts[0] : entry.prompts;
              if (!prompt) return null;

              const accent =
                prompt.content_type === "image"
                  ? "bg-[var(--accent-lime)]"
                  : prompt.content_type === "text"
                    ? "bg-[var(--accent-peach)]"
                    : "bg-[var(--accent-blue)] text-white";

              return (
                <Link key={entry.id} className="ink-panel overflow-hidden transition hover:-translate-y-1" href={`/p/${prompt.slug}`}>
                  <div className={`min-h-40 border-b-2 border-black p-5 ${index % 3 === 1 ? "bg-[var(--surface-muted)]" : ""}`}>
                    <div className="flex flex-wrap gap-2">
                      <span className={`ink-tag ${accent}`}>{titleCase(prompt.content_type)}</span>
                      <span className="ink-tag">{prompt.tool}</span>
                    </div>
                  </div>
                  <div className="space-y-4 p-5">
                    <h2 className="font-display text-4xl font-black uppercase leading-tight tracking-tight">
                      {prompt.title}
                    </h2>
                    <p className="line-clamp-4 text-base leading-7 text-stone-700">
                      {prompt.description || "No description provided."}
                    </p>
                    <div className="ink-rule flex items-center justify-between pt-4">
                      <span className="font-mono text-xs uppercase tracking-wide text-stone-600">
                        {prompt.tags.slice(0, 2).join(" / ") || "Saved archive"}
                      </span>
                      <span className="font-mono text-lg font-bold">-&gt;</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </section>
        ) : (
          <div className="ink-panel p-8">
            <p className="font-display text-3xl font-black uppercase">No saved prompts yet</p>
            <p className="mt-3 max-w-xl text-base leading-7 text-stone-700">
              Open a public prompt page and save one to start building your archive wall.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
