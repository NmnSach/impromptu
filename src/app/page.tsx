import { redirect } from "next/navigation";

import { AuthEntry } from "@/components/auth-entry";
import { getCurrentUser } from "@/lib/prompt-service";

export default async function EntryPage() {
  const user = await getCurrentUser().catch(() => null);

  if (user) {
    redirect("/home");
  }

  return <AuthEntry />;
}
