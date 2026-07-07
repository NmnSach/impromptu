"use client";

import Link from "next/link";
import { useFormState } from "react-dom";

import { SubmitButton } from "@/components/submit-button";
import { ActionState } from "@/lib/types";

interface AuthFormProps {
  mode: "login" | "signup";
  action: (
    state: ActionState,
    formData: FormData,
  ) => Promise<ActionState>;
}

const initialState: ActionState = {};

export function AuthForm({ mode, action }: AuthFormProps) {
  const [state, formAction] = useFormState(action, initialState);

  return (
    <form action={formAction} className="space-y-4 rounded-[2rem] border border-stone-200 bg-white/90 p-6 shadow-sm">
      <div className="space-y-2">
        <label className="text-sm font-medium text-stone-700" htmlFor="email">
          Email
        </label>
        <input
          className="w-full rounded-2xl border border-stone-300 px-4 py-3 text-base text-stone-900 outline-none transition focus:border-stone-900"
          id="email"
          name="email"
          type="email"
          required
        />
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium text-stone-700" htmlFor="password">
          Password
        </label>
        <input
          className="w-full rounded-2xl border border-stone-300 px-4 py-3 text-base text-stone-900 outline-none transition focus:border-stone-900"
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
        className="w-full rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-60"
      />
      <p className="text-sm text-stone-600">
        {mode === "login" ? "Need an account?" : "Already have an account?"}{" "}
        <Link
          className="font-medium text-stone-900 underline decoration-stone-300 underline-offset-4"
          href={mode === "login" ? "/signup" : "/login"}
        >
          {mode === "login" ? "Sign up" : "Log in"}
        </Link>
      </p>
    </form>
  );
}
