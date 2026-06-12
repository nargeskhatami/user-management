import postgres from "postgres";
import { eq } from "drizzle-orm";
import { hashPassword, verifyPassword } from "../lib/password.ts";
import { db } from "../db/client.ts";
import { passwordCredentials, users } from "../db/schema.ts";

type User = typeof users.$inferSelect;

type AuthResult =
  | { ok: true; user: User }
  | { ok: false; error: string };

type RegisterInput = {
  email: string;
  password: string;
  displayName: string;
};

const registerUser = async ({
  email,
  password,
  displayName,
}: RegisterInput): Promise<AuthResult> => {
  const passwordHash = await hashPassword(password);

  try {
    return await db.transaction(async (tx) => {
      const [newUser] = await tx
        .insert(users)
        .values({
          email,
          displayName,
        })
        .returning();

      await tx.insert(passwordCredentials).values({
        userId: newUser.id,
        passwordHash,
      });
      return { ok: true, user: newUser };
    });
  } catch (error) {
    const cause = error instanceof Error && error.cause ? error.cause : error;
    if (cause instanceof postgres.PostgresError && cause.code === "23505") {
      return { ok: false, error: "email already registered" };
    }
    throw error;
  }
};

type LoginInput = {
  email: string;
  password: string;
};

const loginUser = async ({
  email,
  password,
}: LoginInput): Promise<AuthResult> => {
  const [row] = await db
    .select({ user: users, passwordHash: passwordCredentials.passwordHash })
    .from(users)
    .innerJoin(passwordCredentials, eq(passwordCredentials.userId, users.id))
    .where(eq(users.email, email));

  if (!row) {
    return { ok: false, error: "invalid email or password" };
  }

  const valid = await verifyPassword(row.passwordHash, password);
  if (!valid) {
    return { ok: false, error: "invalid email or password" };
  }

  return { ok: true, user: row.user };
};

export { registerUser, loginUser };
