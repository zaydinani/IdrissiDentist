import { z } from "zod";
import { isStrongSecret } from "@template-dental/shared/secrets";

const boolString = z
  .enum(["true", "false"])
  .optional()
  .transform((v) => v !== "false");

const schema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    LOG_LEVEL: z
      .enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"])
      .default("info"),
    DATABASE_URL: z.string().startsWith("postgres"),
    WEB_ORIGIN: z
      .string()
      .default("http://localhost:3000")
      .transform((v) =>
        v
          .split(",")
          .map((o) => o.trim())
          .filter(Boolean),
      ),
    PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
    SESSION_SECRET: z.string().min(32),
    TOTP_ENCRYPTION_KEY: z
      .string()
      .refine((v) => Buffer.from(v, "base64").length === 32, "Must be 32 bytes, base64"),
    API_SHARED_SECRET: z.string().min(24),
    COOKIE_SECURE: boolString,
    RESEND_API_KEY: z.string().optional(),
    MAIL_FROM: z.string().default("Cabinet Dentaire <no-reply@clinic.test>"),
    CLOCK_NOW: z.iso.datetime().optional(),
    /** Sign-in, code and invite attempts per IP per 10 minutes (the per-account lock is separate). */
    AUTH_RATE_LIMIT: z.coerce.number().int().min(5).max(10_000).default(30),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV !== "production") return;
    for (const key of ["SESSION_SECRET", "API_SHARED_SECRET"] as const) {
      if (!isStrongSecret(env[key])) {
        ctx.addIssue({
          code: "custom",
          path: [key],
          message: "Weak or default secret in production",
        });
      }
    }
    if (env.TOTP_ENCRYPTION_KEY === "ZGV2X29ubHlfdG90cF9rZXlfMzJfYnl0ZXNfbG9uZyE=") {
      ctx.addIssue({
        code: "custom",
        path: ["TOTP_ENCRYPTION_KEY"],
        message: "Default key in production",
      });
    }
    if (!env.COOKIE_SECURE) {
      ctx.addIssue({
        code: "custom",
        path: ["COOKIE_SECURE"],
        message: "Cookies must be Secure in production",
      });
    }
    if (env.CLOCK_NOW) {
      ctx.addIssue({
        code: "custom",
        path: ["CLOCK_NOW"],
        message: "A frozen clock is for tests only",
      });
    }
  });

export type Env = z.infer<typeof schema>;

export function parseEnv(source: Record<string, string | undefined>): Env {
  const cleaned = Object.fromEntries(
    Object.entries(source).filter(([, v]) => v !== undefined && v !== ""),
  );
  const result = schema.safeParse(cleaned);
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    throw new Error(`Invalid environment variables:\n${issues}`);
  }
  return result.data;
}

let cached: Env | undefined;
export function env(): Env {
  cached ??= parseEnv(process.env);
  return cached;
}
/** Tests change variables between suites. */
export function resetEnvCache(): void {
  cached = undefined;
}
