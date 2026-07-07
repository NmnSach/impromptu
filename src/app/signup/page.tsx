import { AuthForm } from "@/components/auth-form";
import { signupAction } from "@/app/actions";

export default function SignupPage() {
  return (
    <div className="mx-auto max-w-md space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight text-stone-950">Create your account</h1>
        <p className="text-stone-600">
          Start your PromptLibrary profile and save your first prompt collection.
        </p>
      </div>
      <AuthForm mode="signup" action={signupAction} />
    </div>
  );
}
