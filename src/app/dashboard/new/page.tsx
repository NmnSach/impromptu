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
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight text-stone-950">New prompt</h1>
        <p className="text-stone-600">
          Keep the form lean for MVP: prompt copy, metadata, pricing, and a clean slugged share page.
        </p>
      </div>
      <PromptEditorForm action={createPromptAction} submitLabel="Create prompt" />
    </div>
  );
}
