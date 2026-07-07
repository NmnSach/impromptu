"use client";

import Link from "next/link";
import { useState, useTransition } from "react";

type CollectionOption = { id: string; name: string };

interface SavePromptButtonProps {
  promptId: string;
  promptSlug: string;
  isLoggedIn: boolean;
  collections: CollectionOption[];
}

export function SavePromptButton({
  promptId,
  promptSlug,
  isLoggedIn,
  collections,
}: SavePromptButtonProps) {
  const [open, setOpen] = useState(false);
  const [collectionOptions, setCollectionOptions] = useState(collections);
  const [selectedCollection, setSelectedCollection] = useState(collections[0]?.id ?? "");
  const [newCollectionName, setNewCollectionName] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [creatingCollection, startCreateCollectionTransition] = useTransition();

  if (!isLoggedIn) {
    return (
      <Link
        className="inline-flex rounded-full border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-900 transition hover:border-stone-900"
        href={`/signup?next=/p/${promptSlug}`}
      >
        Sign up to save
      </Link>
    );
  }

  return (
    <div className="space-y-3">
      <button
        className="inline-flex rounded-full border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-900 transition hover:border-stone-900"
        onClick={() => setOpen((value) => !value)}
        type="button"
      >
        Save to my library
      </button>
      {open ? (
        <div className="max-w-sm rounded-3xl border border-stone-200 bg-white p-4 shadow-lg">
          <label className="mb-2 block text-sm font-medium text-stone-700" htmlFor="collection">
            Collection
          </label>
          <select
            className="w-full rounded-2xl border border-stone-300 px-4 py-3 outline-none transition focus:border-stone-900"
            id="collection"
            onChange={(event) => setSelectedCollection(event.target.value)}
            value={selectedCollection}
          >
            {collectionOptions.map((collection) => (
              <option key={collection.id} value={collection.id}>
                {collection.name}
              </option>
            ))}
          </select>
          <div className="mt-4 rounded-2xl border border-stone-200 bg-stone-50 p-3">
            <label className="mb-2 block text-sm font-medium text-stone-700" htmlFor="new-collection">
              New collection
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                className="min-w-0 flex-1 rounded-2xl border border-stone-300 px-4 py-2 text-sm outline-none transition focus:border-stone-900"
                id="new-collection"
                onChange={(event) => setNewCollectionName(event.target.value)}
                placeholder="Client work"
                value={newCollectionName}
              />
              <button
                className="rounded-full border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-900 transition hover:border-stone-900 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={creatingCollection || !newCollectionName.trim()}
                onClick={() => {
                  startCreateCollectionTransition(async () => {
                    const response = await fetch("/api/collections", {
                      method: "POST",
                      headers: {
                        "Content-Type": "application/json",
                      },
                      body: JSON.stringify({ name: newCollectionName }),
                    });
                    const payload = (await response.json()) as {
                      error?: string;
                      collection?: CollectionOption;
                    };

                    if (payload.error || !payload.collection) {
                      setMessage(payload.error ?? "Could not create collection.");
                      return;
                    }

                    setCollectionOptions((current) => [...current, payload.collection as CollectionOption]);
                    setSelectedCollection(payload.collection.id);
                    setNewCollectionName("");
                    setMessage(`Created "${payload.collection.name}".`);
                  });
                }}
                type="button"
              >
                {creatingCollection ? "Adding..." : "Add"}
              </button>
            </div>
          </div>
          <div className="mt-4 flex gap-3">
            <button
              className="rounded-full bg-stone-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-stone-700 disabled:opacity-60"
              disabled={pending}
              onClick={() => {
                startTransition(async () => {
                  const response = await fetch("/api/save-prompt", {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                      promptId,
                      collectionId: selectedCollection || null,
                    }),
                  });

                  const payload = (await response.json()) as { error?: string };
                  setMessage(payload.error ?? "Saved to your library.");
                });
              }}
              type="button"
            >
              {pending ? "Saving..." : "Save"}
            </button>
            <button
              className="rounded-full border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 transition hover:border-stone-900 hover:text-stone-900"
              onClick={() => setOpen(false)}
              type="button"
            >
              Close
            </button>
          </div>
          {message ? <p className="mt-3 text-sm text-stone-600">{message}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
