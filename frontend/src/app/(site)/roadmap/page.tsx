import type { Metadata } from "next";
import { ArrowRight, CheckCircle2, Compass } from "lucide-react";
import Link from "next/link";

import { FadeIn, StaggerGrid, StaggerItem } from "@/components/motion-primitives";
import { buttonVariants } from "@/components/ui/button";
import { getAllDocs } from "@/lib/docs";
import { roadmapStages } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "DSA learning roadmap",
  description: "A practical sequence for learning data structures and algorithms from beginner to advanced.",
  alternates: { canonical: "/roadmap" },
};

const badgeTone = {
  sky: "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300",
  violet: "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-300",
  amber: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300",
};

export default function RoadmapPage() {
  const docs = getAllDocs();
  const bySlug = new Map(docs.map((doc) => [doc.slug, doc]));
  const foundations = ["time-complexity", "space-complexity", "recursion", "bit-manipulation"]
    .map((slug) => bySlug.get(slug))
    .filter(Boolean);

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <FadeIn>
        <header className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-zinc-600 shadow-subtle dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
            <Compass className="size-3.5 text-blue-600 dark:text-blue-400" /> Structured Sequence
          </span>
          <h1 className="mt-5 font-display text-4xl font-bold tracking-[-0.035em] text-zinc-950 sm:text-5xl dark:text-zinc-50">
            A roadmap that turns concepts into instincts.
          </h1>
          <p className="mt-4 text-base leading-7 text-zinc-600 sm:text-lg dark:text-zinc-400">
            Build dependable complexity and recursion fundamentals before combining patterns in harder interview problems.
          </p>
        </header>
      </FadeIn>

      <FadeIn delay={0.08}>
        <section className="surface-panel mt-12 p-5 sm:p-6" aria-labelledby="foundations-title">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
                Stage 00 / Prerequisites
              </p>
              <h2 id="foundations-title" className="mt-1 font-display text-xl font-bold text-zinc-950 dark:text-zinc-50">
                Foundation tools
              </h2>
            </div>
          </div>
          <StaggerGrid className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {foundations.map((doc) =>
              doc ? (
                <StaggerItem key={doc.slug}>
                  <Link
                    href={`/docs/${doc.slug}`}
                    className="group block h-full rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 transition hover:border-zinc-300 hover:bg-white dark:border-zinc-800 dark:bg-zinc-950/60 dark:hover:border-zinc-700"
                  >
                    <span className="font-display text-sm font-semibold text-zinc-900 transition-colors group-hover:text-blue-600 dark:text-zinc-100 dark:group-hover:text-blue-400">
                      {doc.title}
                    </span>
                    <span className="mt-1.5 block text-xs leading-5 text-zinc-500 dark:text-zinc-400">
                      {doc.description}
                    </span>
                  </Link>
                </StaggerItem>
              ) : null,
            )}
          </StaggerGrid>
        </section>
      </FadeIn>

      <div className="relative mt-10 space-y-6 before:absolute before:bottom-10 before:left-[1.2rem] before:top-10 before:w-px before:bg-zinc-200 dark:before:bg-zinc-800">
        {roadmapStages.map((stage, index) => {
          const stageDocs = stage.slugs.map((slug) => bySlug.get(slug)).filter(Boolean);
          return (
            <FadeIn key={stage.title} inView delay={index * 0.05}>
              <section
                className="relative grid gap-4 pl-12 sm:grid-cols-[10rem_1fr] sm:gap-7"
                aria-labelledby={`${stage.title.toLowerCase()}-title`}
              >
                <span className="absolute left-0 top-5 grid size-10 place-items-center rounded-xl border border-zinc-200 bg-white font-mono text-xs font-bold text-zinc-900 shadow-subtle dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="pt-3">
                  <span className={cn("inline-block rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider", badgeTone[stage.tone])}>
                    Stage {index + 1}
                  </span>
                  <h2
                    id={`${stage.title.toLowerCase()}-title`}
                    className="mt-2 font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50"
                  >
                    {stage.title}
                  </h2>
                </div>
                <div className="surface-panel p-5">
                  <p className="text-sm leading-7 text-zinc-600 dark:text-zinc-400">{stage.description}</p>
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {stageDocs.map((doc) =>
                      doc ? (
                        <Link
                          key={doc.slug}
                          href={`/docs/${doc.slug}`}
                          className="group flex items-start gap-3 rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 transition hover:-translate-y-0.5 hover:border-zinc-300 hover:bg-white hover:shadow-subtle dark:border-zinc-800 dark:bg-zinc-950/60 dark:hover:border-zinc-700"
                        >
                          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" />
                          <span className="min-w-0">
                            <span className="flex items-center gap-1.5 font-display text-sm font-semibold text-zinc-900 transition-colors group-hover:text-blue-600 dark:text-zinc-100 dark:group-hover:text-blue-400">
                              {doc.title}
                              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                            </span>
                            <span className="mt-1 block font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                              {doc.tags.slice(0, 3).join(" · ")}
                            </span>
                          </span>
                        </Link>
                      ) : null,
                    )}
                  </div>
                </div>
              </section>
            </FadeIn>
          );
        })}
      </div>

      <FadeIn inView>
        <div className="surface-panel mt-12 px-6 py-8 text-center">
          <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-zinc-50">
            Ready for your first lesson?
          </h2>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Start with complexity analysis, then let the roadmap guide your sequencing.
          </p>
          <Link href="/docs/time-complexity" className={cn(buttonVariants({ className: "mt-5" }))}>
            Start Time Complexity <ArrowRight className="size-4" />
          </Link>
        </div>
      </FadeIn>
    </div>
  );
}
