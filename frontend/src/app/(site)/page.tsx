import { ArrowRight, ArrowUpRight, BookMarked, Braces, CheckCircle2, Code2, Layers3, Network, SearchCheck, Sparkles, Terminal, Zap } from "lucide-react";
import Link from "next/link";

import { SearchDialog } from "@/components/search-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getAllDocs, getSearchIndex } from "@/lib/docs";

const highlights = [
  { icon: Braces, title: "Implementation-first", text: "Compare C++, Java, and Python solutions without changing pages.", color: "from-blue-500/10 to-indigo-500/10 dark:from-blue-500/5 dark:to-indigo-500/5", iconColor: "text-blue-600 dark:text-blue-400" },
  { icon: SearchCheck, title: "Search everything", text: "Find concepts, complexity discussions, and code snippets in milliseconds.", color: "from-violet-500/10 to-purple-500/10 dark:from-violet-500/5 dark:to-purple-500/5", iconColor: "text-violet-600 dark:text-violet-400" },
  { icon: BookMarked, title: "Revision-ready", text: "Use dry runs, mistakes, questions, and practice prompts to make concepts stick.", color: "from-emerald-500/10 to-teal-500/10 dark:from-emerald-500/5 dark:to-teal-500/5", iconColor: "text-emerald-600 dark:text-emerald-400" },
];

