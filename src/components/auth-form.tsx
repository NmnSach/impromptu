"use client";

import Link from "next/link";
import { useFormState } from "react-dom";

import { SubmitButton } from "@/components/submit-button";
import { ActionState } from "@/lib/types";

interface AuthFormProps {
  mode: "login" | "signup";
  role?: "creator" | "user";
  action: (
    state: ActionState,
    formData: FormData,
  ) => Promise<ActionState>;
}

const initialState: ActionState = {};

export function AuthForm({ mode, role = "user", action }: AuthFormProps) {
  const [state, formAction] = useFormState(action, initialState);
  const alternateHref = mode === "login" ? `/signup?role=${role}` : `/login?role=${role}`;

  return (
    <form action={formAction} className="ink-panel space-y-4 p-6 sm:p-8">
      <input name="role" type="hidden" value={role} />
      <div className="space-y-2">
        <label className="font-mono text-xs font-bold uppercase tracking-wide text-stone-700" htmlFor="email">
          Email
        </label>
        <input
          className="ink-input text-base text-stone-900"
          id="email"
          name="email"
          type="email"
          required
        />
      </div>
      <div className="space-y-2">
        <label className="font-mono text-xs font-bold uppercase tracking-wide text-stone-700" htmlFor="password">
          Password
        </label>
        <input
          className="ink-input text-base text-stone-900"
          id="password"
          name="password"
          type="password"
          minLength={8}
          required
        />
      </div>
      {state?.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
      <SubmitButton
        idleLabel={mode === "login" ? "Log in" : "Create account"}
        pendingLabel={mode === "login" ? "Logging in..." : "Creating account..."}
        className="ink-button ink-button-inverse w-full justify-center"
      />
      <p className="text-sm text-stone-600">
        {mode === "login" ? "Need an account?" : "Already have an account?"}{" "}
        <Link
          className="font-semibold text-stone-900 underline underline-offset-4"
          href={alternateHref}
        >
          {mode === "login" ? "Sign up" : "Log in"}
        </Link>
      </p>
    </form>
  );
}
