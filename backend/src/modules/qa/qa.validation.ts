import { z } from 'zod';

export const createQaSchema = z.object({
  body: z.object({
    question: z.string().min(5),
  }),
});

export const answerQaSchema = z.object({
  body: z.object({
    answer: z.string().min(1),
  }),
});

export const moderateQaSchema = z.object({
  body: z.object({
    status: z.enum(['published', 'rejected']),
  }),
});
