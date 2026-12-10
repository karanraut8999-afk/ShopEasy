import "dotenv/config";
import { z } from "zod";

const DEVELOPMENT_ACCESS_SECRET =
  "veloura-dev-access-secret-change-in-production";
const DEVELOPMENT_REFRESH_SECRET =
  "veloura-dev-refresh-secret-change-in-production";

const optionalSecret = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.string().min(16).optional(),
);

const envSchema = z.object({
  DATABASE_URL: z.string().min(1).default("file:./dev.db"),
  JWT_ACCESS_SECRET: optionalSecret,
  JWT_REFRESH_SECRET: optionalSecret,
  PORT: z.coerce.number().int().positive().default(4000),
  CLIENT_ORIGIN: z.string().default("http://localhost:5173"),
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
}).superRefine((values, ctx) => {
  if (values.NODE_ENV !== "production") return;

  for (const key of ["JWT_ACCESS_SECRET", "JWT_REFRESH_SECRET"] as const) {
    if (!values[key] || values[key]!.length < 32) {
      ctx.addIssue({
        code: "custom",
        path: [key],
        message: `${key} must be explicitly set to at least 32 characters in production.`,
      });
    }
  }
});

export function parseEnvironment(source: NodeJS.ProcessEnv = process.env) {
  const parsed = envSchema.parse(source);
  return {
    ...parsed,
    JWT_ACCESS_SECRET:
      parsed.JWT_ACCESS_SECRET ?? DEVELOPMENT_ACCESS_SECRET,
    JWT_REFRESH_SECRET:
      parsed.JWT_REFRESH_SECRET ?? DEVELOPMENT_REFRESH_SECRET,
  };
}

export const env = parseEnvironment();
