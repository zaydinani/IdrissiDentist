import cookieParser from "cookie-parser";
import express, { type ErrorRequestHandler, type Request } from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import { pinoHttp } from "pino-http";
import type { z } from "zod";
import { csrfGuard, loadSession } from "./auth/session";
import { env } from "./env";
import { AppError, db, errorBody } from "./lib/core";
import { logger } from "./lib/logger";
import { adminRouter } from "./routes/admin";
import { authRouter } from "./routes/auth";
import { publicRouter } from "./routes/public";

/** Parses input with a shared zod schema; field errors go back as i18n keys. */
export function parse<S extends z.ZodType>(schema: S, data: unknown): z.infer<S> {
  const result = schema.safeParse(data);
  if (result.success) return result.data;
  const fields: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = issue.path.join(".") || "_";
    fields[key] ??=
      issue.message.length < 40 && /^[a-zA-Z]+$/.test(issue.message) ? issue.message : "invalid";
  }
  throw new AppError(400, "invalid", { fields });
}

/** Client IP: the web app's server forwards the visitor's address only on /public calls it signs. */
export function clientIp(req: Request): string | undefined {
  return req.ip ?? undefined;
}

export function createApp(opts: { rateLimits?: boolean } = {}) {
  const app = express();
  app.disable("x-powered-by");
  // One proxy hop (the web app or a load balancer) may set X-Forwarded-For.
  app.set("trust proxy", 1);
  app.use(
    helmet({
      contentSecurityPolicy: { directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] } },
      crossOriginResourcePolicy: { policy: "same-site" },
    }),
  );
  app.use(
    pinoHttp({
      logger: logger(),
      customProps: () => ({}),
      serializers: {
        req: (req: { method: string; url: string }) => ({
          method: req.method,
          url: req.url.split("?")[0],
        }),
      },
    }),
  );
  // CORS: only the web origin, with credentials. Everything else gets no CORS headers.
  app.use((req, res, next) => {
    const origin = req.get("origin");
    if (origin && env().WEB_ORIGIN.includes(origin)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Access-Control-Allow-Credentials", "true");
      res.setHeader("Vary", "Origin");
      if (req.method === "OPTIONS") {
        res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE");
        res.setHeader("Access-Control-Allow-Headers", "content-type,x-csrf-token");
        res.setHeader("Access-Control-Max-Age", "600");
        return res.status(204).end();
      }
    }
    next();
  });
  app.use(express.json({ limit: "100kb" }));
  app.use(cookieParser());

  // App and database. Used by the Docker health check and uptime monitors.
  const health: express.RequestHandler = async (_req, res) => {
    try {
      await db().$queryRaw`SELECT 1`;
      res.json({ ok: true, db: "up" });
    } catch {
      res.status(503).json({ ok: false, db: "down" });
    }
  };
  app.get("/health", health);

  // Only routes that try a password, code or invite count: session checks (/auth/me) happen on
  // every dashboard page and all come from the website's server.
  const authLimiter = rateLimit({
    windowMs: 10 * 60_000,
    // Tests hit the same routes hundreds of times; the rate-limit test turns limits back on.
    limit: env().NODE_ENV === "test" && !opts.rateLimits ? 1000 : env().AUTH_RATE_LIMIT,
    skip: (req) => req.method === "GET" && req.path === "/me",
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (_req, _res, next) => next(new AppError(429, "tooManyRequests")),
  });

  // Versioned REST API (docs/api.md).
  const v1 = express.Router();
  v1.get("/health", health);
  v1.use("/public", publicRouter({ rateLimits: opts.rateLimits }));
  v1.use("/auth", (req, res, next) =>
    req.path === "/logout" ? next() : authLimiter(req, res, next),
  );
  v1.use("/auth", loadSession, csrfGuard, authRouter());
  v1.use("/admin", loadSession, csrfGuard, adminRouter());
  app.use("/api/v1", v1);

  app.use((_req, _res, next) => next(new AppError(404, "notFound")));

  const onError: ErrorRequestHandler = (err, req, res, _next) => {
    if (err instanceof AppError) {
      res.status(err.status).json(errorBody(err.code, err.safeMessage, err.details));
      return;
    }
    if (err?.type === "entity.too.large") {
      res.status(413).json(errorBody("tooLarge", "The request is too large."));
      return;
    }
    if (err?.type === "entity.parse.failed") {
      res.status(400).json(errorBody("invalid", "The request body is not valid JSON."));
      return;
    }
    req.log?.error({ err }, "Unhandled error");
    // Never a stack trace or an internal message to the client.
    res.status(500).json(errorBody("serverError", "Something went wrong."));
  };
  app.use(onError);
  return app;
}
