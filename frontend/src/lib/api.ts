/**
 * Small typed transport layer for the separately deployed REST API.
 * Browser-facing pages only call this module; credentials and Judge0 settings
 * remain confined to the backend service.
 */

import {
  clearAccountSession,
  getAccountSession,
  normaliseAccountUser,
  saveAccountSession,
} from "@/lib/user-session";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export type ApiRequestOptions = Omit<RequestInit, "body" | "headers"> & {
  body?: unknown;
  token?: string;
  headers?: HeadersInit;
  skipRefresh?: boolean;
  timeoutMs?: number;
};

export type AuthResponse = {
  token: string;
  accessToken?: string;
  refreshToken?: string;
  user: unknown;
};

let inFlightRefresh: Promise<string | null> | null = null;

async function refreshSessionToken(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  const session = getAccountSession();
  if (!session || session.mode !== "remote" || !session.refreshToken) {
    return null;
  }

  if (inFlightRefresh) {
    return inFlightRefresh;
  }

  inFlightRefresh = (async () => {
    try {
      const response = await fetch(`${API_URL}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken: session.refreshToken }),
      });
      if (!response.ok) {
        clearAccountSession();
        return null;
      }

      const data = (await response.json()) as AuthResponse;
      const nextToken = data.accessToken || data.token;
      if (!nextToken) {
        clearAccountSession();
        return null;
      }

      const nextUser = normaliseAccountUser(data.user, {
        name: session.user.name,
        email: session.user.email,
      });
      saveAccountSession({
        token: nextToken,
        refreshToken: data.refreshToken ?? session.refreshToken,
        mode: "remote",
        user: nextUser,
        createdAt: session.createdAt,
      });
      return nextToken;
    } catch {
      return null;
    } finally {
      inFlightRefresh = null;
    }
  })();

  return inFlightRefresh;
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const { body, token, headers, skipRefresh, timeoutMs, signal, ...init } = options;
  const effectiveSignal =
    signal ??
    (timeoutMs && typeof AbortSignal !== "undefined" && "timeout" in AbortSignal
      ? AbortSignal.timeout(timeoutMs)
      : undefined);

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path.startsWith("/") ? path : `/${path}`}`, {
      ...init,
      signal: effectiveSignal,
      headers: {
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) {
      throw new ApiError("Code execution timed out. Check your code for infinite loops or retry.", 504);
    }
    throw error;
  }

  if (response.status === 401 && token && !skipRefresh && !path.startsWith("/auth/")) {
    const refreshedToken = await refreshSessionToken();
    if (refreshedToken) {
      return apiRequest<T>(path, { ...options, token: refreshedToken, skipRefresh: true });
    }
  }

  const payload: unknown = response.headers.get("content-type")?.includes("application/json")
    ? await response.json()
    : null;

  if (!response.ok) {
    const message = formatApiErrorMessage(payload, response.status);
    throw new ApiError(message, response.status, payload);
  }

  return payload as T;
}

function formatApiErrorMessage(payload: unknown, status: number): string {
  if (!isApiMessage(payload)) {
    return `Request failed with status ${status}`;
  }

  if (typeof payload === "object" && payload !== null && "details" in payload) {
    const details = (payload as { details?: unknown }).details;
    if (details && typeof details === "object" && "fieldErrors" in details) {
      const fieldErrors = (details as { fieldErrors?: Record<string, unknown> }).fieldErrors;
      if (fieldErrors && typeof fieldErrors === "object") {
        for (const [field, messages] of Object.entries(fieldErrors)) {
          if (Array.isArray(messages) && typeof messages[0] === "string" && messages[0].trim()) {
            return `${field}: ${messages[0]}`;
          }
        }
      }
    }
  }

  return payload.message;
}

function isApiMessage(value: unknown): value is { message: string } {
  return typeof value === "object" && value !== null && "message" in value && typeof value.message === "string";
}

export type AiSourceLink = {
  index?: number;
  slug: string;
  title: string;
  heading: string;
  url: string;
  score?: number;
};

export type AiSavedNote = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt?: string;
  topic?: { id: string; slug: string; title: string } | null;
};

export type AiToolInvocation = {
  name: string;
  args?: Record<string, unknown>;
};

export type AiAskResponse = {
  answer: string;
  sources: AiSourceLink[];
};

export type AiCoachResponse = {
  answer: string;
  toolsUsed: AiToolInvocation[];
  sources: AiSourceLink[];
  savedNotes: AiSavedNote[];
};

export type AiFeedbackRequest = {
  problemTitle: string;
  problemSlug?: string;
  tags: string[];
  language: string;
  sourceCode: string;
  statusId: number;
  statusDescription?: string;
  stdout?: string | null;
  stderr?: string | null;
  compileOutput?: string | null;
};

export type AiFeedbackResponse = {
  hint: string;
  note: AiSavedNote;
  sources: AiSourceLink[];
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

export type BatchJudgeResponse = {
  status: { id: number; description: string };
  passed: number;
  total: number;
  runtimeMs: number;
  stdout: string | null;
  stderr: string | null;
  compileOutput: string | null;
  firstFailure: BatchFailureInfo | null;
};

export type InteractiveStartResponse = {
  mode: "interactive" | "compile_error" | "batch";
  sessionId: string | null;
  compileOutput?: string | null;
  stderr?: string | null;
  status?: { id: number; description: string } | null;
  reason?: string;
};

export type InteractiveExitEvent = {
  exitCode: number | null;
  timedOut: boolean;
  stoppedByUser?: boolean;
  time: string;
  status: { id: number; description: string };
};

export const api = {
  auth: {
    signIn: (input: { email: string; password: string }) =>
      apiRequest<AuthResponse>("/auth/login", { method: "POST", body: input }),
    signUp: (input: { name: string; email: string; password: string }) =>
      apiRequest<AuthResponse>("/auth/register", { method: "POST", body: input }),
    refresh: (input: { refreshToken: string }) =>
      apiRequest<AuthResponse>("/auth/refresh", { method: "POST", body: input, skipRefresh: true }),
    logout: (token?: string, refreshToken?: string) =>
      apiRequest<{ message: string }>("/auth/logout", {
        method: "POST",
        token,
        body: refreshToken ? { refreshToken } : undefined,
        skipRefresh: true,
      }),
  },
  code: {
    execute: (input: { language: string; sourceCode: string; stdin?: string }) =>
      apiRequest<{
        stdout: string | null;
        stderr: string | null;
        compileOutput: string | null;
        time: string | null;
        memory: number | null;
        status: { id: number; description: string };
      }>("/executions", { method: "POST", body: input, timeoutMs: 25000 }),
    judge: (input: { problemSlug: string; language: string; sourceCode: string; timeLimitMs?: number }) =>
      apiRequest<BatchJudgeResponse>("/executions/judge", {
        method: "POST",
        body: input,
        timeoutMs: 60000,
      }),
    startInteractive: (input: { language: string; sourceCode: string }) =>
      apiRequest<InteractiveStartResponse>("/executions/interactive/start", {
        method: "POST",
        body: input,
        timeoutMs: 25000,
      }),
    getInteractiveStreamUrl: (sessionId: string) =>
      `${API_URL}/executions/interactive/${encodeURIComponent(sessionId)}/stream`,
    sendInteractiveInput: (sessionId: string, input: { data: string; eof?: boolean }) =>
      apiRequest<{ ok: boolean }>(`/executions/interactive/${encodeURIComponent(sessionId)}/input`, {
        method: "POST",
        body: input,
        timeoutMs: 10000,
      }),
    stopInteractive: (sessionId: string) =>
      apiRequest<{ ok: boolean }>(`/executions/interactive/${encodeURIComponent(sessionId)}/stop`, {
        method: "POST",
        timeoutMs: 5000,
      }),
  },
  ai: {
    ask: (input: { question: string }, token: string) =>
      apiRequest<AiAskResponse>("/ai/ask", { method: "POST", body: input, token }),
    coach: (input: { message: string }, token: string) =>
      apiRequest<AiCoachResponse>("/ai/coach", { method: "POST", body: input, token }),
    feedback: (input: AiFeedbackRequest, token: string) =>
      apiRequest<AiFeedbackResponse>("/ai/feedback", { method: "POST", body: input, token }),
  },
  notes: {
    list: (token: string, params?: { page?: number; limit?: number }) => {
      const search = new URLSearchParams();
      if (params?.page) search.set("page", String(params.page));
      if (params?.limit) search.set("limit", String(params.limit));
      const qs = search.toString();
      return apiRequest<{ items: AiSavedNote[]; pagination: { page: number; limit: number; total: number; totalPages: number } }>(
        `/notes${qs ? `?${qs}` : ""}`,
        { token },
      );
    },
  },
  search: (query: string) => apiRequest<{ items: unknown[] }>(`/search?q=${encodeURIComponent(query)}`),
};
