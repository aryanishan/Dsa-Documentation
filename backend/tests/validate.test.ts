import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMock = vi.hoisted(() => ({
  topic: {
    findMany: vi.fn(),
    count: vi.fn(),
  },
}));

vi.mock("../src/lib/prisma", () => ({
  prisma: prismaMock,
}));

import { app } from "../src/app";

describe("Express 5 query validation middleware", () => {
  beforeEach(() => {
    prismaMock.topic.findMany.mockResolvedValue([]);
    prismaMock.topic.count.mockResolvedValue(0);
  });

  it("validates and coerces request.query without throwing on Express 5 read-only getter", async () => {
    const response = await request(app).get("/api/v1/topics?page=2&limit=5&category=Algorithms");
    expect(response.status).toBe(200);
    expect(response.body.pagination).toEqual({
      page: 2,
      limit: 5,
      total: 0,
      totalPages: 1,
    });
    expect(prismaMock.topic.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        skip: 5,
        take: 5,
        where: expect.objectContaining({ category: "Algorithms", isPublished: true }),
      }),
    );
  });

  it("returns 422 when query validation fails", async () => {
    const response = await request(app).get("/api/v1/topics?page=0");
    expect(response.status).toBe(422);
    expect(response.body.code).toBe("VALIDATION_ERROR");
  });
});
