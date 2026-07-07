import type { Metadata } from "next";
import Link from "next/link";

import "./globals.css";
import { SignOutButton } from "@/components/sign-out-button";
import { getCurrentUser } from "@/lib/prompt-service";

export const metadata: Metadata = {
  title: "PromptLibrary",
  description: "Share, save, unlock, and launch the prompts behind AI content.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser().catch(() => null);

  return (
    <html lang="en">
      <body className="min-h-screen bg-[linear-gradient(180deg,#fbf7f2_0%,#f3ede3_45%,#efe6db_100%)] text-stone-900 antialiased">
        <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-4 py-6 sm:px-6 lg:px-8">
          <header className="mb-10 flex items-center justify-between gap-4">
            <Link href="/" className="text-lg font-semibold tracking-tight text-stone-900">
              PromptLibrary
            </Link>
            <nav className="flex items-center gap-3">
              <Link className="text-sm font-medium text-stone-700 transition hover:text-stone-900" href="/library">
                Library
              </Link>
              {user ? (
                <>
                  <Link className="text-sm font-medium text-stone-700 transition hover:text-stone-900" href="/dashboard">
                    Dashboard
                  </Link>
                  <SignOutButton />
                </>
              ) : (
                <>
                  <Link className="text-sm font-medium text-stone-700 transition hover:text-stone-900" href="/login">
                    Log in
                  </Link>
                  <Link
                    className="rounded-full bg-stone-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-stone-700"
                    href="/signup"
                  >
                    Sign up
                  </Link>
                </>
              )}
            </nav>
          </header>
          <main className="flex-1">{children}</main>
        </div>
      </body>
    </html>
  );
}
