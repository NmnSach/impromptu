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
        className="ink-button w-full justify-center sm:w-auto"
        href={`/signup?next=/p/${promptSlug}`}
      >
        Sign up to save
      </Link>
    );
  }

  return (
    <div className="space-y-3">
      <button
        className="ink-button w-full justify-center sm:w-auto"
        onClick={() => setOpen((value) => !value)}
        type="button"
      >
        Save to my library
      </button>
      {open ? (
        <div className="ink-panel max-w-sm p-4">
          <label className="mb-2 block font-mono text-xs font-bold uppercase tracking-wide text-stone-700" htmlFor="collection">
            Collection
          </label>
          <select
            className="ink-input"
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
          <div className="ink-panel-soft mt-4 p-3">
            <label className="mb-2 block font-mono text-xs font-bold uppercase tracking-wide text-stone-700" htmlFor="new-collection">
              New collection
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                className="ink-input min-w-0 flex-1 py-2 text-sm"
                id="new-collection"
                onChange={(event) => setNewCollectionName(event.target.value)}
                placeholder="Client work"
                value={newCollectionName}
              />
              <button
                className="ink-button px-4 py-2"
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
              className="ink-button ink-button-inverse"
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
              className="ink-button"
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
