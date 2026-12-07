import type { NextFunction, Request, Response } from "express";
import { AppError } from "../lib/errors";

export function adminOnly(req: Request, _res: Response, next: NextFunction) {
  if (req.auth?.role !== "ADMIN") {
    throw new AppError("Administrator access required", 403, "FORBIDDEN");
  }
  next();
}
