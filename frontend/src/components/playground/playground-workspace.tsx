"use client";

import Editor from "@monaco-editor/react";
import {
  Check,
  ChevronDown,
  Clipboard,
  Download,
  FileCode2,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Settings2,
  Square,
  TimerReset,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { ApiError, api } from "@/lib/api";
import { cn } from "@/lib/utils";

type PlaygroundLanguage = {
  id: string;
  label: string;
  monacoLanguage: string;
  extension: string;
  starterCode: string;
};

type TerminalLine = {
  text: string;
  kind: "system" | "stdout" | "stderr" | "input" | "info";
};

type RunState = "idle" | "awaiting-input" | "running" | "success" | "error";

const needsInputPatterns: Record<string, RegExp> = {
  javascript: /fs\.readFileSync\(\s*0\s*\)|readline/,
  typescript: /fs\.readFileSync\(\s*0\s*\)|readline/,
  python: /input\(/,
  cpp: /cin|scanf|getline/,
  c: /scanf|getchar|gets|fgets/,
  java: /Scanner|System\.in|BufferedReader/,
  go: /fmt\.Scan|bufio\.NewReader/,
  rust: /io::stdin/,
  csharp: /Console\.ReadLine|Console\.In\.ReadToEnd/,
};

const languages: PlaygroundLanguage[] = [
  {
    id: "javascript",
    label: "JavaScript",
    monacoLanguage: "javascript",
    extension: "js",
    starterCode: `// Read whitespace-separated integers and print their sum.
const fs = require("fs");

const values = fs.readFileSync(0, "utf8")
  .trim()
  .split(/\\s+/)
  .filter(Boolean)
  .map(Number);

const total = values.reduce((sum, value) => sum + value, 0);
console.log(total);`,
  },
  {
    id: "typescript",
    label: "TypeScript",
    monacoLanguage: "typescript",
    extension: "ts",
    starterCode: `// Read whitespace-separated integers and print their sum.
import * as fs from "fs";

const values: number[] = fs.readFileSync(0, "utf8")
  .trim()
  .split(/\\s+/)
  .filter(Boolean)
  .map(Number);

const total = values.reduce((sum, value) => sum + value, 0);
console.log(total);`,
  },
  {
    id: "python",
    label: "Python",
    monacoLanguage: "python",
    extension: "py",
    starterCode: `# Read whitespace-separated integers and print their sum.
values = list(map(int, input().split()))
print(sum(values))`,
  },
  {
    id: "cpp",
    label: "C++",
    monacoLanguage: "cpp",
    extension: "cpp",
    starterCode: `#include <iostream>
using namespace std;

int main() {
    long long value, total = 0;
    while (cin >> value) total += value;
    cout << total << "\\n";
    return 0;
}`,
  },
  {
    id: "c",
    label: "C",
    monacoLanguage: "c",
    extension: "c",
    starterCode: `#include <stdio.h>

int main(void) {
    long long value, total = 0;
    while (scanf("%lld", &value) == 1) total += value;
    printf("%lld\\n", total);
    return 0;
}`,
  },
  {
    id: "java",
    label: "Java",
    monacoLanguage: "java",
    extension: "java",
    starterCode: `import java.util.Scanner;

class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        long total = 0;
        while (scanner.hasNextLong()) total += scanner.nextLong();
        System.out.println(total);
    }
}`,
  },
  {
    id: "go",
    label: "Go",
    monacoLanguage: "go",
    extension: "go",
    starterCode: `package main

import "fmt"

func main() {
    total := 0
    var value int
    for {
        _, error := fmt.Scan(&value)
        if error != nil { break }
        total += value
    }
    fmt.Println(total)
}`,
  },
  {
    id: "rust",
    label: "Rust",
    monacoLanguage: "rust",
    extension: "rs",
    starterCode: `use std::io::{self, Read};

fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).unwrap();
    let total: i64 = input.split_whitespace()
        .map(|value| value.parse::<i64>().unwrap())
        .sum();
    println!("{}", total);
}`,
  },
  {
    id: "csharp",
    label: "C#",
    monacoLanguage: "csharp",
    extension: "cs",
    starterCode: `using System;
using System.Linq;

public class Program {
    public static void Main() {
        var input = Console.In.ReadToEnd();
        var total = input.Split((char[])null!, StringSplitOptions.RemoveEmptyEntries)
            .Select(long.Parse)
            .Sum();
        Console.WriteLine(total);
    }
}`,
  },
];

const storageKey = "algonotes.playground.v1";

export function PlaygroundWorkspace() {
  const [languageId, setLanguageId] = useState("javascript");
  const [code, setCode] = useState(languages[0].starterCode);
  const [terminalLines, setTerminalLines] = useState<TerminalLine[]>([
    { text: "Welcome to AlgoNotes Terminal.", kind: "system" },
    { text: "Press ▶ Run to execute your program.", kind: "system" },
  ]);
  const [runState, setRunState] = useState<RunState>("idle");
  const [currentInput, setCurrentInput] = useState("");
  const [executionTime, setExecutionTime] = useState<string | undefined>();
  const [memoryUsage, setMemoryUsage] = useState<string | undefined>();
  const [fontSize, setFontSize] = useState(14);
  const [minimap, setMinimap] = useState(false);
  const [editorTheme, setEditorTheme] = useState<"vs-dark" | "light">("vs-dark");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const workspaceRef = useRef<HTMLDivElement>(null);
  const terminalRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const language = useMemo(
    () => languages.find((item) => item.id === languageId) ?? languages[0],
    [languageId],
  );

  // Auto-scroll terminal to bottom
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [terminalLines, currentInput]);

  // Focus input when awaiting
  useEffect(() => {
    if (runState === "awaiting-input" && inputRef.current) {
      inputRef.current.focus();
    }
  }, [runState]);

  // Hydrate from localStorage
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(storageKey);
      if (!stored) return;
      const saved = JSON.parse(stored) as { languageId?: string; code?: string; fontSize?: number; minimap?: boolean };
      if (saved.languageId && languages.some((item) => item.id === saved.languageId)) setLanguageId(saved.languageId);
      if (typeof saved.code === "string") setCode(saved.code);
      if (typeof saved.fontSize === "number") setFontSize(saved.fontSize);
      if (typeof saved.minimap === "boolean") setMinimap(saved.minimap);
    } catch {
      window.localStorage.removeItem(storageKey);
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist to localStorage
  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(storageKey, JSON.stringify({ languageId, code, fontSize, minimap }));
  }, [code, fontSize, hydrated, languageId, minimap]);

  // Fullscreen listener
  useEffect(() => {
    const handleFullscreen = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", handleFullscreen);
    return () => document.removeEventListener("fullscreenchange", handleFullscreen);
  }, []);

  const addLines = useCallback((lines: TerminalLine[]) => {
    setTerminalLines((prev) => [...prev, ...lines]);
  }, []);

  async function executeCode(stdinToUse: string) {
    setRunState("running");
    addLines([{ text: "Compiling and executing…", kind: "system" }]);

    try {
      const remote = await api.code.execute({ language: language.id, sourceCode: code, stdin: stdinToUse });

      const newLines: TerminalLine[] = [];

      if (remote.compileOutput) {
        newLines.push({ text: remote.compileOutput, kind: "stderr" });
      }
      if (remote.stderr) {
        newLines.push({ text: remote.stderr, kind: "stderr" });
      }
      if (remote.stdout) {
        newLines.push({ text: remote.stdout, kind: "stdout" });
      }
      if (!remote.compileOutput && !remote.stderr && !remote.stdout) {
        newLines.push({ text: `Program exited: ${remote.status.description}`, kind: "system" });
      }

      const failed = remote.status.id !== 3 || Boolean(remote.compileOutput || remote.stderr);
      const timeStr = remote.time ? `${remote.time} s` : undefined;
      const memStr = remote.memory === null ? undefined : `${remote.memory} KB`;

      if (timeStr || memStr) {
        newLines.push({
          text: `\nProcess finished${timeStr ? ` in ${timeStr}` : ""}${memStr ? ` | Memory: ${memStr}` : ""}`,
          kind: "info",
        });
      }

      setExecutionTime(timeStr);
      setMemoryUsage(memStr);
      setRunState(failed ? "error" : "success");
      addLines(newLines);
    } catch (error) {
      const message = error instanceof ApiError
        ? error.message
        : "The execution service could not be reached. Start the backend and configure NEXT_PUBLIC_API_URL.";
      setRunState("error");
      addLines([{ text: message, kind: "stderr" }]);
    }
  }

  function switchLanguage(nextLanguageId: string) {
    const nextLanguage = languages.find((item) => item.id === nextLanguageId) ?? languages[0];
    setLanguageId(nextLanguage.id);
    setCode(nextLanguage.starterCode);
    setRunState("idle");
    addLines([{ text: `\nSwitched to ${nextLanguage.label}.`, kind: "system" }]);
  }

  function runCode() {
    if (!code.trim()) {
      addLines([{ text: "Error: Add some code before running.", kind: "stderr" }]);
      setRunState("error");
      return;
    }

    setExecutionTime(undefined);
    setMemoryUsage(undefined);
    setCurrentInput("");

    const pattern = needsInputPatterns[language.id];
    if (pattern && pattern.test(code)) {
      setRunState("awaiting-input");
      addLines([
        { text: "", kind: "system" },
        { text: `$ run solution.${language.extension}`, kind: "system" },
        { text: "Program requires stdin. Type your input and press Enter ↵", kind: "info" },
      ]);
      return;
    }

    addLines([
      { text: "", kind: "system" },
      { text: `$ run solution.${language.extension}`, kind: "system" },
    ]);
    executeCode("");
  }

  function handleInputSubmit() {
    const value = currentInput;
    addLines([{ text: value, kind: "input" }]);
    setCurrentInput("");
    setRunState("running");
    executeCode(value);
  }

  function handleInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      handleInputSubmit();
    }
  }

  function clearTerminal() {
    setTerminalLines([{ text: "Terminal cleared.", kind: "system" }]);
    setRunState("idle");
    setExecutionTime(undefined);
    setMemoryUsage(undefined);
  }

  function stopExecution() {
    setRunState("idle");
    addLines([{ text: "^C Process terminated by user.", kind: "stderr" }]);
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      addLines([{ text: "Could not access clipboard.", kind: "stderr" }]);
    }
  }

  function downloadCode() {
    const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `solution.${language.extension}`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function toggleFullscreen() {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }
    await workspaceRef.current?.requestFullscreen();
  }

  function focusTerminal() {
    if (runState === "awaiting-input" && inputRef.current) {
      inputRef.current.focus();
    }
  }

  const statusIndicator = runState === "running"
    ? { label: "Running", className: "bg-sky-950/50 text-sky-300" }
    : runState === "awaiting-input"
    ? { label: "Input", className: "bg-amber-950/50 text-amber-300" }
    : runState === "success"
    ? { label: "Exit 0", className: "bg-emerald-950/50 text-emerald-300" }
    : runState === "error"
    ? { label: "Error", className: "bg-rose-950/50 text-rose-300" }
    : null;

  return (
    <div ref={workspaceRef} className={cn("bg-slate-50 dark:bg-slate-950", isFullscreen && "h-full overflow-y-auto p-3 sm:p-5")}>
      <div className={cn("mx-auto max-w-[100rem] px-4 py-8 sm:px-6 lg:px-8", isFullscreen && "max-w-none px-0 py-0")}>
        {!isFullscreen ? (
          <header className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-sky-600 dark:text-sky-400">Code playground</p>
              <h1 className="mt-1 text-3xl font-bold tracking-[-0.035em] text-slate-950 sm:text-4xl dark:text-slate-50">Experiment without leaving your flow.</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">Write, format, test, and keep your snippets locally saved while the execution API is connected.</p>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400"><span className="size-2 rounded-full bg-emerald-500" /> Autosave on</div>
          </header>
        ) : null}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/30" aria-label="Code playground workspace">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-slate-50/80 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-950/70 sm:px-4">
            <div className="relative">
              <select
                aria-label="Programming language"
                value={language.id}
                onChange={(event) => switchLanguage(event.target.value)}
                className="h-9 appearance-none rounded-lg border border-slate-200 bg-white py-1 pl-3 pr-8 text-sm font-medium text-slate-700 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {languages.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-2.5 size-4 text-slate-400" />
            </div>
            <span className="hidden items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-500 sm:inline-flex dark:border-slate-700 dark:bg-slate-900"><FileCode2 className="size-3.5" /> solution.{language.extension}</span>
            <div className="ml-auto flex items-center gap-1">
              {runState === "running" ? (
                <Button onClick={stopExecution} size="sm" className="mr-2 h-7 px-3 bg-rose-600 hover:bg-rose-700 text-white rounded-md"><Square className="mr-1.5 size-3 fill-current" /> Stop</Button>
              ) : (
                <Button onClick={runCode} disabled={runState === "awaiting-input"} size="sm" className="mr-2 h-7 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md"><Play className="mr-1.5 size-3.5 fill-current" /> Run</Button>
              )}
              <Button variant="ghost" size="icon" onClick={copyCode} aria-label="Copy code" title="Copy code"><>{copied ? <Check className="size-4 text-emerald-500" /> : <Clipboard className="size-4" />}</></Button>
              <Button variant="ghost" size="icon" onClick={downloadCode} aria-label="Download code" title="Download code"><Download className="size-4" /></Button>
              <Button variant="ghost" size="icon" onClick={() => setCode(language.starterCode)} aria-label="Reset code" title="Reset code"><RotateCcw className="size-4" /></Button>
              <div className="relative">
                <Button variant="ghost" size="icon" onClick={() => setSettingsOpen((current) => !current)} aria-label="Editor settings" aria-expanded={settingsOpen} title="Editor settings"><Settings2 className="size-4" /></Button>
                {settingsOpen ? (
                  <div className="absolute right-0 top-11 z-20 w-64 rounded-xl border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                    <div className="flex items-center justify-between gap-3 text-sm"><label htmlFor="font-size" className="font-medium text-slate-700 dark:text-slate-200">Font size</label><select id="font-size" value={fontSize} onChange={(event) => setFontSize(Number(event.target.value))} className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-950">{[12, 13, 14, 15, 16, 18].map((size) => <option key={size} value={size}>{size}px</option>)}</select></div>
                    <label className="mt-3 flex cursor-pointer items-center justify-between gap-3 text-sm text-slate-700 dark:text-slate-200"><span>Minimap</span><input type="checkbox" checked={minimap} onChange={(event) => setMinimap(event.target.checked)} className="size-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500" /></label>
                    <label className="mt-3 flex cursor-pointer items-center justify-between gap-3 text-sm text-slate-700 dark:text-slate-200"><span>Light editor</span><input type="checkbox" checked={editorTheme === "light"} onChange={(event) => setEditorTheme(event.target.checked ? "light" : "vs-dark")} className="size-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500" /></label>
                  </div>
                ) : null}
              </div>
              <Button variant="ghost" size="icon" onClick={toggleFullscreen} aria-label={isFullscreen ? "Exit fullscreen" : "Open fullscreen"} title={isFullscreen ? "Exit fullscreen" : "Open fullscreen"}>{isFullscreen ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}</Button>
            </div>
          </div>

          {/* Editor + Terminal */}
          <div className="flex flex-col" style={{ height: isFullscreen ? "calc(100vh - 7rem)" : "42rem" }}>
            {/* Editor */}
            <div className="min-h-0 flex-[3] border-b border-slate-800">
              <Editor
                height="100%"
                language={language.monacoLanguage}
                theme={editorTheme}
                value={code}
                onChange={(value) => setCode(value ?? "")}
                options={{
                  automaticLayout: true,
                  fontSize,
                  fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
                  lineNumbers: "on",
                  minimap: { enabled: minimap },
                  padding: { top: 16, bottom: 16 },
                  scrollBeyondLastLine: false,
                  smoothScrolling: true,
                  tabSize: 2,
                  wordWrap: "on",
                }}
              />
            </div>

            {/* Terminal */}
            <div className="flex min-h-0 flex-[1.5] flex-col bg-[#1e1e1e]" onClick={focusTerminal}>
              {/* Terminal tab bar */}
              <div className="flex h-9 shrink-0 items-center justify-between border-b border-[#333] bg-[#252526] px-3">
                <div className="flex items-center gap-3">
                  <span className="border-b-2 border-[#007acc] pb-1.5 pt-2 text-xs font-medium text-[#cccccc]">TERMINAL</span>
                </div>
                <div className="flex items-center gap-1">
                  {statusIndicator ? (
                    <span className={cn("mr-2 rounded px-1.5 py-0.5 text-[10px] font-semibold", statusIndicator.className)}>
                      {statusIndicator.label}
                    </span>
                  ) : null}
                  {(executionTime || memoryUsage) && runState !== "running" && runState !== "awaiting-input" ? (
                    <span className="mr-2 text-[10px] text-[#888]">
                      <TimerReset className="mr-0.5 inline size-3" />{executionTime ?? "—"} · {memoryUsage ?? "—"}
                    </span>
                  ) : null}
                  <button onClick={clearTerminal} className="rounded p-1 text-[#888] transition hover:bg-[#333] hover:text-[#ccc]" title="Clear terminal">
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>

              {/* Terminal content */}
              <div ref={terminalRef} className="flex-1 overflow-y-auto px-4 py-2 font-mono text-[13px] leading-[1.6]">
                {terminalLines.map((line, index) => (
                  <div key={index} className={cn(
                    "whitespace-pre-wrap",
                    line.kind === "system" && "text-[#888]",
                    line.kind === "stdout" && "text-[#d4d4d4]",
                    line.kind === "stderr" && "text-[#f48771]",
                    line.kind === "input" && "text-[#569cd6]",
                    line.kind === "info" && "text-[#6a9955]",
                  )}>
                    {line.text}
                  </div>
                ))}

                {/* Inline input — just like typing in a real terminal */}
                {runState === "awaiting-input" && (
                  <div className="mt-1 flex items-center">
                    <span className="mr-1 text-[#6a9955]">{">"}</span>
                    <input
                      ref={inputRef}
                      type="text"
                      value={currentInput}
                      onChange={(e) => setCurrentInput(e.target.value)}
                      onKeyDown={handleInputKeyDown}
                      className="flex-1 border-none bg-transparent text-[13px] text-[#d4d4d4] outline-none caret-[#aeafad] placeholder:text-[#555]"
                      placeholder="type input here, press Enter ↵"
                      autoFocus
                      spellCheck={false}
                      autoComplete="off"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
