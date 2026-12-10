import { ArrowRight, ArrowUpRight, BookMarked, Braces, Cpu, Layers3, SearchCheck, Sparkles, Terminal } from "lucide-react";
import Link from "next/link";

import { HeroWorkbench } from "@/components/hero-workbench";
import { FadeIn, StaggerGrid, StaggerItem } from "@/components/motion-primitives";
import { SearchDialog } from "@/components/search-dialog";
import { buttonVariants } from "@/components/ui/button";
import { getAllDocs, getSearchIndex } from "@/lib/docs";
import { cn } from "@/lib/utils";

const highlights = [
  {
    icon: Braces,
    kicker: "01 / MULTI-LANGUAGE",
    title: "Implementation-first notes",
    text: "Side-by-side C++, Python, Java, and JavaScript implementations with step-by-step memory & complexity breakdowns.",
  },
  {
    icon: Cpu,
    kicker: "02 / SUB-SECOND RUNNER",
    title: "Instant compile & test suite",
    text: "Run custom stdin or automated test suites across 490+ problems with sub-second feedback and zero tab switching.",
  },
  {
    icon: Sparkles,
    kicker: "03 / GROUNDED AI",
    title: "Study coach & auto-hints",
    text: "Ask questions cited directly to your notes, review your submission mistakes, and get automatic failure hints.",
  },
];

