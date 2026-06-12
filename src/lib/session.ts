import { randomBytes } from "crypto";
import { redis } from "../db/redis.ts";
import { SESSION_KEY_PREFIX, SESSION_TTL_SECONDS } from "../config.ts";

const createSession = async (userId: number): Promise<string> => {
  const token = randomBytes(32).toString("hex");
  await redis.set(`${SESSION_KEY_PREFIX}:${token}`, String(userId), {
    EX: SESSION_TTL_SECONDS,
  });
  return token;
};

const getSession = async (token: string): Promise<number | null> => {
  let userId = await redis.get(`${SESSION_KEY_PREFIX}:${token}`);
  return userId ? Number(userId) : null;
};

const destroySession = async (token: string): Promise<void> => {
  await redis.del(`${SESSION_KEY_PREFIX}:${token}`);
};

export { createSession, getSession, destroySession };
