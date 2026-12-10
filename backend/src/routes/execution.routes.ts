import { Router } from "express";

import { generateTestCasesForSlug, hasGeneratedTestSuite } from "../lib/problem-test-generator";
import { prisma } from "../lib/prisma";
import { executionRateLimiter } from "../middleware/rate-limit";
import { validate } from "../middleware/validate";
import {
  ExecuteSchema,
  InteractiveInputSchema,
  InteractiveSessionParamsSchema,
  InteractiveStartSchema,
  JudgeSchema,
} from "../schemas/execution";
import { interactiveRunnerService } from "../services/interactive-runner.service";
import { judge0Service } from "../services/judge0.service";
import { ApiError } from "../utils/api-error";
import { asyncHandler } from "../utils/async-handler";

export const executionRouter = Router();

executionRouter.post(
  "/",
  executionRateLimiter,
  validate(ExecuteSchema),
  asyncHandler(async (request, response) => {
    const { language, sourceCode, stdin, timeLimitMs, memoryLimitKb } = request.body;
    const result = await judge0Service.run({ language, sourceCode, stdin, timeLimitMs, memoryLimitKb });
    response.json({
      stdout: result.stdout,
      stderr: result.stderr,
      compileOutput: result.compileOutput,
      time: result.time,
      memory: result.memory,
      status: result.status,
    });
  }),
);

executionRouter.post(
  "/judge",
  executionRateLimiter,
  validate(JudgeSchema),
  asyncHandler(async (request, response) => {
    const { problemSlug, language, sourceCode, timeLimitMs } = request.body;

    let testCases = hasGeneratedTestSuite(problemSlug)
      ? generateTestCasesForSlug(problemSlug, 500)
      : [];

    if (testCases.length === 0) {
      const dbProblem = await prisma.problem.findFirst({
        where: { slug: problemSlug, isPublished: true },
        include: { testCases: { orderBy: { createdAt: "asc" } } },
      });
      if (dbProblem && dbProblem.testCases.length > 0) {
        testCases = dbProblem.testCases.map((tc) => ({
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          isHidden: tc.isHidden,
        }));
      }
    }

    if (testCases.length === 0) {
      throw ApiError.notFound("Automated test suite for this problem");
    }

    const result = await judge0Service.judgeBatch({
      language,
      sourceCode,
      testCases,
      timeLimitMs,
    });

    response.json(result);
  }),
);

executionRouter.post(
  "/interactive/start",
  executionRateLimiter,
  validate(InteractiveStartSchema),
  asyncHandler(async (request, response) => {
    const { language, sourceCode } = request.body;

    if (!judge0Service.supportsLocalInteractive(language)) {
      response.json({
        mode: "batch",
        sessionId: null,
        compileOutput: null,
        stderr: null,
        status: null,
        reason: "Interactive terminal streaming is unavailable on this runtime; using batch stdin mode.",
      });
      return;
    }

    const started = await interactiveRunnerService.start({ language, sourceCode });
    response.json(started);
  }),
);

executionRouter.get(
  "/interactive/:sessionId/stream",
  validate(InteractiveSessionParamsSchema, "params"),
  (request, response) => {
    const attached = interactiveRunnerService.attachStream(String(request.params.sessionId), response);
    if (!attached) {
      throw ApiError.notFound("Interactive terminal session");
    }
  },
);

executionRouter.post(
  "/interactive/:sessionId/input",
  validate(InteractiveSessionParamsSchema, "params"),
  validate(InteractiveInputSchema),
  (request, response) => {
    const { data, eof } = request.body;
    interactiveRunnerService.sendInput(String(request.params.sessionId), data, Boolean(eof));
    response.json({ ok: true });
  },
);

executionRouter.post(
  "/interactive/:sessionId/stop",
  validate(InteractiveSessionParamsSchema, "params"),
  (request, response) => {
    interactiveRunnerService.stop(String(request.params.sessionId));
    response.json({ ok: true });
  },
);
