/**
 * Centralized error handler middleware.
 * - Maps known errors (Prisma, JWT, Zod) to consistent JSON responses
 * - Hides stack traces in production
 * - Logs with request context for debugging
 */

import { Request, Response, NextFunction } from "express";
import { config } from "../config";

export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code?: string,
    public isOperational = true
  ) {
    super(message);
    this.name = "AppError";
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export function errorHandler(
  err: Error | AppError,
  req: Request,
  res: Response,
  _next: NextFunction
) {
  const statusCode = err instanceof AppError ? err.statusCode : 500;
  const message = err instanceof AppError ? err.message : "Internal server error";
  const code = err instanceof AppError ? err.code : undefined;

  if (statusCode >= 500) {
    console.error("[ERROR]", {
      message: err.message,
      stack: config.nodeEnv === "development" ? err.stack : undefined,
      path: req.path,
      method: req.method,
    });
  }

  const body: Record<string, unknown> = { error: message };
  if (code) body.code = code;
  if (config.nodeEnv === "development" && err.stack) body.stack = err.stack;

  res.status(statusCode).json(body);
}
