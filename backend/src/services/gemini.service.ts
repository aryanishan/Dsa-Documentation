import { env } from "../config/env";
import { ApiError } from "../utils/api-error";

const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta";
export const EMBEDDING_DIMENSIONS = 768;

export type GeminiFunctionCall = {
  id?: string;
  name: string;
  args?: Record<string, unknown>;
};

export type GeminiFunctionResponse = {
  id?: string;
  name: string;
  response: Record<string, unknown>;
};

export type GeminiPart = {
  text?: string;
  thought?: boolean;
  thoughtSignature?: string;
  functionCall?: GeminiFunctionCall;
  functionResponse?: GeminiFunctionResponse;
  [key: string]: unknown;
};

export type GeminiContent = {
  role?: "user" | "model";
  parts: GeminiPart[];
};

export type GeminiFunctionDeclaration = {
  name: string;
  description: string;
  parameters?: {
    type: "OBJECT";
    properties: Record<string, unknown>;
    required?: string[];
  };
};

export type GeminiGenerateRequest = {
  systemInstruction?: { parts: Array<{ text: string }> };
  contents: GeminiContent[];
  tools?: Array<{ functionDeclarations: GeminiFunctionDeclaration[] }>;
  generationConfig?: {
    temperature?: number;
    maxOutputTokens?: number;
  };
};

export type GeminiCandidate = {
  content?: GeminiContent;
  finishReason?: string;
};

export type GeminiGenerateResponse = {
  candidates?: GeminiCandidate[];
};

type EmbedContentResponse = {
  embedding?: {
    values?: number[];
  };
};

type RetryOptions = {
  maxRetries?: number;
  baseDelayMs?: number;
  timeoutMs?: number;
};

function requireApiKey(): string {
  const key = env.GEMINI_API_KEY?.trim();
  if (!key) {
    throw new ApiError(503, "AI features are not configured on the server.", "AI_NOT_CONFIGURED");
  }
  return key;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseRetryAfterMs(header: string | null): number | null {
  if (!header) return null;
  const seconds = Number(header);
  if (Number.isFinite(seconds) && seconds >= 0) {
    return Math.ceil(seconds * 1000);
  }
  const timestamp = Date.parse(header);
  if (Number.isFinite(timestamp)) {
    return Math.max(0, timestamp - Date.now());
  }
  return null;
}

function isRetryableStatus(status: number): boolean {
  return status === 429 || status === 500 || status === 502 || status === 503 || status === 504;
}

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { error?: { message?: string } };
    if (data?.error?.message) return data.error.message;
  } catch {
    // ignore invalid JSON
  }
  return `Gemini API request failed with status ${response.status}.`;
}

export class GeminiService {
  async postJson<T>(path: string, body: unknown, options: RetryOptions = {}): Promise<T> {
    const apiKey = requireApiKey();
    const maxRetries = options.maxRetries ?? 3;
    const baseDelayMs = options.baseDelayMs ?? 1000;
    const timeoutMs = options.timeoutMs ?? 30000;

    for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
      let response: Response;
      try {
        response = await fetch(`${GEMINI_API_BASE}${path}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(timeoutMs),
        });
      } catch (error) {
        if (attempt < maxRetries) {
          await sleep(baseDelayMs * Math.pow(2, attempt));
          continue;
        }
        if (error instanceof Error && error.name === "TimeoutError") {
          throw new ApiError(504, "The AI service timed out.", "GEMINI_TIMEOUT");
        }
        throw new ApiError(502, "Could not reach the AI service.", "GEMINI_UNAVAILABLE");
      }

      if (response.ok) {
        return (await response.json()) as T;
      }

      if (isRetryableStatus(response.status) && attempt < maxRetries) {
        const retryAfter = parseRetryAfterMs(response.headers.get("retry-after"));
        const jitter = Math.floor(Math.random() * 250);
        const delay = retryAfter ?? baseDelayMs * Math.pow(2, attempt) + jitter;
        await sleep(delay);
        continue;
      }

      const message = await parseErrorMessage(response);
      if (response.status === 429) {
        throw new ApiError(429, "AI service rate limit exceeded. Please try again shortly.", "GEMINI_RATE_LIMITED");
      }
      if (response.status === 400) {
        throw new ApiError(502, `AI service rejected the request: ${message}`, "GEMINI_BAD_REQUEST");
      }
      throw new ApiError(502, `AI service error: ${message}`, "GEMINI_REQUEST_FAILED");
    }

    throw new ApiError(502, "AI service failed after retries.", "GEMINI_REQUEST_FAILED");
  }

  async embedText(text: string, options: RetryOptions = {}): Promise<number[]> {
    const model = env.GEMINI_EMBEDDING_MODEL;
    const result = await this.postJson<EmbedContentResponse>(
      `/models/${encodeURIComponent(model)}:embedContent`,
      {
        model: `models/${model}`,
        content: { parts: [{ text }] },
        outputDimensionality: EMBEDDING_DIMENSIONS,
      },
      { maxRetries: options.maxRetries ?? 5, baseDelayMs: options.baseDelayMs ?? 1500, timeoutMs: options.timeoutMs },
    );

    const values = result.embedding?.values;
    if (!Array.isArray(values) || values.length === 0) {
      throw new ApiError(502, "Gemini returned an empty embedding vector.", "GEMINI_INVALID_RESPONSE");
    }
    return values;
  }

  async embedDocument(title: string, content: string, options?: RetryOptions): Promise<number[]> {
    return this.embedText(`title: ${title} | text: ${content}`, options);
  }

  async embedQuestion(question: string, options?: RetryOptions): Promise<number[]> {
    return this.embedText(`task: question answering | query: ${question}`, options);
  }

  async generateContent(request: GeminiGenerateRequest, options?: RetryOptions): Promise<GeminiGenerateResponse> {
    const model = env.GEMINI_MODEL;
    return this.postJson<GeminiGenerateResponse>(
      `/models/${encodeURIComponent(model)}:generateContent`,
      request,
      options,
    );
  }
}

export function extractModelText(content?: GeminiContent): string {
  if (!content?.parts?.length) return "";
  return content.parts
    .filter((part) => typeof part.text === "string" && part.thought !== true)
    .map((part) => part.text as string)
    .join("")
    .trim();
}

export function extractFunctionCalls(content?: GeminiContent): GeminiFunctionCall[] {
  if (!content?.parts?.length) return [];
  return content.parts
    .map((part) => part.functionCall)
    .filter((call): call is GeminiFunctionCall => Boolean(call && typeof call.name === "string"));
}

export const geminiService = new GeminiService();
