import { Router } from "express";

import { requireAuth } from "../middleware/auth";
import { aiRateLimiter } from "../middleware/rate-limit";
import { validate } from "../middleware/validate";
import { AskNotesSchema, FeedbackSchema, StudyCoachSchema } from "../schemas/ai";
import { askNotes, generateProblemFeedback, runStudyCoach } from "../services/ai.service";
import { asyncHandler } from "../utils/async-handler";

export const aiRouter = Router();

aiRouter.use(requireAuth, aiRateLimiter);

aiRouter.post(
  "/ask",
  validate(AskNotesSchema),
  asyncHandler(async (request, response) => {
    const { question } = request.body;
    const result = await askNotes(question);
    response.json(result);
  }),
);

aiRouter.post(
  "/coach",
  validate(StudyCoachSchema),
  asyncHandler(async (request, response) => {
    const { message } = request.body;
    const userId = request.auth!.userId;
    const result = await runStudyCoach(userId, message);
    response.json(result);
  }),
);

aiRouter.post(
  "/feedback",
  validate(FeedbackSchema),
  asyncHandler(async (request, response) => {
    const userId = request.auth!.userId;
    const result = await generateProblemFeedback(userId, request.body);
    response.status(201).json(result);
  }),
);
