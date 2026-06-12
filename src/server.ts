import express from "express";
import { z } from "zod";
import { registerUser, loginUser } from "./routes/auth.ts";
import cookieParser from "cookie-parser";
import { createSession, destroySession } from "./lib/session.ts";
import type { Request, Response } from "express";

import { SESSION_COOKIE_NAME, SESSION_TTL_MS } from "./config.ts";
import { requireAuth } from "./middleware/auth.ts";

const registerSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
  displayName: z.string().min(1),
});

const loginSchema = z.object({
  email: z.email(),
  password: z.string(),
});

const app = express();
app.use(express.json());
app.use(cookieParser());

const PORT = process.env.PORT ?? 3000;

// --- route handlers ---
app.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ ok: false, error: z.treeifyError(parsed.error) });
    return;
  }

  const result = await registerUser(parsed.data);
  res.status(result.ok ? 201 : 409).json(result);
});

app.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ ok: false, error: z.treeifyError(parsed.error) });
    return;
  }

  const result = await loginUser(parsed.data);
  if (!result.ok) {
    res.status(401).json(result);
    return;
  }

  const token = await createSession(result.user.id);
  res.cookie("session", token, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: SESSION_TTL_MS,
  });
  res.status(200).json(result);
});

app.post("/logout", async (req, res) => {
  const token = req.cookies[SESSION_COOKIE_NAME];
  if (token) {
    await destroySession(token);
  }
  res.clearCookie(SESSION_COOKIE_NAME);
  res.status(200).json({ ok: true });
});

// --- end handlers ---

app.get("/me", requireAuth, (req: Request, res: Response) => {
  res.json({ ok: true, userId: req.userId });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