export default function HomePage() {
  const docs = getAllDocs();
  const explicitlyFeatured = docs.filter((doc) => doc.featured);
  const featured = (explicitlyFeatured.length ? explicitlyFeatured : docs).slice(0, 6);
  const searchIndex = getSearchIndex();
  const popularSlugs = ["arrays", "binary-search", "graphs", "dynamic-programming"];
  const popular = popularSlugs
    .map((slug) => docs.find((doc) => doc.slug === slug))
    .filter((doc): doc is (typeof docs)[number] => Boolean(doc));
  const recent = [...docs].sort((a, b) => b.order - a.order).slice(0, 4);
  const collections = Array.from(new Set(docs.map((doc) => doc.category))).slice(0, 5);

  return (
    <>
      {/* ─── Hero ─── */}
      <section className="relative isolate overflow-hidden border-b border-zinc-200/80 dark:border-zinc-800/80">
        <div className="bg-hairline-grid pointer-events-none absolute inset-0 -z-10" />

        <div className="mx-auto grid max-w-[82rem] gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1.08fr_.92fr] lg:items-center lg:px-8 lg:py-28">
          <div className="max-w-2xl">
            <FadeIn delay={0}>
              <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-zinc-600 shadow-subtle dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                DSA Reference · Practice · AI Coach
              </div>
            </FadeIn>

            <FadeIn delay={0.06}>
              <h1 className="mt-6 font-display text-4xl font-bold tracking-[-0.035em] text-zinc-950 sm:text-5xl lg:text-[3.5rem] lg:leading-[1.06] dark:text-zinc-50">
                Master algorithms with{" "}
                <span className="text-accent-gradient">engineering precision.</span>
              </h1>
            </FadeIn>

            <FadeIn delay={0.12}>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-400">
                Deep technical notes, sub-second multi-language execution, curated test suites, and an AI study coach grounded strictly in your documentation.
              </p>
            </FadeIn>

            <FadeIn delay={0.18}>
              <div className="mt-7 max-w-lg">
                <SearchDialog documents={searchIndex} variant="hero" />
              </div>
            </FadeIn>

            <FadeIn delay={0.24}>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/docs/time-complexity" className={cn(buttonVariants({ size: "lg" }))}>
                  Start reading <ArrowRight className="size-4" />
                </Link>
                <Link href="/problems" className={cn(buttonVariants({ variant: "outline", size: "lg" }))}>
                  <Terminal className="size-4" /> Browse problems
                </Link>
              </div>
            </FadeIn>

            <FadeIn delay={0.3}>
              <dl className="mt-10 grid max-w-md grid-cols-3 gap-6 border-t border-zinc-200/80 pt-6 dark:border-zinc-800/80">
                {[
                  { label: "Topics", value: `${docs.length}` },
                  { label: "Problems", value: "495+" },
                  { label: "Languages", value: "9" },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <dd className="font-display text-2xl font-bold tabular-nums tracking-tight text-zinc-950 dark:text-zinc-50">
                      {value}
                    </dd>
                    <dt className="mt-0.5 font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      {label}
                    </dt>
                  </div>
                ))}
              </dl>
            </FadeIn>
          </div>

          <HeroWorkbench />
        </div>
      </section>

      {/* ─── Collections ─── */}
      <section className="mx-auto max-w-[82rem] px-4 py-18 sm:px-6 sm:py-20 lg:px-8">
        <FadeIn inView>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
                Curriculum
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
                Build a mental model, layer by layer.
              </h2>
            </div>
            <Link
              href="/docs"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-700 transition-colors hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
            >
              View full library <ArrowRight className="size-4" />
            </Link>
          </div>
        </FadeIn>

        <StaggerGrid className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {collections.map((collection, index) => (
            <StaggerItem key={collection}>
              <Link
                href="/docs"
                className="surface-panel-interactive group flex h-full flex-col justify-between p-5 hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-zinc-400 dark:text-zinc-500">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <ArrowUpRight className="size-4 text-zinc-300 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-600 dark:text-zinc-600 dark:group-hover:text-blue-400" />
                </div>
                <div className="mt-6">
                  <span className="block font-display text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                    {collection}
                  </span>
                  <span className="mt-1.5 block font-mono text-xs text-zinc-500 dark:text-zinc-400">
                    {docs.filter((doc) => doc.category === collection).length} modules
                  </span>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* ─── Platform Pillars ─── */}
      <section className="border-t border-zinc-200/80 bg-zinc-50/50 py-18 sm:py-20 dark:border-zinc-800/80 dark:bg-zinc-950/50">
        <div className="mx-auto max-w-[82rem] px-4 sm:px-6 lg:px-8">
          <FadeIn inView>
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
                Architecture
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
                Designed for deliberate engineering practice
              </h2>
            </div>
          </FadeIn>

          <StaggerGrid className="mt-10 grid gap-4 md:grid-cols-3">
            {highlights.map(({ icon: Icon, kicker, title, text }) => (
              <StaggerItem key={title}>
                <article className="surface-panel-interactive h-full p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-medium tracking-wider text-zinc-400 dark:text-zinc-500">
                      {kicker}
                    </span>
                    <span className="grid size-9 place-items-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                      <Icon className="size-4" />
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {text}
                  </p>
                </article>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* ─── Featured Lessons ─── */}
      <section className="border-y border-zinc-200/80 py-18 sm:py-20 dark:border-zinc-800/80">
        <div className="mx-auto max-w-[82rem] px-4 sm:px-6 lg:px-8">
          <FadeIn inView>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
                  Core Topics
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
                  High-leverage patterns
                </h2>
              </div>
              <Link href="/docs/time-complexity" className={cn(buttonVariants({ variant: "outline" }))}>
                Browse all <ArrowRight className="size-4" />
              </Link>
            </div>
          </FadeIn>

          <StaggerGrid className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {featured.map((doc, index) => (
              <StaggerItem key={doc.slug}>
                <Link
                  href={`/docs/${doc.slug}`}
                  className="surface-panel-interactive group relative flex h-full flex-col justify-between p-6 hover:-translate-y-0.5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                        {doc.category}
                      </span>
                      <span className="font-mono text-xs text-zinc-400 dark:text-zinc-600">
                        #{String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="mt-5 flex items-center gap-2 font-display text-lg font-semibold text-zinc-950 transition-colors group-hover:text-blue-600 dark:text-zinc-50 dark:group-hover:text-blue-400">
                      {doc.title}
                      <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {doc.description}
                    </p>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-1.5 border-t border-zinc-100 pt-4 dark:border-zinc-800/80">
                    {doc.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-[11px] text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* ─── Popular + Recent ─── */}
      <section className="mx-auto grid max-w-[82rem] gap-12 px-4 py-18 sm:px-6 sm:py-20 lg:grid-cols-2 lg:px-8">
        <FadeIn inView>
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
            Frequently referenced
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            Core interview foundations
          </h2>
          <div className="mt-6 grid gap-2.5">
            {popular.map((doc, index) => (
              <Link
                key={doc.slug}
                href={`/docs/${doc.slug}`}
                className="surface-panel-interactive group flex items-center gap-4 p-4"
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-zinc-200 bg-zinc-50 font-mono text-xs font-semibold text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display font-semibold text-zinc-950 transition-colors group-hover:text-blue-600 dark:text-zinc-50 dark:group-hover:text-blue-400">
                    {doc.title}
                  </span>
                  <span className="mt-0.5 block truncate font-mono text-xs text-zinc-500 dark:text-zinc-400">
                    {doc.tags.slice(0, 3).join(" · ")}
                  </span>
                </span>
                <ArrowRight className="size-4 shrink-0 text-zinc-300 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-blue-600 dark:text-zinc-600 dark:group-hover:text-blue-400" />
              </Link>
            ))}
          </div>
        </FadeIn>

        <FadeIn inView delay={0.08}>
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
            Advanced toolkit
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            Specialized structures &amp; math
          </h2>
          <div className="mt-6 grid gap-2.5">
            {recent.map((doc) => (
              <Link
                key={doc.slug}
                href={`/docs/${doc.slug}`}
                className="surface-panel-interactive group flex items-center justify-between gap-4 p-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-display font-semibold text-zinc-950 transition-colors group-hover:text-blue-600 dark:text-zinc-50 dark:group-hover:text-blue-400">
                      {doc.title}
                    </span>
                    <span className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                      {doc.level}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-1 text-xs text-zinc-500 dark:text-zinc-400">
                    {doc.description}
                  </p>
                </div>
                <ArrowUpRight className="size-4 shrink-0 text-zinc-300 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-600 dark:text-zinc-600 dark:group-hover:text-blue-400" />
              </Link>
            ))}
          </div>
        </FadeIn>
      </section>

      {/* ─── CTA ─── */}
      <section className="mx-auto max-w-[82rem] px-4 pb-20 sm:px-6 lg:px-8">
        <FadeIn inView>
          <div className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 px-6 py-10 text-white sm:px-10 sm:py-12">
            <div className="bg-dot-matrix pointer-events-none absolute inset-0 opacity-30" />
            <div className="relative grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
              <div>
                <div className="inline-flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.14em] text-blue-400">
                  <SearchCheck className="size-3.5" /> Structured sequence
                </div>
                <h2 className="mt-3 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                  Follow a sequence, not random tabs.
                </h2>
                <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-zinc-400">
                  Move from complexity foundations to graphs and dynamic programming with prerequisites mapped out.
                </p>
                <div className="mt-4 flex items-center gap-2 font-mono text-xs text-zinc-400">
                  <Layers3 className="size-3.5 text-zinc-500" />
                  <BookMarked className="size-3.5 text-zinc-500" />
                  Concepts · Test Cases · Grounded AI Coaching
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/roadmap"
                  className={cn(buttonVariants({ size: "lg" }), "bg-white text-zinc-950 hover:bg-zinc-200")}
                >
                  Open roadmap <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/ai-coach"
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-5 text-sm font-semibold text-zinc-100 transition hover:border-zinc-700 hover:bg-zinc-800"
                >
                  <Sparkles className="size-4 text-blue-400" /> Ask AI Coach
                </Link>
              </div>
            </div>
          </div>
        </FadeIn>
      </section>
    </>
  );
}
