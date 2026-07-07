"use client";

import { useState, useTransition } from "react";

interface CopyOpenButtonProps {
  promptId: string;
  promptText: string;
  toolLabel: string;
  webUrl: string;
}

export function CopyOpenButton({
  promptId,
  promptText,
  toolLabel,
  webUrl,
}: CopyOpenButtonProps) {
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  async function handleClick() {
    try {
      await navigator.clipboard.writeText(promptText);

      startTransition(async () => {
        await fetch(`/api/prompts/${promptId}/use`, {
          method: "POST",
        });
      });

      setMessage("Prompt copied! Paste it in the chat and hit send.");
      window.open(webUrl, "_blank", "noopener,noreferrer");
    } catch (error) {
      console.error(error);
      setMessage("Clipboard access was blocked. Copy manually and try again.");
    }
  }

  return (
    <div className="space-y-2">
      <button
        className="w-full rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-700 disabled:opacity-60"
        disabled={pending}
        onClick={handleClick}
        type="button"
      >
        {pending ? "Opening..." : `Copy & Open in ${toolLabel}`}
      </button>
      {message ? <p className="text-sm text-stone-600">{message}</p> : null}
    </div>
  );
}
