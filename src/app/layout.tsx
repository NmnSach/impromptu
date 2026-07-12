import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";

import "./globals.css";
import { SignOutButton } from "@/components/sign-out-button";
import { getCurrentUser } from "@/lib/prompt-service";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-sans",
  weight: "100 900",
});

const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "impromptu",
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
      <body className={`${geistSans.variable} ${geistMono.variable} min-h-screen text-stone-950 antialiased`}>
        <div className="min-h-screen">
          <header className="sticky top-0 z-50 border-b-2 border-black bg-[rgba(246,241,232,0.94)] backdrop-blur-sm">
            <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-10">
              <Link href={user ? "/home" : "/"} className="font-display text-2xl font-black lowercase leading-none tracking-tight">
                impromptu
              </Link>
              <nav className="flex flex-wrap items-center gap-2 sm:gap-3">
                <Link className="px-3 py-2 font-mono text-xs font-bold uppercase tracking-wide hover:underline" href={user ? "/home" : "/"}>
                  Explorer
                </Link>
                <Link
                  className="px-3 py-2 font-mono text-xs font-bold uppercase tracking-wide hover:underline"
                  href="/library"
                >
                  Library
                </Link>
                {user ? (
                  <>
                    <Link
                      className="px-3 py-2 font-mono text-xs font-bold uppercase tracking-wide hover:underline"
                      href="/dashboard"
                    >
                      Creator Hub
                    </Link>
                    <SignOutButton />
                  </>
                ) : (
                  <>
                    <Link
                      className="px-3 py-2 font-mono text-xs font-bold uppercase tracking-wide hover:underline"
                      href="/login"
                    >
                      Log in
                    </Link>
                    <Link className="ink-button ink-button-inverse px-4 py-3 text-xs" href="/signup">
                      Sign up
                    </Link>
                  </>
                )}
              </nav>
            </div>
          </header>
          <main className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10 lg:py-10">{children}</main>
          <footer className="mt-10 border-t-2 border-black">
            <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-end md:justify-between lg:px-10">
              <div>
                <p className="font-display text-4xl font-black uppercase leading-none tracking-tight sm:text-5xl">
                  impromptu
                </p>
                <p className="mt-3 font-mono text-xs uppercase tracking-wide text-stone-600">
                  Established for the curious
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 font-mono text-xs uppercase tracking-wide text-stone-700 sm:grid-cols-4">
                <Link href={user ? "/home" : "/"}>Explorer</Link>
                <Link href="/library">Library</Link>
                <Link href="/dashboard">Creator Hub</Link>
                <Link href="/signup">Join</Link>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
