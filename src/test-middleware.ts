import type { Request, Response } from "express";
import { requireAuth } from "./middleware/auth.ts";
import { createSession } from "./lib/session.ts";

const mockRes = () => {
  const res = {
    statusCode: 0,
    body: undefined as unknown,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: unknown) {
      this.body = payload;
      return this;
    },
  };
  return res;
};

const run = async (label: string, cookies: Record<string, string>) => {
  const req = { cookies } as unknown as Request;
  const res = mockRes();
  let nextCalled = false;
  await requireAuth(req, res as unknown as Response, () => {
    nextCalled = true;
  });
  console.log(label, {
    nextCalled,
    userId: req.userId,
    status: res.statusCode || null,
    body: res.body ?? null,
  });
};

await run("no cookie:", {});
await run("bad token:", { session: "not-a-real-token" });

const token = await createSession(42);
await run("valid token:", { session: token });

process.exit(0);
