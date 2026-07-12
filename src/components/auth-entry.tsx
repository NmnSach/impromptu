"use client";

import { useState } from "react";

import { loginAction, signupAction } from "@/app/actions";
import { AuthForm } from "@/components/auth-form";
import { cn } from "@/lib/utils";

type Role = "creator" | "user";
type Mode = "signup" | "login";

const roleCopy: Record<Role, { badge: string; title: string; description: string }> = {
  creator: {
    badge: "Creator access",
    title: "Publish prompt systems people actually keep",
    description: "Set up your creator account to publish prompts, track engagement, and grow your archive.",
  },
  user: {
    badge: "Collector access",
    title: "Save the prompts you want to come back to",
    description: "Create a collector account to save archives, organize collections, and launch prompts faster.",
  },
};

export function AuthEntry() {
  const [role, setRole] = useState<Role>("user");
  const [mode, setMode] = useState<Mode>("signup");

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_420px]">
      <section className="ink-panel p-6 sm:p-8 lg:p-10">
        <div className="space-y-5">
          <p className="ink-tag bg-[var(--accent-peach)]">{roleCopy[role].badge}</p>
          <h1 className="font-display text-5xl font-black uppercase leading-[0.92] tracking-tight sm:text-7xl">
            impromptu
          </h1>
          <p className="max-w-3xl font-display text-3xl font-bold uppercase leading-tight tracking-tight sm:text-4xl">
            {roleCopy[role].title}
          </p>
          <p className="max-w-2xl text-lg leading-8 text-stone-700">{roleCopy[role].description}</p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <button
            className={cn("ink-panel-soft p-5 text-left transition", role === "creator" && "bg-[var(--accent-peach)]")}
            onClick={() => setRole("creator")}
            type="button"
          >
            <p className="font-mono text-xs font-bold uppercase tracking-wide text-stone-600">I am a creator</p>
            <p className="mt-3 font-display text-2xl font-black uppercase tracking-tight">Build the archive</p>
          </button>
          <button
            className={cn("ink-panel-soft p-5 text-left transition", role === "user" && "bg-[var(--accent-lime)]")}
            onClick={() => setRole("user")}
            type="button"
          >
            <p className="font-mono text-xs font-bold uppercase tracking-wide text-stone-600">I am a user</p>
            <p className="mt-3 font-display text-2xl font-black uppercase tracking-tight">Collect the best prompts</p>
          </button>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            ["Archive once", "Build a reusable home for prompts instead of losing them in posts and notes."],
            ["Sort clearly", "Keep collections, prompt types, and tools visible at a glance."],
            ["Launch fast", "Open the right tool and keep your saved prompts within reach."],
          ].map(([title, body]) => (
            <div key={title} className="ink-panel-soft p-4">
              <p className="font-display text-2xl font-black uppercase tracking-tight">{title}</p>
              <p className="mt-3 text-sm leading-6 text-stone-700">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex gap-2">
          <button
            className={cn("ink-button justify-center", mode === "signup" && "ink-button-inverse")}
            onClick={() => setMode("signup")}
            type="button"
          >
            Sign up
          </button>
          <button
            className={cn("ink-button justify-center", mode === "login" && "ink-button-inverse")}
            onClick={() => setMode("login")}
            type="button"
          >
            Log in
          </button>
        </div>

        <div className="space-y-3">
          <p className="font-mono text-xs uppercase tracking-wide text-stone-600">
            {mode === "signup" ? "Start with your email" : "Sign back in with your email"}
          </p>
          <AuthForm action={mode === "signup" ? signupAction : loginAction} mode={mode} role={role} />
        </div>
      </section>
    </div>
  );
}
