import type { NextFunction, Request, Response } from 'express';
import type { ApiErrorResponse } from '@makeover/shared';
import mongoose from 'mongoose';
import type { Logger } from 'pino';
import { ZodError } from 'zod';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly fields?: Record<string, string>;

  constructor(
    statusCode: number,
    code: string,
    message: string,
    fields?: Record<string, string>,
  ) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.fields = fields;
  }
}

export function notFoundHandler(_req: Request, _res: Response, next: NextFunction): void {
  next(new AppError(404, 'NOT_FOUND', 'The requested resource was not found.'));
}

export function createErrorHandler(logger: Logger) {
  return (err: unknown, _req: Request, res: Response, _next: NextFunction): void => {
    if (err instanceof AppError) {
      const payload: ApiErrorResponse = {
        error: {
          code: err.code,
          message: err.message,
          ...(err.fields ? { fields: err.fields } : {}),
        },
      };
      res.status(err.statusCode).json(payload);
      return;
    }

    if (err instanceof ZodError) {
      const fields: Record<string, string> = {};
      for (const issue of err.issues) {
        const key = String(issue.path[0] ?? 'request');
        if (!fields[key]) fields[key] = issue.message;
      }
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Please check the highlighted fields.',
          fields,
        },
      } satisfies ApiErrorResponse);
      return;
    }

    if (err instanceof mongoose.Error.ValidationError) {
      const fields: Record<string, string> = {};
      for (const [key, detail] of Object.entries(err.errors)) {
        fields[key] = detail.message;
      }
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Validation failed.',
          fields,
        },
      } satisfies ApiErrorResponse);
      return;
    }

    if (
      typeof err === 'object' &&
      err !== null &&
      'code' in err &&
      (err as { code?: number }).code === 11000
    ) {
      res.status(409).json({
        error: {
          code: 'CONFLICT',
          message: 'A record with this unique value already exists.',
        },
      } satisfies ApiErrorResponse);
      return;
    }

    logger.error({ err }, 'Unhandled API error');
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Something went wrong. Please try again.',
      },
    } satisfies ApiErrorResponse);
  };
}
