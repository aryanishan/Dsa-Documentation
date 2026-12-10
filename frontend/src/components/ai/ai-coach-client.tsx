"use client";

import {
  ArrowUpRight,
  BookOpen,
  Bot,
  LoaderCircle,
  LogIn,
  NotebookPen,
  RefreshCw,
  Send,
  Sparkles,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { useBrowserSession } from "@/components/account/account-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ApiError,
  api,
  type AiAskResponse,
  type AiCoachResponse,
  type AiSavedNote,
} from "@/lib/api";

const ASK_EXAMPLES = [
  "How does dynamic programming differ from greedy algorithms?",
  "When should I use a deque instead of a regular queue?",
  "What are the time complexities of binary search tree operations?",
];

const COACH_EXAMPLES = [
  "Check my past mistakes and recommend a study plan with prerequisites first.",
  "Which topics should I review before tackling dynamic programming?",
  "Create and save a 3-step study plan based on my recent errors.",
];

export function AiCoachClient() {
  const { session, hydrated } = useBrowserSession();
  const isRemoteSignedIn = Boolean(hydrated && session && session.mode === "remote" && session.token);
  const token = isRemoteSignedIn && session ? session.token : "";

  const [question, setQuestion] = useState("");
  const [askLoading, setAskLoading] = useState(false);
  const [askError, setAskError] = useState<string | null>(null);
  const [askResult, setAskResult] = useState<AiAskResponse | null>(null);

  const [coachMessage, setCoachMessage] = useState("");
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachError, setCoachError] = useState<string | null>(null);
  const [coachResult, setCoachResult] = useState<AiCoachResponse | null>(null);

  const [savedNotes, setSavedNotes] = useState<AiSavedNote[]>([]);
  const [notesLoading, setNotesLoading] = useState(false);
  const [notesError, setNotesError] = useState<string | null>(null);

  const loadSavedNotes = useCallback(async () => {
    if (!token) {
      setSavedNotes([]);
      return;
    }
    setNotesLoading(true);
    setNotesError(null);
    try {
      const result = await api.notes.list(token, { limit: 20 });
      setSavedNotes(result.items);
    } catch (error) {
      setNotesError(error instanceof ApiError ? error.message : "Could not load saved notes.");
    } finally {
      setNotesLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadSavedNotes();
  }, [loadSavedNotes]);

  async function handleAskSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = question.trim();
    if (!trimmed || !token) return;

    setAskLoading(true);
    setAskError(null);
    try {
      const response = await api.ai.ask({ question: trimmed }, token);
      setAskResult(response);
    } catch (error) {
      setAskError(error instanceof ApiError ? error.message : "Failed to query the notes.");
    } finally {
      setAskLoading(false);
    }
  }

  async function handleCoachSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = coachMessage.trim();
    if (!trimmed || !token) return;

    setCoachLoading(true);
    setCoachError(null);
    try {
      const response = await api.ai.coach({ message: trimmed }, token);
      setCoachResult(response);
      if (response.savedNotes.length > 0) {
        void loadSavedNotes();
      }
    } catch (error) {
      setCoachError(error instanceof ApiError ? error.message : "Failed to run the study coach.");
    } finally {
      setCoachLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 font-display text-sm font-semibold text-blue-600 dark:text-blue-400">
            <Sparkles className="size-4" /> AI learning assistant
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-slate-950 sm:text-4xl dark:text-slate-50">
            Ask the notes &amp; Study coach
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Query the AlgoNotes documentation with grounded citations, or ask the Study Coach to review your recent problem mistakes and save a personalized study plan.
          </p>
        </div>
      </header>

      {hydrated && !isRemoteSignedIn && (
        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-sm text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-100 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold">Sign in with your AlgoNotes account to use AI features.</p>
            <p className="mt-0.5 text-xs text-amber-800 dark:text-amber-200/80">
              AI endpoints require an active backend session for authentication, rate limiting, and saving your study notes.
            </p>
          </div>
          <Button asChild size="sm" className="shrink-0">
            <Link href="/login">
              <LogIn className="mr-1.5 size-4" /> Sign in
            </Link>
          </Button>
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(19rem,0.85fr)]">
        <section>
          <Tabs defaultValue="ask" className="w-full">
            <TabsList className="grid w-full grid-cols-2 rounded-xl p-1">
              <TabsTrigger value="ask" className="gap-2 rounded-lg">
                <BookOpen className="size-4" /> Ask the notes
              </TabsTrigger>
              <TabsTrigger value="coach" className="gap-2 rounded-lg">
                <Bot className="size-4" /> Study coach
              </TabsTrigger>
            </TabsList>

            <TabsContent value="ask" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle>Ask the notes</CardTitle>
                  <CardDescription>
                    Retrieves the top 5 matching documentation sections and answers strictly from your notes with numbered citations.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <form onSubmit={handleAskSubmit} className="space-y-3">
                    <textarea
                      value={question}
                      onChange={(event) => setQuestion(event.target.value)}
                      placeholder="Ask a DSA question covered in the documentation…"
                      rows={3}
                      disabled={!isRemoteSignedIn || askLoading}
                      className="w-full resize-y rounded-xl border border-slate-200 bg-white p-3 text-sm leading-6 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        {ASK_EXAMPLES.map((example) => (
                          <button
                            key={example}
                            type="button"
                            disabled={!isRemoteSignedIn || askLoading}
                            onClick={() => setQuestion(example)}
                            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-left text-xs text-slate-600 transition hover:bg-slate-100 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            {example}
                          </button>
                        ))}
                      </div>
                      <Button type="submit" disabled={!isRemoteSignedIn || askLoading || question.trim().length < 2}>
                        {askLoading ? (
                          <LoaderCircle className="mr-2 size-4 animate-spin" />
                        ) : (
                          <Send className="mr-2 size-4" />
                        )}
                        {askLoading ? "Searching notes…" : "Ask notes"}
                      </Button>
                    </div>
                  </form>

                  {askError && (
                    <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300">
                      {askError}
                    </div>
                  )}

                  {askResult && (
                    <div className="space-y-4 border-t border-slate-200 pt-5 dark:border-slate-800">
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Answer
                        </h3>
                        <p className="mt-2 whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm leading-7 text-slate-800 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-200">
                          {askResult.answer}
                        </p>
                      </div>

                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Source links ({askResult.sources.length})
                        </h3>
                        {askResult.sources.length === 0 ? (
                          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">No source chunks returned.</p>
                        ) : (
                          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                            {askResult.sources.map((source) => (
                              <li key={`${source.slug}-${source.heading}-${source.index ?? 0}`}>
                                <Link
                                  href={source.url}
                                  className="flex items-start justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 text-sm transition hover:border-blue-300 hover:bg-blue-50/40 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-blue-800 dark:hover:bg-blue-950/20"
                                >
                                  <span className="min-w-0">
                                    <span className="block truncate font-semibold text-slate-900 dark:text-slate-100">
                                      {source.index ? `[${source.index}] ` : ""}
                                      {source.title}
                                    </span>
                                    <span className="mt-0.5 block truncate text-xs text-slate-500 dark:text-slate-400">
                                      {source.heading}
                                    </span>
                                  </span>
                                  <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-slate-400" />
                                </Link>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="coach" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle>Study coach</CardTitle>
                  <CardDescription>
                    Uses your submission history and documentation prerequisites to recommend what to study next and save study plans.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <form onSubmit={handleCoachSubmit} className="space-y-3">
                    <textarea
                      value={coachMessage}
                      onChange={(event) => setCoachMessage(event.target.value)}
                      placeholder="Ask the study coach what to practice next or request a saved study plan…"
                      rows={3}
                      disabled={!isRemoteSignedIn || coachLoading}
                      className="w-full resize-y rounded-xl border border-slate-200 bg-white p-3 text-sm leading-6 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        {COACH_EXAMPLES.map((example) => (
                          <button
                            key={example}
                            type="button"
                            disabled={!isRemoteSignedIn || coachLoading}
                            onClick={() => setCoachMessage(example)}
                            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-left text-xs text-slate-600 transition hover:bg-slate-100 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            {example}
                          </button>
                        ))}
                      </div>
                      <Button type="submit" disabled={!isRemoteSignedIn || coachLoading || coachMessage.trim().length < 2}>
                        {coachLoading ? (
                          <LoaderCircle className="mr-2 size-4 animate-spin" />
                        ) : (
                          <Bot className="mr-2 size-4" />
                        )}
                        {coachLoading ? "Coaching…" : "Run coach"}
                      </Button>
                    </div>
                  </form>

                  {coachError && (
                    <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300">
                      {coachError}
                    </div>
                  )}

                  {coachResult && (
                    <div className="space-y-5 border-t border-slate-200 pt-5 dark:border-slate-800">
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Coach recommendation
                        </h3>
                        <p className="mt-2 whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm leading-7 text-slate-800 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-200">
                          {coachResult.answer}
                        </p>
                      </div>

                      <div>
                        <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          <Wrench className="size-3.5" /> Tools used ({coachResult.toolsUsed.length})
                        </h3>
                        {coachResult.toolsUsed.length === 0 ? (
                          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">No tools were invoked.</p>
                        ) : (
                          <div className="mt-2 flex flex-wrap gap-2">
                            {coachResult.toolsUsed.map((tool, index) => (
                              <span
                                key={`${tool.name}-${index}`}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                              >
                                {tool.name}
                                {tool.args && Object.keys(tool.args).length > 0 ? (
                                  <span className="text-slate-400">
                                    ({typeof tool.args.query === "string"
                                      ? tool.args.query
                                      : typeof tool.args.title === "string"
                                        ? tool.args.title
                                        : "args"})
                                  </span>
                                ) : null}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {coachResult.sources.length > 0 && (
                        <div>
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Source links ({coachResult.sources.length})
                          </h3>
                          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                            {coachResult.sources.map((source) => (
                              <li key={source.url}>
                                <Link
                                  href={source.url}
                                  className="flex items-start justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 text-sm transition hover:border-blue-300 hover:bg-blue-50/40 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-blue-800 dark:hover:bg-blue-950/20"
                                >
                                  <span className="min-w-0">
                                    <span className="block truncate font-semibold text-slate-900 dark:text-slate-100">
                                      {source.title}
                                    </span>
                                    <span className="mt-0.5 block truncate text-xs text-slate-500 dark:text-slate-400">
                                      {source.heading}
                                    </span>
                                  </span>
                                  <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-slate-400" />
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {coachResult.savedNotes.length > 0 && (
                        <div>
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Newly saved study plans ({coachResult.savedNotes.length})
                          </h3>
                          <ul className="mt-2 space-y-2">
                            {coachResult.savedNotes.map((note) => (
                              <li
                                key={note.id}
                                className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 dark:border-emerald-900/60 dark:bg-emerald-950/20"
                              >
                                <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                                  {note.title}
                                </p>
                                <p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-emerald-800 dark:text-emerald-300/90">
                                  {note.content}
                                </p>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </section>

        {/* Saved notes panel */}
        <aside>
          <Card>
            <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0">
              <div>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <NotebookPen className="size-4 text-blue-500" /> Saved notes
                </CardTitle>
                <CardDescription className="mt-1">
                  Study plans and automatic AI problem feedback saved to your account.
                </CardDescription>
              </div>
              {isRemoteSignedIn && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => void loadSavedNotes()}
                  disabled={notesLoading}
                  title="Refresh saved notes"
                  className="size-8 shrink-0"
                >
                  <RefreshCw className={`size-4 ${notesLoading ? "animate-spin" : ""}`} />
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {!isRemoteSignedIn ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Sign in to view your saved study plans and AI feedback notes.
                </p>
              ) : notesError ? (
                <p className="text-sm text-rose-600 dark:text-rose-400">{notesError}</p>
              ) : notesLoading && savedNotes.length === 0 ? (
                <p className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                  <LoaderCircle className="size-4 animate-spin" /> Loading saved notes…
                </p>
              ) : savedNotes.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No saved notes yet. Ask the Study Coach to save a study plan, or run code on a problem page to receive AI feedback.
                </p>
              ) : (
                <ul className="space-y-3">
                  {savedNotes.map((note) => (
                    <li
                      key={note.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/50"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {note.title}
                        </p>
                      </div>
                      <p className="mt-1.5 whitespace-pre-wrap text-xs leading-5 text-slate-600 dark:text-slate-300">
                        {note.content}
                      </p>
                      <p className="mt-2 text-[11px] text-slate-400">
                        {new Date(note.createdAt).toLocaleString()}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
