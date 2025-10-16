/* eslint-disable @typescript-eslint/no-var-requires */
const { z } = require("zod");

const EnvSchema = z.object({
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string().min(16, "JWT_SECRET too short"),
  PORT: z.coerce.number().default(3001),
  NEXT_PUBLIC_API_URL: z.string().url().default("http://localhost:3001/api"),
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
});

function loadEnv() {
  const parsed = EnvSchema.safeParse(process.env);
  if (!parsed.success) {
    // eslint-disable-next-line no-console
    console.error("Invalid environment variables:", parsed.error.flatten().fieldErrors);
    throw new Error("ENV validation failed");
  }
  return parsed.data;
}

module.exports = { env: loadEnv() };


