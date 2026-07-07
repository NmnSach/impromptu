import { AuthForm } from "@/components/auth-form";
import { loginAction } from "@/app/actions";

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight text-stone-950">Welcome back</h1>
        <p className="text-stone-600">
          Log in to manage prompts, save favorites, and unlock paid prompt pages.
        </p>
      </div>
      <AuthForm mode="login" action={loginAction} />
    </div>
  );
}
