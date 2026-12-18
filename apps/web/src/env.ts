import { z } from "zod";

/** Rejects short or low-variety secrets so a production deploy cannot run on "changeme". */
export function isStrongSecret(value: string): boolean {
  if (value.length < 32) return false;
  const unique = new Set(value).size;
  const banned = /(changeme|secret|password|example|test|1234|qwerty)/i;
  return unique >= 12 && !banned.test(value);
}

const boolString = z
  .enum(["true", "false"])
  .optional()
  .transform((v) => v === "true");

const schema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    DATA_SOURCE: z.enum(["demo", "api"]).default("demo"),
    NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
    ENABLE_KIT: boolString,
    API_URL: z.url().optional(),
    API_SHARED_SECRET: z.string().optional(),
    /** Freezes "now" for the demo calendar (screenshots, e2e). ISO instant. */
    DEMO_NOW: z.iso.datetime().optional(),
    FORM_RATE_LIMIT: z.coerce.number().int().min(1).max(100).default(5),
  })
  .superRefine((env, ctx) => {
    if (env.DATA_SOURCE !== "api") return;
    if (!env.API_URL) {
      ctx.addIssue({ code: "custom", path: ["API_URL"], message: "Required when DATA_SOURCE=api" });
    }
    if (env.NODE_ENV === "production" && !isStrongSecret(env.API_SHARED_SECRET ?? "")) {
      ctx.addIssue({
        code: "custom",
        path: ["API_SHARED_SECRET"],
        message: "Must be at least 32 characters of high-entropy text in production",
      });
    }
  });

export type Env = z.infer<typeof schema>;

export function parseEnv(source: Record<string, string | undefined>): Env {
  // Empty values in .env files mean "not set".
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

export const env: Env = parseEnv(process.env);
