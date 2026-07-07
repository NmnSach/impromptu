import Link from "next/link";
import { redirect } from "next/navigation";

import { CreateCollectionForm } from "@/components/create-collection-form";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/prompt-service";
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
    <div className="space-y-8">
      <div className="rounded-[2rem] border border-stone-200 bg-white p-6 shadow-sm">
        <h1 className="text-3xl font-semibold tracking-tight text-stone-950">Your library</h1>
        <p className="mt-2 text-stone-600">
          Saved prompts stay organized by collection, tool, and content type so you can get back to work quickly.
        </p>
        <CreateCollectionForm />
        <div className="mt-5 flex flex-wrap gap-2">
          <Link
            className="rounded-full border border-stone-300 px-4 py-2 text-sm font-medium text-stone-800 transition hover:border-stone-900"
            href="/library"
          >
            All
          </Link>
          {typedCollections.map((collection: Database["public"]["Tables"]["collections"]["Row"]) => (
            <Link
              key={collection.id}
              className="rounded-full border border-stone-300 px-4 py-2 text-sm font-medium text-stone-800 transition hover:border-stone-900"
              href={`/library?collection=${collection.id}`}
            >
              {collection.name}
            </Link>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.length ? (
          filtered.map((entry) => {
            const prompt = Array.isArray(entry.prompts) ? entry.prompts[0] : entry.prompts;
            if (!prompt) return null;

            return (
              <Link
                key={entry.id}
                className="rounded-[1.75rem] border border-stone-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                href={`/p/${prompt.slug}`}
              >
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-stone-500">
                    {prompt.tool}
                  </span>
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">
                    {prompt.content_type}
                  </span>
                </div>
                <h2 className="mt-4 text-xl font-semibold text-stone-950">{prompt.title}</h2>
                <p className="mt-3 line-clamp-3 text-sm leading-6 text-stone-600">
                  {prompt.description || "No description provided."}
                </p>
              </Link>
            );
          })
        ) : (
          <div className="rounded-[1.75rem] border border-dashed border-stone-300 bg-white/70 p-8 text-stone-600">
            Your saved prompt board is empty. Open a public prompt page and save one to get started.
          </div>
        )}
      </div>
    </div>
  );
}
