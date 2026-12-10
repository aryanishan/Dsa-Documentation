import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import type { Language } from "@prisma/client";

import { ApiError } from "../utils/api-error";
import { ExecutionQueue } from "./execution-queue.service";
import type { JudgeResult } from "./judge0.service";

type RunInput = {
  language: Language;
  sourceCode: string;
  stdin: string;
  timeLimitMs?: number;
  memoryLimitKb?: number;
};

export type BatchTestCaseInput = {
  input: string;
  expectedOutput: string;
  isHidden?: boolean;
};

export type BatchFailureInfo = {
  index: number;
  isHidden: boolean;
  input?: string;
  expectedOutput?: string;
  actualOutput?: string;
  statusDescription: string;
  time: string | null;
};

export type BatchJudgeResult = {
  status: { id: number; description: string };
  passed: number;
  total: number;
  runtimeMs: number;
  stdout: string | null;
  stderr: string | null;
  compileOutput: string | null;
  firstFailure: BatchFailureInfo | null;
};

type SpawnResult = {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  timedOut: boolean;
  elapsedMs: number;
};

const MAX_OUTPUT_BYTES = 256 * 1024;
const COMPILE_TIMEOUT_MS = 15000;
const DEFAULT_RUN_TIMEOUT_MS = 2000;
const MAX_CACHE_ENTRIES = 60;
const IS_WINDOWS = process.platform === "win32";
const EXE_EXT = IS_WINDOWS ? ".exe" : "";

const CACHE_ROOT = path.join(os.tmpdir(), "algonotes-runner-cache");
const BIN_CACHE_DIR = path.join(CACHE_ROOT, "bins");
const PCH_HEADER_PATH = path.join(CACHE_ROOT, "pch.hpp");
const PCH_GCH_PATH = path.join(CACHE_ROOT, "pch.hpp.gch");

const CPP_PCH_SOURCE = [
  "#include <algorithm>",
  "#include <array>",
  "#include <cctype>",
  "#include <climits>",
  "#include <cmath>",
  "#include <cstring>",
  "#include <deque>",
  "#include <functional>",
  "#include <iomanip>",
  "#include <iostream>",
  "#include <limits>",
  "#include <map>",
  "#include <memory>",
  "#include <numeric>",
  "#include <queue>",
  "#include <set>",
  "#include <sstream>",
  "#include <stack>",
  "#include <string>",
  "#include <unordered_map>",
  "#include <unordered_set>",
  "#include <utility>",
  "#include <vector>",
  "",
].join("\n");

const queue = new ExecutionQueue(6, 100);
const resolvedBinCache = new Map<string, string | null>();
const compileInFlight = new Map<string, Promise<{ artifactDir: string; runCmd: string; runArgs: string[] } | JudgeResult>>();
let pchPromise: Promise<boolean> | null = null;

function findExecutable(name: string): string | null {
  if (resolvedBinCache.has(name)) {
    return resolvedBinCache.get(name) ?? null;
  }

  const pathEnv = process.env.PATH || "";
  const dirs = pathEnv.split(path.delimiter).filter(Boolean);
  const exts = IS_WINDOWS
    ? (process.env.PATHEXT || ".EXE;.CMD;.BAT").split(";").filter(Boolean)
    : [""];

  for (const dir of dirs) {
    for (const ext of exts) {
      const candidate = path.join(dir, name.endsWith(ext) ? name : `${name}${ext}`);
      try {
        if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
          resolvedBinCache.set(name, candidate);
          return candidate;
        }
      } catch {
        // Ignore unreadable PATH entries.
      }
    }
  }

  resolvedBinCache.set(name, null);
  return null;
}

function firstAvailable(candidates: string[]): string | null {
  for (const cmd of candidates) {
    const resolved = findExecutable(cmd);
    if (resolved) return resolved;
  }
  return null;
}

function killProcessTree(pid: number | undefined) {
  if (!pid) return;
  if (IS_WINDOWS) {
    try {
      const killer = spawn("taskkill", ["/pid", String(pid), "/T", "/F"], {
        stdio: "ignore",
        windowsHide: true,
      });
      killer.unref();
    } catch {
      // Ignore if process already exited.
    }
    return;
  }
  try {
    process.kill(-pid, "SIGKILL");
  } catch {
    try {
      process.kill(pid, "SIGKILL");
    } catch {
      // Ignore if already exited.
    }
  }
}

