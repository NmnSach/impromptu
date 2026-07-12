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
    <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
      <input
        className="ink-input min-w-0 flex-1 text-sm"
        name="name"
        onChange={(event) => setName(event.target.value)}
        placeholder="New collection name"
        value={name}
      />
      <div className="flex flex-col gap-3 sm:flex-row">
        <button className="ink-button ink-button-inverse" disabled={pending || !name.trim()} type="submit">
          {pending ? "Creating..." : "Create collection"}
        </button>
        {message ? <p className="self-center text-sm text-stone-600">{message}</p> : null}
      </div>
    </form>
  );
}
