import { AuthForm } from "@/components/auth-form";
import { signupAction } from "@/app/actions";

export default function SignupPage() {
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="space-y-3">
        <p className="ink-tag bg-[var(--accent-lime)]">Collector profile</p>
        <h1 className="font-display text-5xl font-black uppercase leading-none tracking-tight sm:text-6xl">
          Create your account
        </h1>
        <p className="text-lg leading-8 text-stone-600">
          Start your PromptLibrary profile and save your first prompt collection.
        </p>
      </div>
      <AuthForm mode="signup" action={signupAction} />
    </div>
  );
}