function spawnWithTimeout(
  command: string,
  args: string[],
  options: { cwd: string; stdin?: string; timeoutMs: number },
): Promise<SpawnResult> {
  return new Promise((resolve, reject) => {
    const started = process.hrtime.bigint();
    const child = spawn(command, args, {
      cwd: options.cwd,
      stdio: ["pipe", "pipe", "pipe"],
      windowsHide: true,
      detached: !IS_WINDOWS,
    });

    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];
    let stdoutBytes = 0;
    let stderrBytes = 0;
    let stdoutTruncated = false;
    let stderrTruncated = false;
    let timedOut = false;
    let settled = false;

    const timer = setTimeout(() => {
      timedOut = true;
      try {
        child.kill("SIGKILL");
      } catch {
        // Ignore if already exited.
      }
      killProcessTree(child.pid);
    }, options.timeoutMs);

    child.stdout.on("data", (chunk: Buffer) => {
      if (stdoutBytes >= MAX_OUTPUT_BYTES) {
        stdoutTruncated = true;
        return;
      }
      const remaining = MAX_OUTPUT_BYTES - stdoutBytes;
      const slice = chunk.length > remaining ? chunk.subarray(0, remaining) : chunk;
      if (chunk.length > remaining) stdoutTruncated = true;
      stdoutChunks.push(slice);
      stdoutBytes += slice.length;
    });

    child.stderr.on("data", (chunk: Buffer) => {
      if (stderrBytes >= MAX_OUTPUT_BYTES) {
        stderrTruncated = true;
        return;
      }
      const remaining = MAX_OUTPUT_BYTES - stderrBytes;
      const slice = chunk.length > remaining ? chunk.subarray(0, remaining) : chunk;
      if (chunk.length > remaining) stderrTruncated = true;
      stderrChunks.push(slice);
      stderrBytes += slice.length;
    });

    child.on("error", (error) => {
      clearTimeout(timer);
      if (settled) return;
      settled = true;
      reject(error);
    });

    child.on("close", (code) => {
      clearTimeout(timer);
      if (settled) return;
      settled = true;
      const elapsedMs = Number(process.hrtime.bigint() - started) / 1_000_000;
      let stdout = Buffer.concat(stdoutChunks).toString("utf8");
      let stderr = Buffer.concat(stderrChunks).toString("utf8");
      if (stdoutTruncated) stdout += "\n...[output truncated]";
      if (stderrTruncated) stderr += "\n...[error output truncated]";
      resolve({
        stdout,
        stderr,
        exitCode: code,
        timedOut,
        elapsedMs,
      });
    });

    if (options.stdin !== undefined && options.stdin.length > 0) {
      child.stdin.write(options.stdin);
    }
    child.stdin.end();
  });
}

async function ensureCppPch(gppPath: string): Promise<boolean> {
  if (fs.existsSync(PCH_GCH_PATH)) return true;
  if (pchPromise) return pchPromise;

  pchPromise = (async () => {
    try {
      await fsp.mkdir(CACHE_ROOT, { recursive: true });
      await fsp.writeFile(PCH_HEADER_PATH, CPP_PCH_SOURCE, "utf8");
      const res = await spawnWithTimeout(
        gppPath,
        ["-x", "c++-header", "-O0", PCH_HEADER_PATH, "-o", PCH_GCH_PATH],
        { cwd: CACHE_ROOT, timeoutMs: 25000 },
      );
      return res.exitCode === 0 && fs.existsSync(PCH_GCH_PATH);
    } catch {
      return false;
    } finally {
      pchPromise = null;
    }
  })();

  return pchPromise;
}

async function pruneBinaryCache() {
  try {
    const entries = await fsp.readdir(BIN_CACHE_DIR, { withFileTypes: true });
    const dirs = entries.filter((entry) => entry.isDirectory());
    if (dirs.length <= MAX_CACHE_ENTRIES) return;

    const withStats = await Promise.all(
      dirs.map(async (entry) => {
        const fullPath = path.join(BIN_CACHE_DIR, entry.name);
        const stat = await fsp.stat(fullPath);
        return { fullPath, mtimeMs: stat.mtimeMs };
      }),
    );

    withStats.sort((a, b) => a.mtimeMs - b.mtimeMs);
    const toRemove = withStats.slice(0, withStats.length - MAX_CACHE_ENTRIES);
    await Promise.all(toRemove.map((item) => fsp.rm(item.fullPath, { recursive: true, force: true })));
  } catch {
    // Non-fatal cache maintenance failure.
  }
}

