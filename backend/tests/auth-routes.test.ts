import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMock = vi.hoisted(() => ({
  user: {
    findUnique: vi.fn(),
    create: vi.fn(),
  },
  session: {
    create: vi.fn(),
    findFirst: vi.fn(),
    update: vi.fn(),
    updateMany: vi.fn(),
  },
}));

vi.mock("../src/lib/prisma", () => ({
  prisma: prismaMock,
}));

import { app } from "../src/app";
import { hashPassword } from "../src/utils/password";
import { createAccessToken, createRefreshToken } from "../src/utils/tokens";

describe("Auth routes", () => {
  const userRecord = {
    id: "user-auth-1",
    name: "Ada Lovelace",
    email: "ada@example.com",
    passwordHash: "",
    role: "USER" as const,
    avatarUrl: null,
    bio: null,
    createdAt: new Date("2026-10-01T00:00:00Z"),
    updatedAt: new Date("2026-10-01T00:00:00Z"),
  };

  beforeEach(async () => {
    userRecord.passwordHash = await hashPassword("Secret123");
    prismaMock.session.create.mockResolvedValue({ id: "sid-1" });
    prismaMock.session.updateMany.mockResolvedValue({ count: 1 });
  });

  it("registers a new user and returns accessToken, refreshToken, and public user", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.user.create.mockResolvedValue(userRecord);

    const response = await request(app).post("/api/v1/auth/register").send({
      name: "Ada Lovelace",
      email: "ADA@Example.com",
      password: "Secret123",
    });

    expect(response.status).toBe(201);
    expect(response.body.token).toBeTypeOf("string");
    expect(response.body.accessToken).toBe(response.body.token);
    expect(response.body.refreshToken).toBeTypeOf("string");
    expect(response.body.user.email).toBe("ada@example.com");
    expect(response.body.user.passwordHash).toBeUndefined();
  });

  it("logs in an existing user with case-insensitive email", async () => {
    prismaMock.user.findUnique.mockResolvedValue(userRecord);

    const response = await request(app).post("/api/v1/auth/login").send({
      email: "  ADA@example.com ",
      password: "Secret123",
    });

    expect(response.status).toBe(200);
    expect(response.body.token).toBeTypeOf("string");
    expect(response.body.refreshToken).toBeTypeOf("string");
    expect(response.body.user.id).toBe(userRecord.id);
  });

  it("returns 401 for wrong password", async () => {
    prismaMock.user.findUnique.mockResolvedValue(userRecord);

    const response = await request(app).post("/api/v1/auth/login").send({
      email: "ada@example.com",
      password: "WrongPassword1",
    });

    expect(response.status).toBe(401);
    expect(response.body.code).toBe("UNAUTHORIZED");
  });

  it("rotates refresh tokens on POST /auth/refresh", async () => {
    const refreshToken = createRefreshToken({ sub: userRecord.id, sid: "sid-refresh-1" });
    prismaMock.session.findFirst.mockResolvedValue({
      id: "sid-refresh-1",
      userId: userRecord.id,
      refreshTokenHash: await hashPassword(refreshToken),
      expiresAt: new Date(Date.now() + 60_000),
      revokedAt: null,
      user: userRecord,
    });
    prismaMock.session.update.mockResolvedValue({ id: "sid-refresh-1" });

    const response = await request(app).post("/api/v1/auth/refresh").send({ refreshToken });

    expect(response.status).toBe(200);
    expect(response.body.accessToken).toBeTypeOf("string");
    expect(response.body.refreshToken).toBeTypeOf("string");
    expect(response.body.refreshToken).not.toBe(refreshToken);
  });

  it("revokes the session on POST /auth/logout when Bearer token is provided", async () => {
    const token = createAccessToken({ sub: userRecord.id, sid: "sid-logout-1", role: "USER" });

    const response = await request(app)
      .post("/api/v1/auth/logout")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(prismaMock.session.updateMany).toHaveBeenCalledWith({
      where: { id: "sid-logout-1", revokedAt: null },
      data: { revokedAt: expect.any(Date) },
    });
  });
});
