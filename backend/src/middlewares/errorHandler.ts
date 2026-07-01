import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly details?: unknown;

  constructor(
    message: string,
    statusCode: number = 500,
    isOperational: boolean = true,
    details?: unknown
  ) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.details = details;
    Object.setPrototypeOf(this, AppError.prototype);
    Error.captureStackTrace(this, this.constructor);
  }
}

interface ErrorResponseBody {
  status: 'error';
  message: string;
  code: number;
  details?: unknown;
  stack?: string;
}

function handleZodError(err: ZodError): AppError {
  const details = err.issues.map((e: any) => ({
    field: e.path.join('.'),
    message: e.message,
    code: e.code,
  }));
  return new AppError('Validation failed', 400, true, details);
}

function handlePrismaError(
  err: Prisma.PrismaClientKnownRequestError
): AppError {
  switch (err.code) {
    case 'P2002': {
      const target = (err.meta?.target as string[]) || ['field'];
      return new AppError(
        `Duplicate value for ${target.join(', ')}. This record already exists.`,
        409
      );
    }
    case 'P2025':
      return new AppError('Record not found', 404);
    case 'P2003':
      return new AppError('Related record not found. Foreign key constraint failed.', 400);
    case 'P2014':
      return new AppError('This change would violate a required relation.', 400);
    default:
      return new AppError(`Database error: ${err.message}`, 500);
  }
}

function handleJwtError(err: Error): AppError {
  if (err.name === 'JsonWebTokenError') {
    return new AppError('Invalid token. Please log in again.', 401);
  }
  if (err.name === 'TokenExpiredError') {
    return new AppError('Token expired. Please log in again.', 401);
  }
  return new AppError('Authentication error', 401);
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  let error: AppError;

  if (err instanceof AppError) {
    error = err;
  } else if (err instanceof ZodError) {
    error = handleZodError(err);
  } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    error = handlePrismaError(err);
  } else if (
    err.name === 'JsonWebTokenError' ||
    err.name === 'TokenExpiredError'
  ) {
    error = handleJwtError(err);
  } else if (err instanceof Prisma.PrismaClientValidationError) {
    console.error('[PRISMA VALIDATION ERROR]', err.message);
    error = new AppError('Invalid data provided to database operation', 400);
  } else {
    error = new AppError(
      process.env.NODE_ENV === 'production'
        ? 'Internal server error'
        : err.message || 'Internal server error',
      500,
      false
    );
  }

  const response: ErrorResponseBody = {
    status: 'error',
    message: error.message,
    code: error.statusCode,
  };

  if (error.details) {
    response.details = error.details;
  }

  if (process.env.NODE_ENV === 'development' && !error.isOperational) {
    response.stack = err.stack;
  }

  if (process.env.NODE_ENV === 'development') {
    console.error('[ERROR]', {
      message: err.message,
      stack: err.stack,
      statusCode: error.statusCode,
    });
  }

  res.status(error.statusCode).json(response);
}