function detectJavaClassName(sourceCode: string): string {
  const publicMatch = /\bpublic\s+(?:final\s+)?class\s+([A-Za-z_]\w*)/.exec(sourceCode);
  if (publicMatch?.[1]) return publicMatch[1];
  if (/\bclass\s+Main\b/.test(sourceCode)) return "Main";
  const classMatch = /\bclass\s+([A-Za-z_]\w*)/.exec(sourceCode);
  return classMatch?.[1] ?? "Main";
}

function isCompiledLanguage(language: Language): boolean {
  return language === "CPP" || language === "C" || language === "JAVA" || language === "GO" || language === "RUST";
}

function resolveRuntime(language: Language): boolean {
  switch (language) {
    case "JAVASCRIPT":
    case "TYPESCRIPT":
      return Boolean(firstAvailable(["node"]));
    case "PYTHON":
      return Boolean(firstAvailable(["python", "python3"]));
    case "CPP":
      return Boolean(firstAvailable(["g++", "clang++"]));
    case "C":
      return Boolean(firstAvailable(["gcc", "clang"]));
    case "JAVA":
      return Boolean(firstAvailable(["javac"]) && firstAvailable(["java"]));
    case "GO":
      return Boolean(firstAvailable(["go"]));
    case "RUST":
      return Boolean(firstAvailable(["rustc"]));
    case "CSHARP":
      return false;
  }
}

function makeCompileErrorResult(output: string): JudgeResult {
  return {
    token: "local",
    status: { id: 6, description: "Compilation Error" },
    stdout: null,
    stderr: null,
    compileOutput: output || "Compilation failed.",
    time: null,
    memory: null,
    exitCode: 1,
  };
}

function toExecutionResult(res: SpawnResult): JudgeResult {
  if (res.timedOut) {
    return {
      token: "local",
      status: { id: 5, description: "Time Limit Exceeded" },
      stdout: res.stdout || null,
      stderr: res.stderr || "Time limit exceeded.",
      compileOutput: null,
      time: (res.elapsedMs / 1000).toFixed(3),
      memory: null,
      exitCode: res.exitCode,
    };
  }

  if (res.exitCode !== 0) {
    return {
      token: "local",
      status: { id: 11, description: "Runtime Error (NZEC)" },
      stdout: res.stdout || null,
      stderr: res.stderr || `Process exited with code ${res.exitCode ?? -1}.`,
      compileOutput: null,
      time: (res.elapsedMs / 1000).toFixed(3),
      memory: null,
      exitCode: res.exitCode,
    };
  }

  return {
    token: "local",
    status: { id: 3, description: "Accepted" },
    stdout: res.stdout || null,
    stderr: res.stderr || null,
    compileOutput: null,
    time: (res.elapsedMs / 1000).toFixed(3),
    memory: null,
    exitCode: 0,
  };
}

