import type { Request, Response, NextFunction } from "express";
import { getSession } from "../lib/session.ts";
import { SESSION_COOKIE_NAME } from "../config.ts";

export const requireAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const token = req.cookies[SESSION_COOKIE_NAME];
  if (!token) {
    res.status(401).json({ ok: false, error: "unauthorized" });
    return;
  }

  const userId = await getSession(token);
  if (userId === null) {
    res.status(401).json({ ok: false, error: "unauthorized" });
    return;
  }

  req.userId = userId;
  next();
};
