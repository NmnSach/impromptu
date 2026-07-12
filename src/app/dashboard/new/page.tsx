import { redirect } from "next/navigation";

import { createPromptAction } from "@/app/actions";
import { PromptEditorForm } from "@/components/prompt-editor-form";
import { getCurrentUser } from "@/lib/prompt-service";

export default async function NewPromptPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="space-y-3">
        <p className="ink-tag bg-[var(--accent-orange)] text-white">Creator workflow</p>
        <h1 className="font-display text-5xl font-black uppercase leading-none tracking-tight sm:text-6xl">
          New prompt
        </h1>
        <p className="max-w-2xl text-lg leading-8 text-stone-600">
          Keep the form lean for MVP: prompt copy, metadata, pricing, and a clean slugged share page.
        </p>
      </div>
      <PromptEditorForm action={createPromptAction} submitLabel="Create prompt" />
    </div>
  );
}