async function compileAndCache(language: Language, sourceCode: string): Promise<{ artifactDir: string; runCmd: string; runArgs: string[] } | JudgeResult> {
  const hash = createHash("sha256").update(`${language}\0${sourceCode}`).digest("hex");
  const artifactDir = path.join(BIN_CACHE_DIR, hash);
  const readyMarker = path.join(artifactDir, ".ready.json");

  if (fs.existsSync(readyMarker)) {
    try {
      const meta = JSON.parse(await fsp.readFile(readyMarker, "utf8")) as { runCmd: string; runArgs: string[] };
      if (meta.runCmd && Array.isArray(meta.runArgs)) {
        await fsp.utimes(artifactDir, new Date(), new Date()).catch(() => undefined);
        return { artifactDir, runCmd: meta.runCmd, runArgs: meta.runArgs };
      }
    } catch {
      // Rebuild if marker is corrupt.
    }
  }

  const inFlight = compileInFlight.get(hash);
  if (inFlight) return inFlight;

  const task = (async (): Promise<{ artifactDir: string; runCmd: string; runArgs: string[] } | JudgeResult> => {
    await fsp.mkdir(BIN_CACHE_DIR, { recursive: true });
    const stageDir = await fsp.mkdtemp(path.join(BIN_CACHE_DIR, `${hash}-tmp-`));

    try {
      let runCmd = "";
      let runArgs: string[] = [];

      if (language === "CPP") {
        const gpp = firstAvailable(["g++", "clang++"]);
        if (!gpp) throw ApiError.badRequest("No local C++ compiler is installed.");
        const srcPath = path.join(stageDir, "main.cpp");
        const outPath = path.join(artifactDir, `main${EXE_EXT}`);
        const stageOutPath = path.join(stageDir, `main${EXE_EXT}`);
        await fsp.writeFile(srcPath, sourceCode, "utf8");

        const isGpp = path.basename(gpp).toLowerCase().includes("g++");
        const hasPch = isGpp ? await ensureCppPch(gpp) : false;

        let compileRes = await spawnWithTimeout(
          gpp,
          hasPch
            ? ["-O0", "-pipe", "-include", PCH_HEADER_PATH, srcPath, "-o", stageOutPath]
            : ["-O0", "-pipe", srcPath, "-o", stageOutPath],
          { cwd: stageDir, timeoutMs: COMPILE_TIMEOUT_MS },
        );

        if (compileRes.exitCode !== 0 && hasPch) {
          // Retry once without PCH in case user macros conflicted with precompiled headers.
          compileRes = await spawnWithTimeout(
            gpp,
            ["-O0", "-pipe", srcPath, "-o", stageOutPath],
            { cwd: stageDir, timeoutMs: COMPILE_TIMEOUT_MS },
          );
        }

        if (compileRes.timedOut) {
          return makeCompileErrorResult("Compilation timed out.");
        }
        if (compileRes.exitCode !== 0) {
          return makeCompileErrorResult(compileRes.stderr || compileRes.stdout);
        }

        runCmd = outPath;
        runArgs = [];
      } else if (language === "C") {
        const gcc = firstAvailable(["gcc", "clang"]);
        if (!gcc) throw ApiError.badRequest("No local C compiler is installed.");
        const srcPath = path.join(stageDir, "main.c");
        const outPath = path.join(artifactDir, `main${EXE_EXT}`);
        const stageOutPath = path.join(stageDir, `main${EXE_EXT}`);
        await fsp.writeFile(srcPath, sourceCode, "utf8");

        const compileRes = await spawnWithTimeout(
          gcc,
          ["-O0", "-pipe", srcPath, "-o", stageOutPath],
          { cwd: stageDir, timeoutMs: COMPILE_TIMEOUT_MS },
        );
        if (compileRes.timedOut) return makeCompileErrorResult("Compilation timed out.");
        if (compileRes.exitCode !== 0) return makeCompileErrorResult(compileRes.stderr || compileRes.stdout);

        runCmd = outPath;
        runArgs = [];
      } else if (language === "JAVA") {
        const javac = firstAvailable(["javac"]);
        const java = firstAvailable(["java"]);
        if (!javac || !java) throw ApiError.badRequest("Java JDK is not installed locally.");
        const className = detectJavaClassName(sourceCode);
        const srcPath = path.join(stageDir, `${className}.java`);
        await fsp.writeFile(srcPath, sourceCode, "utf8");

        const compileRes = await spawnWithTimeout(javac, [srcPath], {
          cwd: stageDir,
          timeoutMs: COMPILE_TIMEOUT_MS,
        });
        if (compileRes.timedOut) return makeCompileErrorResult("Compilation timed out.");
        if (compileRes.exitCode !== 0) return makeCompileErrorResult(compileRes.stderr || compileRes.stdout);

        runCmd = java;
        runArgs = ["-cp", artifactDir, className];
      } else if (language === "GO") {
        const goBin = firstAvailable(["go"]);
        if (!goBin) throw ApiError.badRequest("Go compiler is not installed locally.");
        const srcPath = path.join(stageDir, "main.go");
        const outPath = path.join(artifactDir, `main${EXE_EXT}`);
        const stageOutPath = path.join(stageDir, `main${EXE_EXT}`);
        await fsp.writeFile(srcPath, sourceCode, "utf8");

        const compileRes = await spawnWithTimeout(goBin, ["build", "-o", stageOutPath, srcPath], {
          cwd: stageDir,
          timeoutMs: COMPILE_TIMEOUT_MS,
        });
        if (compileRes.timedOut) return makeCompileErrorResult("Compilation timed out.");
        if (compileRes.exitCode !== 0) return makeCompileErrorResult(compileRes.stderr || compileRes.stdout);

        runCmd = outPath;
        runArgs = [];
      } else if (language === "RUST") {
        const rustc = firstAvailable(["rustc"]);
        if (!rustc) throw ApiError.badRequest("Rust compiler is not installed locally.");
        const srcPath = path.join(stageDir, "main.rs");
        const outPath = path.join(artifactDir, `main${EXE_EXT}`);
        const stageOutPath = path.join(stageDir, `main${EXE_EXT}`);
        await fsp.writeFile(srcPath, sourceCode, "utf8");

        const compileRes = await spawnWithTimeout(rustc, ["-O", srcPath, "-o", stageOutPath], {
          cwd: stageDir,
          timeoutMs: COMPILE_TIMEOUT_MS,
        });
        if (compileRes.timedOut) return makeCompileErrorResult("Compilation timed out.");
        if (compileRes.exitCode !== 0) return makeCompileErrorResult(compileRes.stderr || compileRes.stdout);

        runCmd = outPath;
        runArgs = [];
      }

      await fsp.writeFile(path.join(stageDir, ".ready.json"), JSON.stringify({ runCmd, runArgs }), "utf8");
      await fsp.rm(artifactDir, { recursive: true, force: true }).catch(() => undefined);
      await fsp.rename(stageDir, artifactDir);
      void pruneBinaryCache();
      return { artifactDir, runCmd, runArgs };
    } finally {
      await fsp.rm(stageDir, { recursive: true, force: true }).catch(() => undefined);
      compileInFlight.delete(hash);
    }
  })();

  compileInFlight.set(hash, task);
  return task;
}

