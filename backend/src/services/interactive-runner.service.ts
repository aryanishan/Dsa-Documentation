import { type ChildProcessWithoutNullStreams, spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import fsp from "node:fs/promises";
import type { ServerResponse } from "node:http";

import type { Language } from "@prisma/client";

import { ApiError } from "../utils/api-error";
import { killProcessTree, prepareRunnableTarget } from "./local-runner.service";

type InteractiveEventName = "stdout" | "stderr" | "exit";

type InteractiveHistoryEntry = {
  event: InteractiveEventName;
  data: unknown;
};

type InteractiveSession = {
  id: string;
  child: ChildProcessWithoutNullStreams;
  cleanupDir: string | null;
  startedAt: bigint;
  totalBytes: number;
  truncated: boolean;
  closed: boolean;
  stoppedByUser: boolean;
  timedOut: boolean;
  stdinEnded: boolean;
  history: InteractiveHistoryEntry[];
  listeners: Set<ServerResponse>;
  idleTimer: NodeJS.Timeout;
  maxTimer: NodeJS.Timeout;
  heartbeatTimer: NodeJS.Timeout;
  retainTimer?: NodeJS.Timeout;
};

export type InteractiveStartResult =
  | {
      mode: "interactive";
      sessionId: string;
    }
  | {
      mode: "compile_error";
      sessionId: null;
      compileOutput: string | null;
      stderr: string | null;
      status: { id: number; description: string };
    };

const MAX_CONCURRENT_SESSIONS = 16;
const MAX_OUTPUT_BYTES = 256 * 1024;
const IDLE_TIMEOUT_MS = 90_000;
const MAX_LIFETIME_MS = 180_000;
const RETAIN_AFTER_EXIT_MS = 20_000;
const HEARTBEAT_INTERVAL_MS = 15_000;
const IS_WINDOWS = process.platform === "win32";

function formatSseFrame(event: InteractiveEventName, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

export class InteractiveRunnerService {
  private readonly sessions = new Map<string, InteractiveSession>();

  async start(input: { language: Language; sourceCode: string }): Promise<InteractiveStartResult> {
    const activeCount = Array.from(this.sessions.values()).filter((s) => !s.closed).length;
    if (activeCount >= MAX_CONCURRENT_SESSIONS) {
      throw new ApiError(429, "Too many interactive terminal sessions are currently running.", "INTERACTIVE_BUSY");
    }

    const target = await prepareRunnableTarget(input.language, input.sourceCode, "algonotes-pty-");
    if ("status" in target) {
      return {
        mode: "compile_error",
        sessionId: null,
        compileOutput: target.compileOutput,
        stderr: target.stderr,
        status: target.status,
      };
    }

    const id = randomUUID();
    const child = spawn(target.runCmd, target.runArgs, {
      cwd: target.cwd,
      stdio: ["pipe", "pipe", "pipe"],
      windowsHide: true,
      detached: !IS_WINDOWS,
      env: target.env ?? process.env,
    });

    // Avoid unhandled 'error' if client writes while child closes stdin concurrently.
    child.stdin.on("error", () => undefined);

    const idleTimer = setTimeout(() => {
      this.terminate(session, true, false);
    }, IDLE_TIMEOUT_MS);

    const maxTimer = setTimeout(() => {
      this.terminate(session, true, false);
    }, MAX_LIFETIME_MS);

    const heartbeatTimer = setInterval(() => {
      for (const listener of session.listeners) {
        if (!listener.writableEnded) {
          listener.write(": keepalive\n\n");
        }
      }
    }, HEARTBEAT_INTERVAL_MS);

    const session: InteractiveSession = {
      id,
      child,
      cleanupDir: target.cleanupDir,
      startedAt: process.hrtime.bigint(),
      totalBytes: 0,
      truncated: false,
      closed: false,
      stoppedByUser: false,
      timedOut: false,
      stdinEnded: false,
      history: [],
      listeners: new Set(),
      idleTimer,
      maxTimer,
      heartbeatTimer,
    };

    this.sessions.set(id, session);

    child.stdout.on("data", (chunk: Buffer) => {
      this.pushOutput(session, "stdout", chunk);
    });

    child.stderr.on("data", (chunk: Buffer) => {
      this.pushOutput(session, "stderr", chunk);
    });

    child.on("error", (error) => {
      this.emitEvent(session, "stderr", { text: error.message || "Failed to launch process." });
      this.finalize(session, 1);
    });

    child.on("close", (code) => {
      this.finalize(session, code);
    });

    return {
      mode: "interactive",
      sessionId: id,
    };
  }

  attachStream(sessionId: string, response: ServerResponse): boolean {
    const session = this.sessions.get(sessionId);
    if (!session) return false;

    response.statusCode = 200;
    response.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    response.setHeader("Cache-Control", "no-cache, no-transform");
    response.setHeader("Connection", "keep-alive");
    response.setHeader("X-Accel-Buffering", "no");
    response.flushHeaders?.();

    for (const entry of session.history) {
      response.write(formatSseFrame(entry.event, entry.data));
    }

    if (session.closed) {
      response.end();
      return true;
    }

    session.listeners.add(response);
    response.on("close", () => {
      session.listeners.delete(response);
    });

    return true;
  }

  sendInput(sessionId: string, data: string, eof = false): void {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw ApiError.notFound("Interactive terminal session");
    }
    if (session.closed) {
      throw ApiError.badRequest("The interactive process has already finished.");
    }

    clearTimeout(session.idleTimer);
    session.idleTimer = setTimeout(() => {
      this.terminate(session, true, false);
    }, IDLE_TIMEOUT_MS);

    if (data.length > 0 && !session.stdinEnded && session.child.stdin.writable) {
      session.child.stdin.write(data);
    }
    if (eof && !session.stdinEnded) {
      session.stdinEnded = true;
      session.child.stdin.end();
    }
  }

  stop(sessionId: string): boolean {
    const session = this.sessions.get(sessionId);
    if (!session) return false;
    this.terminate(session, false, true);
    return true;
  }

  disposeAll(): void {
    for (const session of this.sessions.values()) {
      clearTimeout(session.idleTimer);
      clearTimeout(session.maxTimer);
      clearInterval(session.heartbeatTimer);
      if (session.retainTimer) clearTimeout(session.retainTimer);
      if (!session.closed) {
        killProcessTree(session.child.pid);
      }
      if (session.cleanupDir) {
        void fsp.rm(session.cleanupDir, { recursive: true, force: true }).catch(() => undefined);
      }
    }
    this.sessions.clear();
  }

  private pushOutput(session: InteractiveSession, stream: "stdout" | "stderr", chunk: Buffer): void {
    if (session.closed || session.truncated) return;

    const remaining = MAX_OUTPUT_BYTES - session.totalBytes;
    if (remaining <= 0) {
      session.truncated = true;
      this.emitEvent(session, "stderr", { text: "\n...[output truncated: 256 KB interactive buffer limit exceeded]\n" });
      this.terminate(session, false, true);
      return;
    }

    const slice = chunk.length > remaining ? chunk.subarray(0, remaining) : chunk;
    session.totalBytes += slice.length;
    const text = slice.toString("utf8").replace(/\r\n/g, "\n");
    if (text.length > 0) {
      this.emitEvent(session, stream, { text });
    }

    if (chunk.length > remaining) {
      session.truncated = true;
      this.emitEvent(session, "stderr", { text: "\n...[output truncated: 256 KB interactive buffer limit exceeded]\n" });
      this.terminate(session, false, true);
    }
  }

  private emitEvent(session: InteractiveSession, event: InteractiveEventName, data: unknown): void {
    session.history.push({ event, data });
    const frame = formatSseFrame(event, data);
    for (const listener of session.listeners) {
      if (!listener.writableEnded) {
        listener.write(frame);
      }
    }
  }

  private terminate(session: InteractiveSession, timedOut: boolean, stoppedByUser: boolean): void {
    if (session.closed) return;
    if (timedOut) session.timedOut = true;
    if (stoppedByUser) session.stoppedByUser = true;
    try {
      session.child.stdin.destroy();
    } catch {
      // Ignore if stdin already closed.
    }
    try {
      session.child.kill("SIGKILL");
    } catch {
      // Ignore if process already exited.
    }
    killProcessTree(session.child.pid);
  }

  private finalize(session: InteractiveSession, exitCode: number | null): void {
    if (session.closed) return;
    session.closed = true;

    clearTimeout(session.idleTimer);
    clearTimeout(session.maxTimer);
    clearInterval(session.heartbeatTimer);

    const elapsedSec = (Number(process.hrtime.bigint() - session.startedAt) / 1_000_000_000).toFixed(3);
    const status = session.timedOut
      ? { id: 5, description: "Time Limit Exceeded" }
      : session.stoppedByUser
      ? { id: 13, description: "Terminated" }
      : exitCode !== 0
      ? { id: 11, description: "Runtime Error (NZEC)" }
      : { id: 3, description: "Accepted" };

    this.emitEvent(session, "exit", {
      exitCode,
      timedOut: session.timedOut,
      stoppedByUser: session.stoppedByUser,
      time: elapsedSec,
      status,
    });

    for (const listener of session.listeners) {
      if (!listener.writableEnded) {
        listener.end();
      }
    }
    session.listeners.clear();

    if (session.cleanupDir) {
      void fsp.rm(session.cleanupDir, { recursive: true, force: true }).catch(() => undefined);
    }

    session.retainTimer = setTimeout(() => {
      this.sessions.delete(session.id);
    }, RETAIN_AFTER_EXIT_MS);
    session.retainTimer.unref();
  }
}

export const interactiveRunnerService = new InteractiveRunnerService();
