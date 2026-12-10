import { z } from "zod";

import { SlugSchema } from "./common";

export const AskNotesSchema = z.object({
  question: z.string().trim().min(2, "Ask a question of at least 2 characters.").max(2000),
});

export const StudyCoachSchema = z.object({
  message: z.string().trim().min(2, "Enter a message of at least 2 characters.").max(2000),
});

export const FeedbackSchema = z.object({
  problemTitle: z.string().trim().min(1).max(200),
  problemSlug: SlugSchema.optional(),
  tags: z.array(z.string().trim().min(1).max(50)).max(20).default([]),
  language: z.string().trim().min(1).max(40),
  sourceCode: z.string().min(1).max(100000),
  statusId: z.number().int().min(5).max(12),
  statusDescription: z.string().trim().max(120).optional(),
  stdout: z.string().max(20000).nullable().optional(),
  stderr: z.string().max(20000).nullable().optional(),
  compileOutput: z.string().max(20000).nullable().optional(),
});

export type AskNotesInput = z.infer<typeof AskNotesSchema>;
export type StudyCoachInput = z.infer<typeof StudyCoachSchema>;
export type FeedbackInput = z.infer<typeof FeedbackSchema>;
