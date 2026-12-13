import { NextFunction, Request, Response } from 'express';

export interface ApiError extends Error {
  status?: number;
  code?: string;
  details?: unknown;
}

export function notFoundHandler(
  request: Request,
  _response: Response,
  next: NextFunction,
): void {
  const error: ApiError = new Error(`Route not found: ${request.originalUrl}`);
  error.status = 404;
  error.code = 'ROUTE_NOT_FOUND';
  next(error);
}

export function errorHandler(
  error: ApiError,
  _request: Request,
  response: Response,
  _next: NextFunction,
): void {
  const status = error.status ?? 500;
  response.status(status).json({
    error: {
      code: error.code ?? 'INTERNAL_SERVER_ERROR',
      message:
        status === 500
          ? 'An unexpected error occurred.'
          : error.message,
      details: error.details,
    },
  });
}
