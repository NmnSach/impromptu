import Link from "next/link";

export default function Home() {
  return (
    <div className="space-y-12 pb-16">
      <section className="grid gap-8 rounded-[2rem] border border-white/60 bg-[radial-gradient(circle_at_top_left,#fff7ed,transparent_42%),linear-gradient(135deg,#ffffff_0%,#f7f0e8_100%)] p-8 shadow-[0_20px_80px_rgba(120,99,69,0.08)] md:grid-cols-[1.2fr_0.8fr] md:p-12">
        <div className="space-y-6">
          <p className="inline-flex rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">
            Share the exact prompt
          </p>
          <div className="space-y-4">
            <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-stone-950 sm:text-5xl">
              Turn every AI post into a reusable prompt people can save, unlock, and launch.
            </h1>
            <p className="max-w-xl text-lg leading-8 text-stone-600">
              PromptLibrary gives creators a clean share page for their prompts and gives fans a personal prompt board they can actually use.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              className="inline-flex items-center justify-center rounded-full bg-stone-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-stone-700"
              href="/signup"
            >
              Start building your prompt library
            </Link>
            <Link
              className="inline-flex items-center justify-center rounded-full border border-stone-300 px-6 py-3 text-sm font-semibold text-stone-800 transition hover:border-stone-900"
              href="/login"
            >
              Log in
            </Link>
          </div>
        </div>
        <div className="grid gap-4">
          <div className="rounded-[1.75rem] border border-stone-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-stone-500">Creator flow</p>
            <p className="mt-2 text-lg font-semibold text-stone-900">Write once, share anywhere.</p>
            <p className="mt-2 text-sm leading-6 text-stone-600">
              Save your prompt, set a price if you want, and hand out one clean link in your bio, stories, or captions.
            </p>
          </div>
          <div className="rounded-[1.75rem] border border-stone-200 bg-stone-900 p-5 text-stone-50 shadow-sm">
            <p className="text-sm font-medium text-stone-300">Collector flow</p>
            <p className="mt-2 text-lg font-semibold">Copy. Open tool. Paste. Go.</p>
            <p className="mt-2 text-sm leading-6 text-stone-300">
              No brittle browser hacks. PromptLibrary copies the prompt, opens the right AI tool, and keeps the prompt in your library for later.
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          ["1", "Creators publish a prompt and get a share link instantly."],
          ["2", "Visitors save the prompt to collections inside their own account."],
          ["3", "Paid prompts unlock with Stripe Checkout and stay available forever."],
        ].map(([step, copy]) => (
          <div key={step} className="rounded-[1.5rem] border border-stone-200 bg-white/90 p-6 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-stone-400">Step {step}</p>
            <p className="mt-3 text-base leading-7 text-stone-700">{copy}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
