import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMock = vi.hoisted(() => ({
  session: {
    findFirst: vi.fn(),
  },
  docChunk: {
    findMany: vi.fn(),
  },
  submission: {
    findMany: vi.fn(),
  },
  note: {
    create: vi.fn(),
  },
  topic: {
    findUnique: vi.fn(),
  },
}));

const geminiMock = vi.hoisted(() => ({
  embedQuestion: vi.fn(),
  generateContent: vi.fn(),
}));

vi.mock("../src/lib/prisma", () => ({
  prisma: prismaMock,
}));

vi.mock("../src/services/gemini.service", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../src/services/gemini.service")>();
  return {
    ...actual,
    geminiService: geminiMock,
  };
});

import { app } from "../src/app";
import { createAccessToken } from "../src/utils/tokens";

function makeEmbedding(primaryIndex: number): number[] {
  return Array.from({ length: 8 }, (_, idx) => (idx === primaryIndex ? 1 : 0));
}

describe("AI routes", () => {
  const sessionUserId = "user-session-123";
  let authToken: string;

  beforeEach(() => {
    authToken = createAccessToken({
      sub: sessionUserId,
      sid: "session-123",
      role: "USER",
    });

    prismaMock.session.findFirst.mockResolvedValue({
      id: "session-123",
      userId: sessionUserId,
      revokedAt: null,
      expiresAt: new Date(Date.now() + 60_000),
      user: {
        id: sessionUserId,
        email: "learner@example.com",
        role: "USER",
      },
    });
  });

  it("requires authentication on all AI endpoints", async () => {
    const askRes = await request(app).post("/api/v1/ai/ask").send({ question: "What is DP?" });
    const coachRes = await request(app).post("/api/v1/ai/coach").send({ message: "Help me study" });
    const feedbackRes = await request(app).post("/api/v1/ai/feedback").send({
      problemTitle: "Two Sum",
      language: "python",
      sourceCode: "print(1)",
      statusId: 6,
    });

    expect(askRes.status).toBe(401);
    expect(coachRes.status).toBe(401);
    expect(feedbackRes.status).toBe(401);
  });

  it("validates request bodies on AI endpoints", async () => {
    const askRes = await request(app)
      .post("/api/v1/ai/ask")
      .set("Authorization", `Bearer ${authToken}`)
      .send({ question: "a" });

    const feedbackRes = await request(app)
      .post("/api/v1/ai/feedback")
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        problemTitle: "Two Sum",
        language: "python",
        sourceCode: "print(1)",
        statusId: 3, // Accepted is not in 5..12
      });

    expect(askRes.status).toBe(422);
    expect(feedbackRes.status).toBe(422);
  });

  it("POST /ai/ask ranks top 5 chunks by cosine similarity and returns grounded sources", async () => {
    const chunks = Array.from({ length: 6 }, (_, i) => ({
      id: `chunk-${i}`,
      slug: `topic-${i}`,
      title: `Topic ${i}`,
      heading: `Heading ${i}`,
      content: `Content for topic ${i}`,
      prerequisites: [],
      embedding: makeEmbedding(i),
    }));

    prismaMock.docChunk.findMany.mockResolvedValue(chunks);
    geminiMock.embedQuestion.mockResolvedValue(makeEmbedding(2));
    geminiMock.generateContent.mockResolvedValue({
      candidates: [
        {
          content: {
            role: "model",
            parts: [{ text: "Topic 2 explains this concept [1]." }],
          },
        },
      ],
    });

    const response = await request(app)
      .post("/api/v1/ai/ask")
      .set("Authorization", `Bearer ${authToken}`)
      .send({ question: "Explain topic 2" });

    expect(response.status).toBe(200);
    expect(geminiMock.embedQuestion).toHaveBeenCalledWith("Explain topic 2");
    expect(response.body.answer).toBe("Topic 2 explains this concept [1].");
    expect(response.body.sources).toHaveLength(5);
    expect(response.body.sources[0]).toMatchObject({
      index: 1,
      slug: "topic-2",
      url: "/docs/topic-2#heading-2",
    });
  });

  it("POST /ai/coach runs function calling loop, preserves thoughtSignature & call ids, and uses session userId", async () => {
    prismaMock.submission.findMany.mockResolvedValue([
      {
        id: "sub-1",
        language: "PYTHON",
        status: "RUNTIME_ERROR",
        stderr: "IndexError: list index out of range",
        compileOutput: null,
        createdAt: new Date("2026-10-01T00:00:00Z"),
        problem: {
          slug: "two-sum",
          title: "Two Sum",
          difficulty: "EASY",
          tags: ["Array"],
        },
      },
    ]);

    prismaMock.docChunk.findMany.mockResolvedValue([
      {
        slug: "arrays",
        title: "Arrays",
        heading: "Bounds",
        content: "Always check array bounds before indexing.",
        prerequisites: [],
        embedding: makeEmbedding(0),
      },
      {
        slug: "dynamic-programming",
        title: "Dynamic Programming",
        heading: "Overview",
        content: "DP builds on recursion and time complexity.",
        prerequisites: ["recursion", "time-complexity"],
        embedding: makeEmbedding(1),
      },
    ]);

    geminiMock.embedQuestion.mockResolvedValue(makeEmbedding(0));
    prismaMock.note.create.mockResolvedValue({
      id: "note-plan-1",
      title: "Array Bounds Plan",
      content: "1. Review Arrays.\n2. Practice Two Sum.",
      createdAt: new Date("2026-10-02T00:00:00Z"),
    });

    const modelTurn1 = {
      role: "model" as const,
      parts: [
        {
          functionCall: { id: "call-mistakes-1", name: "get_my_mistakes", args: { userId: "spoofed-id" } },
          thoughtSignature: "sig-turn-1",
        },
        {
          functionCall: { id: "call-topics-2", name: "list_topics", args: {} },
        },
      ],
    };

    const modelTurn2 = {
      role: "model" as const,
      parts: [
        {
          functionCall: { id: "call-search-3", name: "search_notes", args: { query: "array bounds" } },
          thoughtSignature: "sig-turn-2",
        },
        {
          functionCall: {
            id: "call-save-4",
            name: "save_study_plan",
            args: { title: "Array Bounds Plan", content: "1. Review Arrays.\n2. Practice Two Sum." },
          },
        },
      ],
    };

    const modelTurn3 = {
      role: "model" as const,
      parts: [{ text: "Start with Arrays before moving to Dynamic Programming." }],
    };

    geminiMock.generateContent
      .mockResolvedValueOnce({ candidates: [{ content: modelTurn1 }] })
      .mockResolvedValueOnce({ candidates: [{ content: modelTurn2 }] })
      .mockResolvedValueOnce({ candidates: [{ content: modelTurn3 }] });

    const response = await request(app)
      .post("/api/v1/ai/coach")
      .set("Authorization", `Bearer ${authToken}`)
      .send({ message: "Build me a study plan" });

    expect(response.status).toBe(200);
    expect(response.body.answer).toBe("Start with Arrays before moving to Dynamic Programming.");
    expect(response.body.toolsUsed.map((t: { name: string }) => t.name)).toEqual([
      "get_my_mistakes",
      "list_topics",
      "search_notes",
      "save_study_plan",
    ]);
    expect(response.body.savedNotes).toHaveLength(1);
    expect(response.body.sources).toHaveLength(2);

    // Session userId must be used, never model-supplied args
    expect(prismaMock.submission.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: sessionUserId, status: { not: "ACCEPTED" } },
      }),
    );
    expect(prismaMock.note.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ userId: sessionUserId }),
      }),
    );

    // Verify thoughtSignature & call ids were sent back unchanged in the 3rd Gemini call
    const thirdCallPayload = geminiMock.generateContent.mock.calls[2]![0];
    expect(thirdCallPayload.contents[1]).toEqual(modelTurn1);
    expect(thirdCallPayload.contents[2].parts[0].functionResponse.id).toBe("call-mistakes-1");
    expect(thirdCallPayload.contents[2].parts[1].functionResponse.id).toBe("call-topics-2");
    expect(thirdCallPayload.contents[3]).toEqual(modelTurn2);
    expect(thirdCallPayload.contents[4].parts[0].functionResponse.id).toBe("call-search-3");
    expect(thirdCallPayload.contents[4].parts[1].functionResponse.id).toBe("call-save-4");
  });

  it("POST /ai/coach stops at a maximum of 6 steps", async () => {
    prismaMock.docChunk.findMany.mockResolvedValue([]);
    geminiMock.generateContent.mockResolvedValue({
      candidates: [
        {
          content: {
            role: "model",
            parts: [{ functionCall: { id: "call-loop", name: "list_topics", args: {} } }],
          },
        },
      ],
    });

    const response = await request(app)
      .post("/api/v1/ai/coach")
      .set("Authorization", `Bearer ${authToken}`)
      .send({ message: "Keep looping" });

    expect(response.status).toBe(200);
    expect(geminiMock.generateContent).toHaveBeenCalledTimes(6);
  });

  it("POST /ai/feedback finds 3 chunks, generates a hint, and saves an AI feedback note", async () => {
    const chunks = Array.from({ length: 4 }, (_, i) => ({
      slug: `doc-${i}`,
      title: `Doc ${i}`,
      heading: `Section ${i}`,
      content: `Explanation ${i}`,
      embedding: makeEmbedding(i),
    }));

    prismaMock.docChunk.findMany.mockResolvedValue(chunks);
    geminiMock.embedQuestion.mockResolvedValue(makeEmbedding(1));
    geminiMock.generateContent.mockResolvedValue({
      candidates: [
        {
          content: {
            role: "model",
            parts: [{ text: "Your loop reads past the end of the array. Check index bounds." }],
          },
        },
      ],
    });
    prismaMock.topic.findUnique.mockResolvedValue({ id: "topic-doc-1" });
    prismaMock.note.create.mockResolvedValue({
      id: "note-fb-1",
      title: "AI feedback: Two Sum",
      content: "Your loop reads past the end of the array. Check index bounds.",
      createdAt: new Date("2026-10-03T00:00:00Z"),
    });

    const response = await request(app)
      .post("/api/v1/ai/feedback")
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        problemTitle: "Two Sum",
        problemSlug: "two-sum",
        tags: ["Array"],
        language: "python",
        sourceCode: "nums[len(nums)]",
        statusId: 11,
        statusDescription: "Runtime Error (NZEC)",
        stderr: "IndexError: list index out of range",
      });

    expect(response.status).toBe(201);
    expect(response.body.hint).toBe("Your loop reads past the end of the array. Check index bounds.");
    expect(response.body.sources).toHaveLength(3);
    expect(prismaMock.note.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          userId: sessionUserId,
          topicId: "topic-doc-1",
          title: "AI feedback: Two Sum",
          content: "Your loop reads past the end of the array. Check index bounds.",
        },
      }),
    );
  });
});
