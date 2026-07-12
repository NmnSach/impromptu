import Link from "next/link";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/prompt-service";

const featuredPrompts = [
  {
    title: "Neon Monolith V4",
    type: "Image",
    tool: "Midjourney",
    description: "Hyper-structured lighting prompt for dense cinematic portraits and rain-soaked architecture.",
    accent: "bg-[var(--accent-orange)] text-white",
  },
  {
    title: "The 1954 Memory",
    type: "Text",
    tool: "ChatGPT",
    description: "A character-writing prompt tuned for sparse memoir voice and mechanical nostalgia.",
    accent: "bg-[var(--accent-blue)] text-white",
  },
  {
    title: "Lofi Analog Hiss",
    type: "Music",
    tool: "Suno",
    description: "Prompt scaffolding for tape-aged synth loops, brittle drums, and warm mono texture.",
    accent: "bg-[var(--accent-lime)] text-black",
  },
];

export default async function HomePage() {
  const user = await getCurrentUser().catch(() => null);

  if (!user) {
    redirect("/");
  }

  return (
    <div className="space-y-10 lg:space-y-14">
      <section className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="ink-panel-soft overflow-hidden">
          <div className="border-b-2 border-black px-5 py-6">
            <p className="font-display text-4xl font-black uppercase leading-none">Library</p>
            <p className="mt-2 font-mono text-xs uppercase tracking-wide text-stone-600">V.01 Archive</p>
          </div>
          <div className="divide-y-2 divide-black">
            {["All prompts", "Staff picks", "Visual arts", "Copywriting", "My collections"].map((item, index) => (
              <div
                key={item}
                className={`px-5 py-4 font-mono text-sm font-bold uppercase tracking-wide ${
                  index === 0 ? "bg-black text-white" : ""
                }`}
              >
                {item}
              </div>
            ))}
          </div>
          <div className="p-5">
            <Link className="ink-button w-full justify-center bg-[var(--accent-peach)]" href="/library">
              New collection
            </Link>
          </div>
        </aside>

        <div className="space-y-6">
          <section className="ink-panel relative overflow-hidden p-6 sm:p-8 lg:p-10">
            <div className="absolute right-6 top-6 hidden h-[82%] w-[22%] -rotate-12 border-[6px] border-black/10 sm:block" />
            <div className="relative max-w-4xl space-y-6">
              <p className="ink-tag bg-[var(--accent-peach)]">Prompt system</p>
              <h1 className="font-display text-5xl font-black uppercase leading-[0.92] tracking-tight sm:text-7xl lg:text-[5.5rem]">
                Collect the
                <span className="mt-2 block w-fit bg-black px-3 py-1 text-white">magic.</span>
              </h1>
              <p className="max-w-2xl border-l-4 border-black pl-5 text-lg leading-8 text-stone-700">
                impromptu turns creator prompts into an archive people can browse, save, unlock, and launch. The
                interface stays tactile, bold, and fast across every screen size.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link className="ink-button ink-button-inverse" href="/dashboard/new">
                  Submit entry
                </Link>
                <Link className="ink-button" href="/library">
                  Browse docs
                </Link>
              </div>
            </div>
          </section>

          <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
            <div className="space-y-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-wrap gap-2">
                  <span className="ink-tag bg-black text-white">Trending</span>
                  <span className="ink-tag">Newest</span>
                  <span className="ink-tag">Classic</span>
                </div>
                <div className="w-full md:max-w-sm">
                  <input className="ink-input font-mono text-sm uppercase" placeholder="Search the archive..." />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {featuredPrompts.map((prompt, index) => (
                  <article key={prompt.title} className="ink-panel overflow-hidden">
                    <div
                      className={`flex min-h-[180px] items-start justify-between border-b-2 border-black p-4 ${
                        index === 1 ? "bg-[#4d1900] text-white" : "bg-[var(--background-strong)]"
                      }`}
                    >
                      <span className={`ink-tag ${prompt.accent}`}>{prompt.type}</span>
                      <span className="font-mono text-xs font-bold uppercase">{prompt.tool}</span>
                    </div>
                    <div className="space-y-4 p-5">
                      <h2 className="font-display text-3xl font-black uppercase leading-tight tracking-tight">
                        {prompt.title}
                      </h2>
                      <p className="text-base leading-7 text-stone-700">{prompt.description}</p>
                      <div className="ink-rule flex items-center justify-between pt-4">
                        <span className="font-mono text-xs uppercase tracking-wide text-stone-600">Archive sample</span>
                        <span className="font-mono text-xl font-bold">[]</span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <aside className="space-y-5">
              <div className="ink-panel p-6">
                <p className="font-mono text-xs font-bold uppercase tracking-wide text-stone-600">Why it works</p>
                <h2 className="mt-4 font-display text-3xl font-black uppercase leading-tight">Built for collecting</h2>
                <p className="mt-4 text-base leading-7 text-stone-700">
                  Creators publish once, collectors save by collection, and each prompt stays one click away from the
                  right tool.
                </p>
              </div>
              <div className="ink-panel-soft p-6">
                <p className="font-mono text-xs font-bold uppercase tracking-wide text-stone-600">Membership</p>
                <p className="mt-4 text-lg leading-8">
                  Premium prompts can unlock instantly with Stripe-backed purchase flows once your catalog is ready.
                </p>
              </div>
            </aside>
          </section>
        </div>
      </section>
    </div>
  );
}