export class LocalRunnerService {
  supports(language: Language): boolean {
    return resolveRuntime(language);
  }

  async warmup(): Promise<void> {
    const gpp = firstAvailable(["g++"]);
    if (gpp) {
      await ensureCppPch(gpp);
    }
  }

  async run(input: RunInput): Promise<JudgeResult> {
    return queue.enqueue(() => this.execute(input));
  }

  async runBatch(input: {
    language: Language;
    sourceCode: string;
    testCases: BatchTestCaseInput[];
    timeLimitMs?: number;
  }): Promise<BatchJudgeResult> {
    return queue.enqueue(() => this.executeBatch(input));
  }

  private async executeBatch(input: {
    language: Language;
    sourceCode: string;
    testCases: BatchTestCaseInput[];
    timeLimitMs?: number;
  }): Promise<BatchJudgeResult> {
    const started = Date.now();
    const timeoutMs = Math.min(Math.max(input.timeLimitMs ?? DEFAULT_RUN_TIMEOUT_MS, 200), 10000);
    const total = input.testCases.length;
    const normalize = (value: string | null | undefined) => (value ?? "").replace(/\r\n/g, "\n").trim();

    let runCmd = "";
    let runArgs: string[] = [];
    let cwd = "";
    let cleanupDir: string | null = null;

    try {
      if (isCompiledLanguage(input.language)) {
        const compiled = await compileAndCache(input.language, input.sourceCode);
        if ("status" in compiled) {
          return {
            status: compiled.status,
            passed: 0,
            total,
            runtimeMs: Date.now() - started,
            stdout: null,
            stderr: compiled.stderr,
            compileOutput: compiled.compileOutput,
            firstFailure: {
              index: 1,
              isHidden: Boolean(input.testCases[0]?.isHidden),
              statusDescription: compiled.status.description,
              time: null,
            },
          };
        }
        runCmd = compiled.runCmd;
        runArgs = compiled.runArgs;
        cwd = compiled.artifactDir;
      } else {
        const workDir = await fsp.mkdtemp(path.join(os.tmpdir(), "algonotes-batch-"));
        cleanupDir = workDir;
        cwd = workDir;

        if (input.language === "JAVASCRIPT") {
          const node = firstAvailable(["node"]);
          if (!node) throw ApiError.badRequest("Node.js runtime is not installed locally.");
          const file = path.join(workDir, "main.js");
          await fsp.writeFile(file, input.sourceCode, "utf8");
          runCmd = node;
          runArgs = [file];
        } else if (input.language === "TYPESCRIPT") {
          const node = firstAvailable(["node"]);
          if (!node) throw ApiError.badRequest("Node.js runtime is not installed locally.");
          const file = path.join(workDir, "main.ts");
          await fsp.writeFile(file, input.sourceCode, "utf8");
          runCmd = node;
          runArgs = [file];
        } else if (input.language === "PYTHON") {
          const python = firstAvailable(["python", "python3"]);
          if (!python) throw ApiError.badRequest("Python runtime is not installed locally.");
          const file = path.join(workDir, "main.py");
          await fsp.writeFile(file, input.sourceCode, "utf8");
          runCmd = python;
          runArgs = [file];
        } else {
          throw ApiError.badRequest(`Local execution is not configured for ${input.language}.`);
        }
      }

      const CHUNK_SIZE = 8;
      let passed = 0;

      for (let base = 0; base < total; base += CHUNK_SIZE) {
        const slice = input.testCases.slice(base, base + CHUNK_SIZE);
        const chunkResults = await Promise.all(
          slice.map(async (tc, offset) => {
            const res = await spawnWithTimeout(runCmd, runArgs, {
              cwd,
              stdin: tc.input,
              timeoutMs,
            });
            const mapped = toExecutionResult(res);
            const actual = normalize(mapped.stdout);
            const expected = normalize(tc.expectedOutput);
            const ok = mapped.status.id === 3 && actual === expected;
            return {
              index: base + offset + 1,
              tc,
              mapped,
              actual,
              expected,
              ok,
            };
          }),
        );

        const firstFail = chunkResults.find((r) => !r.ok);
        if (firstFail) {
          passed += chunkResults.filter((r) => r.index < firstFail.index && r.ok).length;
          const failStatus =
            firstFail.mapped.status.id === 3
              ? { id: 4, description: "Wrong Answer" }
              : firstFail.mapped.status;
          const hidden = Boolean(firstFail.tc.isHidden);
          return {
            status: failStatus,
            passed,
            total,
            runtimeMs: Date.now() - started,
            stdout: hidden ? null : firstFail.mapped.stdout,
            stderr: firstFail.mapped.stderr,
            compileOutput: firstFail.mapped.compileOutput,
            firstFailure: {
              index: firstFail.index,
              isHidden: hidden,
              ...(hidden
                ? {}
                : {
                    input: firstFail.tc.input,
                    expectedOutput: firstFail.expected,
                    actualOutput: firstFail.actual,
                  }),
              statusDescription: failStatus.description,
              time: firstFail.mapped.time,
            },
          };
        }

        passed += chunkResults.length;
      }

      return {
        status: { id: 3, description: "Accepted" },
        passed,
        total,
        runtimeMs: Date.now() - started,
        stdout: null,
        stderr: null,
        compileOutput: null,
        firstFailure: null,
      };
    } finally {
      if (cleanupDir) {
        await fsp.rm(cleanupDir, { recursive: true, force: true }).catch(() => undefined);
      }
    }
  }

