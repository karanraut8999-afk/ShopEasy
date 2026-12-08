import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError } from "../lib/errors";

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (err instanceof AppError) {
    res.status(err.status).json({ message: err.message, code: err.code });
    return;
  }

  if (err instanceof ZodError) {
    const firstIssue = err.issues[0];
    res.status(400).json({
      message: firstIssue?.message ?? "Invalid request payload",
      code: "VALIDATION_ERROR",
    });
    return;
  }

  if (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: string }).code === "P2002"
  ) {
    res.status(409).json({
      message: "A record with this value already exists.",
      code: "CONFLICT",
    });
    return;
  }

  console.error("Unhandled server error:", err);
  res.status(500).json({
    message: "Internal server error",
    code: "INTERNAL_ERROR",
  });
}
