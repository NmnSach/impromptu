import { AuthForm } from "@/components/auth-form";
import { loginAction } from "@/app/actions";

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="space-y-3">
        <p className="ink-tag bg-[var(--accent-peach)]">Archive access</p>
        <h1 className="font-display text-5xl font-black uppercase leading-none tracking-tight sm:text-6xl">
          Welcome back
        </h1>
        <p className="text-lg leading-8 text-stone-600">
          Log in to manage prompts, save favorites, and unlock paid prompt pages.
        </p>
      </div>
      <AuthForm mode="login" action={loginAction} />
    </div>
  );
}