  private async execute(input: RunInput): Promise<JudgeResult> {
    const timeoutMs = Math.min(Math.max(input.timeLimitMs ?? DEFAULT_RUN_TIMEOUT_MS, 200), 10000);

    if (isCompiledLanguage(input.language)) {
      const compiled = await compileAndCache(input.language, input.sourceCode);
      if ("status" in compiled) {
        return compiled;
      }

      const res = await spawnWithTimeout(compiled.runCmd, compiled.runArgs, {
        cwd: compiled.artifactDir,
        stdin: input.stdin,
        timeoutMs,
      });
      return toExecutionResult(res);
    }

    const workDir = await fsp.mkdtemp(path.join(os.tmpdir(), "algonotes-run-"));
    try {
      if (input.language === "JAVASCRIPT") {
        const node = firstAvailable(["node"]);
        if (!node) throw ApiError.badRequest("Node.js runtime is not installed locally.");
        const file = path.join(workDir, "main.js");
        await fsp.writeFile(file, input.sourceCode, "utf8");
        const res = await spawnWithTimeout(node, [file], { cwd: workDir, stdin: input.stdin, timeoutMs });
        return toExecutionResult(res);
      }

      if (input.language === "TYPESCRIPT") {
        const node = firstAvailable(["node"]);
        if (!node) throw ApiError.badRequest("Node.js runtime is not installed locally.");
        const file = path.join(workDir, "main.ts");
        await fsp.writeFile(file, input.sourceCode, "utf8");
        const res = await spawnWithTimeout(node, [file], { cwd: workDir, stdin: input.stdin, timeoutMs });
        return toExecutionResult(res);
      }

      if (input.language === "PYTHON") {
        const python = firstAvailable(["python", "python3"]);
        if (!python) throw ApiError.badRequest("Python runtime is not installed locally.");
        const file = path.join(workDir, "main.py");
        await fsp.writeFile(file, input.sourceCode, "utf8");
        const res = await spawnWithTimeout(python, [file], { cwd: workDir, stdin: input.stdin, timeoutMs });
        return toExecutionResult(res);
      }

      throw ApiError.badRequest(`Local execution is not configured for ${input.language}.`);
    } finally {
      await fsp.rm(workDir, { recursive: true, force: true }).catch(() => undefined);
    }
  }
}

export const localRunnerService = new LocalRunnerService();
