import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { sendError } from '../utils/response';

export const validateRequest = (schema: ZodSchema) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = await schema.parseAsync(req.body);
      return next();
    } catch (error) {
      if (error instanceof ZodError) {
        const issueMessages = error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join(', ');
        return sendError(res, `Validation error: ${issueMessages}`, 400, 'VALIDATION_ERROR', error.issues);
      }
      return sendError(res, 'Invalid request data', 400, 'BAD_REQUEST');
    }
  };
};
