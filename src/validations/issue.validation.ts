import { z } from 'zod';

export const createIssueSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required').max(150, 'Title maximum 150 characters'),
    description: z.string().min(20, 'Description minimum 20 characters'),
    type: z.enum(['bug', 'feature_request']),
  }),
});

export const updateIssueSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(150).optional(),
    description: z.string().min(20).optional(),
    type: z.enum(['bug', 'feature_request']).optional(),
    status: z.enum(['open', 'in_progress', 'resolved']).optional(),
  }),
});
