import express from "express";
import { z } from "zod";
import { registerUser, loginUser } from "./routes/auth.ts";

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
  res.status(result.ok ? 200 : 401).json(result);
});

// --- end handlers ---

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
