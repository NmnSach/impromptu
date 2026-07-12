"use client";

import { useState } from "react";
import { useFormState } from "react-dom";

import { SubmitButton } from "@/components/submit-button";
import { ActionState, ContentType, ToolKey } from "@/lib/types";

interface PromptEditorFormProps {
  action: (
    state: ActionState,
    formData: FormData,
  ) => Promise<ActionState>;
  initialValues?: {
    title?: string;
    body_text?: string;
    description?: string | null;
    tool?: ToolKey;
    tool_other_label?: string | null;
    content_type?: ContentType;
    tags?: string[];
    is_paid?: boolean;
    price_cents?: number | null;
  };
  promptId?: string;
  submitLabel: string;
}

const initialState: ActionState = {};

export function PromptEditorForm({
  action,
  initialValues,
  promptId,
  submitLabel,
}: PromptEditorFormProps) {
  const [state, formAction] = useFormState(action, initialState);
  const [tool, setTool] = useState<ToolKey>(initialValues?.tool ?? "chatgpt");
  const [isPaid, setIsPaid] = useState(Boolean(initialValues?.is_paid));

  return (
    <form action={formAction} className="ink-panel space-y-5 p-6 sm:p-8">
      {promptId ? <input name="prompt_id" type="hidden" value={promptId} /> : null}
      <div className="space-y-2">
        <label className="font-mono text-xs font-bold uppercase tracking-wide text-stone-700" htmlFor="title">
          Title
        </label>
        <input
          className="ink-input"
          id="title"
          name="title"
          defaultValue={initialValues?.title ?? ""}
          required
        />
      </div>
      <div className="space-y-2">
        <label className="font-mono text-xs font-bold uppercase tracking-wide text-stone-700" htmlFor="description">
          Description
        </label>
        <textarea
          className="ink-input min-h-24"
          id="description"
          name="description"
          defaultValue={initialValues?.description ?? ""}
        />
      </div>
      <div className="space-y-2">
        <label className="font-mono text-xs font-bold uppercase tracking-wide text-stone-700" htmlFor="body_text">
          Prompt
        </label>
        <textarea
          className="ink-input min-h-48"
          id="body_text"
          name="body_text"
          defaultValue={initialValues?.body_text ?? ""}
          required
        />
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <label className="font-mono text-xs font-bold uppercase tracking-wide text-stone-700" htmlFor="tool">
            Tool
          </label>
          <select
            className="ink-input"
            id="tool"
            name="tool"
            value={tool}
            onChange={(event) => setTool(event.target.value as ToolKey)}
          >
            <option value="chatgpt">ChatGPT</option>
            <option value="claude">Claude</option>
            <option value="midjourney">Midjourney</option>
            <option value="suno">Suno</option>
            <option value="runway">Runway</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div className="space-y-2">
          <label className="font-mono text-xs font-bold uppercase tracking-wide text-stone-700" htmlFor="content_type">
            Content type
          </label>
          <select
            className="ink-input"
            id="content_type"
            name="content_type"
            defaultValue={initialValues?.content_type ?? "text"}
          >
            <option value="image">Image</option>
            <option value="video">Video</option>
            <option value="music">Music</option>
            <option value="website">Website</option>
            <option value="text">Text</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>
      {tool === "other" ? (
        <div className="space-y-2">
          <label className="font-mono text-xs font-bold uppercase tracking-wide text-stone-700" htmlFor="tool_other_label">
            Custom tool label
          </label>
          <input
            className="ink-input"
            id="tool_other_label"
            name="tool_other_label"
            defaultValue={initialValues?.tool_other_label ?? ""}
            required={tool === "other"}
          />
        </div>
      ) : null}
      <div className="space-y-2">
        <label className="font-mono text-xs font-bold uppercase tracking-wide text-stone-700" htmlFor="tags">
          Tags
        </label>
        <input
          className="ink-input"
          id="tags"
          name="tags"
          defaultValue={initialValues?.tags?.join(", ") ?? ""}
          placeholder="portrait, ad creative, reels"
        />
      </div>
      <div className="ink-panel-soft p-4">
        <label className="flex items-center justify-between gap-4 font-mono text-xs font-bold uppercase tracking-wide text-stone-800">
          <span>Paid prompt</span>
          <input
            checked={isPaid}
            name="is_paid"
            onChange={(event) => setIsPaid(event.target.checked)}
            type="checkbox"
          />
        </label>
        {isPaid ? (
          <div className="mt-4 space-y-2">
            <label className="font-mono text-xs font-bold uppercase tracking-wide text-stone-700" htmlFor="price_cents">
              Price in cents
            </label>
            <input
              className="ink-input"
              defaultValue={initialValues?.price_cents ?? 500}
              id="price_cents"
              min={50}
              name="price_cents"
              step={50}
              type="number"
            />
          </div>
        ) : null}
      </div>
      {state?.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
      <SubmitButton
        idleLabel={submitLabel}
        pendingLabel="Saving prompt..."
        className="ink-button ink-button-inverse w-full justify-center sm:w-auto"
      />
    </form>
  );
}
