import { notFound, redirect } from "next/navigation";

import { updatePromptAction } from "@/app/actions";
import { PromptEditorForm } from "@/components/prompt-editor-form";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/prompt-service";

interface EditPromptPageProps {
  params: {
    id: string;
  };
}

export default async function EditPromptPage({ params }: EditPromptPageProps) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const admin = createAdminClient();
  const { data: prompt } = await admin
    .from("prompts")
    .select("*")
    .eq("id", params.id)
    .eq("creator_id", user.id)
    .maybeSingle();

  if (!prompt) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="space-y-3">
        <p className="ink-tag">Archive revision</p>
        <h1 className="font-display text-5xl font-black uppercase leading-none tracking-tight sm:text-6xl">
          Edit prompt
        </h1>
        <p className="max-w-2xl text-lg leading-8 text-stone-600">
          Update prompt copy, metadata, or pricing without changing the public share link.
        </p>
      </div>
      <PromptEditorForm
        action={updatePromptAction}
        initialValues={prompt}
        promptId={prompt.id}
        submitLabel="Save changes"
      />
    </div>
  );
}
