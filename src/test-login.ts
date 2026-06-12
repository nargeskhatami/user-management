import { loginUser } from "./routes/auth.ts";

console.log(
  "good pw:",
  await loginUser({ email: "narges@example.com", password: "supersecret123" })
);
console.log(
  "bad pw:",
  await loginUser({ email: "narges@example.com", password: "wrong" })
);
console.log(
  "no user:",
  await loginUser({ email: "nobody@example.com", password: "x" })
);
process.exit(0);
