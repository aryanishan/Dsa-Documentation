import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMock = vi.hoisted(() => {
  process.env.AI_RATE_LIMIT_MAX = "2";
  return {
    session: {
      findFirst: vi.fn(),
    },
    docChunk: {
      findMany: vi.fn(),
    },
  };
});

vi.mock("../src/lib/prisma", () => ({
  prisma: prismaMock,
}));

import { app } from "../src/app";
import { createAccessToken } from "../src/utils/tokens";

describe("AI endpoint rate limiting", () => {
  let authToken: string;

  beforeEach(() => {
    authToken = createAccessToken({
      sub: "user-rate-limit",
      sid: "session-rate-limit",
      role: "USER",
    });

    prismaMock.session.findFirst.mockResolvedValue({
      id: "session-rate-limit",
      userId: "user-rate-limit",
      revokedAt: null,
      expiresAt: new Date(Date.now() + 60_000),
      user: {
        id: "user-rate-limit",
        email: "ratelimit@example.com",
        role: "USER",
      },
    });
    prismaMock.docChunk.findMany.mockResolvedValue([]);
  });

  it("enforces AI_RATE_LIMIT_MAX on /api/v1/ai/* endpoints", async () => {
    const first = await request(app)
      .post("/api/v1/ai/ask")
      .set("Authorization", `Bearer ${authToken}`)
      .send({ question: "What is an array?" });
    const second = await request(app)
      .post("/api/v1/ai/ask")
      .set("Authorization", `Bearer ${authToken}`)
      .send({ question: "What is a stack?" });
    const third = await request(app)
      .post("/api/v1/ai/ask")
      .set("Authorization", `Bearer ${authToken}`)
      .send({ question: "What is a queue?" });

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(third.status).toBe(429);
    expect(third.body.code).toBe("RATE_LIMITED");
  });
});
