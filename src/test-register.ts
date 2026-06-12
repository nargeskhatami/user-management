import { registerUser } from "./routes/auth.ts";

const result = await registerUser({
  email: "narges@example.com",
  password: "supersecret123",
  displayName: "Narges",
});

console.log("Result:", result);
process.exit(0);
