import { ZodSchema } from 'zod';
import { Request, Response, NextFunction } from 'express';
import { catchAsync } from '../utils/catchAsync';

export const validate = (schema: ZodSchema) => catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const parsed = await schema.parseAsync({
    body: req.body,
    query: req.query,
    params: req.params,
  }) as any;

  if (parsed.body) req.body = parsed.body;
  if (parsed.query) req.query = parsed.query;
  if (parsed.params) req.params = parsed.params;

  next();
});
