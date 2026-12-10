import { Router } from "express";

import { generateTestCasesForSlug, hasGeneratedTestSuite } from "../lib/problem-test-generator";
import { prisma } from "../lib/prisma";
import { executionRateLimiter } from "../middleware/rate-limit";
import { validate } from "../middleware/validate";
import { ExecuteSchema, JudgeSchema } from "../schemas/execution";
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
