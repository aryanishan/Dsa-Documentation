import { z } from "zod";

import { LanguageSchema, SlugSchema } from "./common";

export const ExecuteSchema = z.object({
  language: LanguageSchema,
  sourceCode: z.string().min(1).max(100000),
  stdin: z.string().max(50000).default(""),
  timeLimitMs: z.number().int().min(100).max(10000).optional(),
  memoryLimitKb: z.number().int().min(16000).max(512000).optional(),
});

export const JudgeSchema = z.object({
  problemSlug: SlugSchema,
  language: LanguageSchema,
  sourceCode: z.string().min(1).max(100000),
  timeLimitMs: z.number().int().min(100).max(10000).optional(),
});

export const InteractiveStartSchema = z.object({
  language: LanguageSchema,
  sourceCode: z.string().min(1).max(100000),
});

export const InteractiveSessionParamsSchema = z.object({
  sessionId: z.string().uuid(),
});

export const InteractiveInputSchema = z.object({
  data: z.string().max(32768).default(""),
  eof: z.boolean().optional(),
});
