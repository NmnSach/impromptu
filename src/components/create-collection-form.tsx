"use client";

import { FormEvent, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

export function CreateCollectionForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    startTransition(async () => {
      const response = await fetch("/api/collections", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name }),
      });
      const payload = (await response.json()) as {
        error?: string;
        collection?: { id: string; name: string };
      };

      if (payload.error) {
        setMessage(payload.error);
        return;
      }

      setName("");
      setMessage(`Created "${payload.collection?.name}".`);
      router.refresh();
    });
  }

  return (
    <form className="mt-5 flex flex-col gap-3 sm:flex-row" onSubmit={handleSubmit}>
      <input
        className="min-w-0 flex-1 rounded-2xl border border-stone-300 px-4 py-3 text-sm outline-none transition focus:border-stone-900"
        name="name"
        onChange={(event) => setName(event.target.value)}
        placeholder="New collection name"
        value={name}
      />
      <button
        className="rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-60"
        disabled={pending || !name.trim()}
        type="submit"
      >
        {pending ? "Creating..." : "Create collection"}
      </button>
      {message ? <p className="self-center text-sm text-stone-600">{message}</p> : null}
    </form>
  );
}
