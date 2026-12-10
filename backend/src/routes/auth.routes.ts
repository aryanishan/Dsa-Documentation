import { Router } from "express";

import { authRateLimiter } from "../middleware/rate-limit";
import { validate } from "../middleware/validate";
import { LoginSchema, RefreshSchema, RegisterSchema } from "../schemas/auth";
import { authService } from "../services/auth.service";
import { asyncHandler } from "../utils/async-handler";
import { verifyAccessToken, verifyRefreshToken } from "../utils/tokens";

export const authRouter = Router();

function sessionMeta(request: Express.Request) {
  const req = request as unknown as import("express").Request;
  return {
    userAgent: req.header("user-agent"),
    ipAddress: req.ip,
  };
}

function extractLogoutSessionId(authorization: string | undefined, refreshToken: unknown): string | undefined {
  if (authorization) {
    const [scheme, token] = authorization.split(" ");
    if (scheme?.toLowerCase() === "bearer" && token) {
      try {
        return verifyAccessToken(token).sid;
      } catch {
        // Ignore expired or invalid access tokens during logout.
      }
    }
  }

  if (typeof refreshToken === "string" && refreshToken.length >= 20) {
    try {
      return verifyRefreshToken(refreshToken).sid;
    } catch {
      // Ignore expired or invalid refresh tokens during logout.
    }
  }

  return undefined;
}

authRouter.post(
  "/register",
  authRateLimiter,
  validate(RegisterSchema),
  asyncHandler(async (request, response) => {
    const result = await authService.register(request.body, sessionMeta(request));
    response.status(201).json(result);
  }),
);

authRouter.post(
  "/login",
  authRateLimiter,
  validate(LoginSchema),
  asyncHandler(async (request, response) => {
    const result = await authService.login(request.body, sessionMeta(request));
    response.json(result);
  }),
);

authRouter.post(
  "/refresh",
  authRateLimiter,
  validate(RefreshSchema),
  asyncHandler(async (request, response) => {
    const result = await authService.refresh(request.body.refreshToken);
    response.json(result);
  }),
);

authRouter.post(
  "/logout",
  asyncHandler(async (request, response) => {
    const sessionId =
      request.auth?.sessionId ??
      extractLogoutSessionId(request.header("authorization"), request.body?.refreshToken);
    if (sessionId) await authService.logout(sessionId);
    response.json({ message: "Logged out successfully." });
  }),
);
