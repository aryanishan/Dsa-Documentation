import { afterEach, describe, expect, it, vi } from "vitest";

import { GeminiService } from "../src/services/gemini.service";

describe("GeminiService", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("formats document embeddings and retries on 429 rate limits", async () => {
    const embedding = Array.from({ length: 768 }, (_, i) => (i === 0 ? 1 : 0));
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: { message: "Rate limit" } }), {
          status: 429,
          headers: { "retry-after": "0" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ embedding: { values: embedding } }), {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
      );

    vi.stubGlobal("fetch", fetchMock);

    const service = new GeminiService();
    const values = await service.embedDocument("Arrays", "Contiguous memory", {
      maxRetries: 2,
      baseDelayMs: 1,
    });

    expect(values).toHaveLength(768);
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const [url, init] = fetchMock.mock.calls[1] as [string, RequestInit];
    expect(url).toContain("models/gemini-embedding-2:embedContent");
    expect((init.headers as Record<string, string>)["x-goog-api-key"]).toBe("test-gemini-key");

    const parsedBody = JSON.parse(init.body as string);
    expect(parsedBody).toEqual({
      model: "models/gemini-embedding-2",
      content: { parts: [{ text: "title: Arrays | text: Contiguous memory" }] },
      outputDimensionality: 768,
    });
  });

  it("formats question embeddings with question answering task prefix", async () => {
    const embedding = Array.from({ length: 768 }, () => 0.25);
    const fetchMock = vi.fn().mockResolvedValueOnce(
      new Response(JSON.stringify({ embedding: { values: embedding } }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );

    vi.stubGlobal("fetch", fetchMock);

    const service = new GeminiService();
    await service.embedQuestion("What is memoization?");

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const parsedBody = JSON.parse(init.body as string);
    expect(parsedBody.content.parts[0].text).toBe(
      "task: question answering | query: What is memoization?",
    );
    expect(parsedBody.outputDimensionality).toBe(768);
  });
});