export default function HomePage() {
  const docs = getAllDocs();
  const explicitlyFeatured = docs.filter((doc) => doc.featured);
  const featured = (explicitlyFeatured.length ? explicitlyFeatured : docs).slice(0, 6);
  const searchIndex = getSearchIndex();
  const popularSlugs = ["arrays", "binary-search", "graphs", "dynamic-programming"];
  const popular = popularSlugs.map((slug) => docs.find((doc) => doc.slug === slug)).filter((doc): doc is (typeof docs)[number] => Boolean(doc));
  const recent = [...docs].sort((a, b) => b.order - a.order).slice(0, 4);
  const collections = Array.from(new Set(docs.map((doc) => doc.category))).slice(0, 5);

  return (
    <>
      {/* ─── Hero ─── */}
      <section className="relative isolate overflow-hidden border-b border-slate-200/60 dark:border-slate-800/40">
        {/* Ambient gradient */}
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-1/2 left-1/4 h-[600px] w-[600px] rounded-full bg-blue-400/10 blur-[120px] dark:bg-blue-600/8" />
          <div className="absolute -top-1/3 right-1/4 h-[500px] w-[500px] rounded-full bg-violet-400/8 blur-[100px] dark:bg-violet-600/6" />
          <div className="absolute bottom-0 left-1/2 h-[300px] w-[800px] -translate-x-1/2 rounded-full bg-indigo-400/5 blur-[80px]" />
        </div>

        <div className="mx-auto grid max-w-[78rem] gap-12 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-[1.1fr_.9fr] lg:items-center lg:px-8 lg:py-32">
          <div className="max-w-3xl">
            {/* Badge */}
            <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-blue-200/60 bg-blue-50/80 px-3.5 py-1.5 text-xs font-semibold text-blue-700 backdrop-blur-sm dark:border-blue-900/40 dark:bg-blue-950/30 dark:text-blue-300">
              <Sparkles className="size-3.5" /> Clear explanations · Practical patterns · Zero clutter
            </div>

            {/* Headline */}
            <h1 className="animate-fade-up mt-6 font-display text-4xl font-bold tracking-[-0.03em] text-slate-950 sm:text-5xl lg:text-[3.5rem] lg:leading-[1.1] dark:text-slate-50 [animation-delay:80ms]">
              Learn DSA like you{" "}
              <span className="text-gradient">will actually use it.</span>
            </h1>

            <p className="animate-fade-up mt-6 max-w-xl text-lg leading-relaxed text-slate-600 dark:text-slate-400 [animation-delay:160ms]">
              A modern, visual reference for mastering the data structures and algorithms behind confident problem solving.
            </p>

            {/* Search */}
            <div className="animate-fade-up mt-8 max-w-lg [animation-delay:240ms]">
              <SearchDialog documents={searchIndex} variant="hero" />
            </div>

            {/* CTAs */}
            <div className="animate-fade-up mt-7 flex flex-wrap gap-3 [animation-delay:320ms]">
              <Link href="/docs/time-complexity" className={cn(buttonVariants({ size: "lg" }))}>
                Start learning <ArrowRight className="ml-1 size-4" />
              </Link>
              <Link href="/playground" className={cn(buttonVariants({ variant: "outline", size: "lg" }))}>
                <Terminal className="mr-1 size-4" /> Open playground
              </Link>
            </div>

            {/* Stats */}
            <dl className="animate-fade-up mt-12 grid max-w-md grid-cols-3 gap-6 [animation-delay:400ms]">
              {[
                { label: "Topics", value: `${docs.length}+` },
                { label: "Problems", value: "500+" },
                { label: "Languages", value: "9" },
              ].map(({ label, value }) => (
                <div key={label} className="relative pl-4 before:absolute before:left-0 before:top-0 before:h-full before:w-px before:bg-gradient-to-b before:from-blue-500/40 before:to-transparent">
                  <dd className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-slate-50">{value}</dd>
                  <dt className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">{label}</dt>
                </div>
              ))}
            </dl>
          </div>

          {/* Hero card */}
          <div className="animate-slide-up relative mx-auto w-full max-w-md [animation-delay:200ms]">
            <div className="absolute -inset-4 -z-10 rounded-3xl bg-gradient-to-br from-blue-500/10 via-indigo-500/5 to-violet-500/10 blur-2xl" />
            <div className="overflow-hidden rounded-2xl border border-slate-200/60 bg-white/90 shadow-card backdrop-blur-xl dark:border-slate-700/40 dark:bg-slate-900/60">
              <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4 dark:border-slate-800/60">
                <div className="flex gap-1.5">
                  <span className="size-2.5 rounded-full bg-rose-400/80" />
                  <span className="size-2.5 rounded-full bg-amber-400/80" />
                  <span className="size-2.5 rounded-full bg-emerald-400/80" />
                </div>
                <span className="ml-2 font-display text-sm font-semibold text-slate-800 dark:text-slate-200">Your learning path</span>
                <span className="ml-auto rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">Active</span>
              </div>
              <div className="space-y-2 p-4">
                {[
                  { n: "01", title: "Analyze", caption: "Time & space complexity", done: true },
                  { n: "02", title: "Model", caption: "Arrays, trees, graphs", done: true },
                  { n: "03", title: "Optimize", caption: "Greedy and dynamic programming", done: false },
                  { n: "04", title: "Scale", caption: "Segment trees, DSU, tries", done: false },
                ].map(({ n, title, caption, done }) => (
                  <div key={n} className={cn(
                    "flex items-center gap-3.5 rounded-xl p-3.5 transition-colors",
                    done
                      ? "bg-emerald-50/60 dark:bg-emerald-950/15"
                      : "bg-slate-50/80 dark:bg-slate-800/30"
                  )}>
                    <span className={cn(
                      "grid size-8 shrink-0 place-items-center rounded-lg font-mono text-xs font-bold shadow-subtle",
                      done
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                        : "bg-white text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                    )}>{n}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</span>
                      <span className="block text-xs text-slate-500 dark:text-slate-400">{caption}</span>
                    </span>
                    {done && <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Collections ─── */}
      <section className="mx-auto max-w-[78rem] px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-display text-sm font-semibold text-blue-600 dark:text-blue-400">Explore by collection</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-slate-50">
              Build a mental model, layer by layer.
            </h2>
          </div>
          <Link href="/docs" className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300">
            View the full library <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {collections.map((collection, index) => (
            <Link
              key={collection}
              href="/docs"
              className="gradient-border group rounded-2xl border border-slate-200/60 bg-gradient-to-br from-white to-slate-50/50 p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-card dark:border-slate-800/40 dark:from-slate-900/50 dark:to-slate-900/20"
            >
              <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 text-sm font-bold text-blue-700 dark:from-blue-950/50 dark:to-indigo-950/50 dark:text-blue-300">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="mt-5 flex items-start justify-between gap-2 font-display text-sm font-semibold text-slate-950 dark:text-slate-50">
                {collection}
                <ArrowUpRight className="size-4 shrink-0 text-slate-300 transition-all duration-200 group-hover:text-blue-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 dark:text-slate-600" />
              </span>
              <span className="mt-2 block text-xs leading-5 text-slate-500 dark:text-slate-400">
                {docs.filter((doc) => doc.category === collection).length} focused lessons
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ─── Features ─── */}
      <section className="mx-auto max-w-[78rem] px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-display text-sm font-semibold text-violet-600 dark:text-violet-400">Made for focused learning</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-slate-50">
            Everything you need around each pattern
          </h2>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {highlights.map(({ icon: Icon, title, text, color, iconColor }) => (
            <article key={title} className="gradient-border group rounded-2xl border border-slate-200/60 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-card dark:border-slate-800/40 dark:bg-slate-900/40">
              <span className={cn("grid size-11 place-items-center rounded-xl bg-gradient-to-br", color)}>
                <Icon className={cn("size-5", iconColor)} />
              </span>
              <h3 className="mt-5 font-display font-semibold text-slate-950 dark:text-slate-50">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ─── Featured Lessons ─── */}
      <section className="relative border-y border-slate-200/60 py-20 dark:border-slate-800/40">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-slate-50/50 to-white dark:from-slate-900/20 dark:to-slate-950" />
        <div className="mx-auto max-w-[78rem] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-display text-sm font-semibold text-blue-600 dark:text-blue-400">Featured lessons</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-slate-50">Start with a high-leverage topic</h2>
            </div>
            <Button variant="outline" asChild>
              <Link href="/docs/time-complexity">Browse all <ArrowRight className="ml-1 size-4" /></Link>
            </Button>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {featured.map((doc, index) => (
              <Link
                key={doc.slug}
                href={`/docs/${doc.slug}`}
                className="gradient-border group relative overflow-hidden rounded-2xl border border-slate-200/60 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-card dark:border-slate-800/40 dark:bg-slate-900/40"
              >
                <span className="absolute right-4 top-4 font-mono text-xs font-bold text-slate-300 dark:text-slate-700">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="inline-block rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                  {doc.category}
                </span>
                <h3 className="mt-5 flex items-center gap-2 font-display text-lg font-semibold text-slate-950 group-hover:text-blue-600 dark:text-slate-50 dark:group-hover:text-blue-400">
                  {doc.title}
                  <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
                </h3>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{doc.description}</p>
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {doc.tags.slice(0, 3).map((tag) => (
                    <span key={tag} className="rounded-md border border-slate-200/60 px-2 py-0.5 text-[11px] font-medium text-slate-500 dark:border-slate-700/40 dark:text-slate-400">
                      {tag}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Popular + Recent ─── */}
      <section className="mx-auto grid max-w-[78rem] gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div>
          <p className="font-display text-sm font-semibold text-blue-600 dark:text-blue-400">Popular algorithms</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-slate-50">The patterns people return to.</h2>
          <div className="mt-8 grid gap-3">
            {popular.map((doc, index) => (
              <Link
                key={doc.slug}
                href={`/docs/${doc.slug}`}
                className="gradient-border group flex items-center gap-4 rounded-2xl border border-slate-200/60 bg-white p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card dark:border-slate-800/40 dark:bg-slate-900/40"
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-blue-50 font-mono text-xs font-bold text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display font-semibold text-slate-950 group-hover:text-blue-600 dark:text-slate-50 dark:group-hover:text-blue-400">{doc.title}</span>
                  <span className="mt-0.5 block truncate text-xs text-slate-500 dark:text-slate-400">{doc.tags.slice(0, 3).join(" · ")}</span>
                </span>
                <ArrowRight className="size-4 shrink-0 text-slate-300 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-blue-500 dark:text-slate-600" />
              </Link>
            ))}
          </div>
        </div>
        <div>
          <p className="font-display text-sm font-semibold text-violet-600 dark:text-violet-400">Fresh in the library</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-slate-50">New concepts to add to your toolkit.</h2>
          <div className="mt-8 grid gap-3">
            {recent.map((doc) => (
              <Link
                key={doc.slug}
                href={`/docs/${doc.slug}`}
                className="gradient-border group rounded-2xl border border-slate-200/60 bg-white p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card dark:border-slate-800/40 dark:bg-slate-900/40"
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="rounded-full bg-violet-50 px-2.5 py-1 text-[11px] font-bold text-violet-700 dark:bg-violet-950/30 dark:text-violet-300">{doc.level}</span>
                  <ArrowUpRight className="size-4 text-slate-300 transition-all duration-200 group-hover:text-violet-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 dark:text-slate-600" />
                </span>
                <span className="mt-3 block font-display font-semibold text-slate-950 group-hover:text-violet-600 dark:text-slate-50 dark:group-hover:text-violet-400">{doc.title}</span>
                <span className="mt-1 block line-clamp-1 text-xs leading-5 text-slate-500 dark:text-slate-400">{doc.description}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="mx-auto max-w-[78rem] px-4 py-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 px-6 py-12 text-white sm:px-12 sm:py-16">
          {/* Decorative glows */}
          <div className="absolute -right-20 -top-20 size-60 rounded-full bg-blue-600/10 blur-[80px]" />
          <div className="absolute -bottom-20 -left-20 size-60 rounded-full bg-violet-600/10 blur-[80px]" />

          <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-blue-300">
                <Zap className="size-4" /> Structured progression
              </div>
              <h2 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Follow a roadmap, not random tabs.
              </h2>
              <p className="mt-4 max-w-xl leading-7 text-slate-300">
                Move from foundations to advanced patterns with a sequence that mirrors how real interview problems compound.
              </p>
              <div className="mt-5 flex items-center gap-2 text-sm text-slate-400">
                <Layers3 className="size-4 text-blue-400" /> Concepts, visual explanations, runnable code, and practice in one flow.
              </div>
            </div>
            <Link href="/roadmap" className={cn(buttonVariants({ variant: "secondary", size: "lg" }), "self-start bg-white text-slate-950 shadow-md hover:bg-slate-100 border-0")}>
              Open roadmap <ArrowRight className="ml-1 size-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
