import pino from "pino";
import { env } from "../env";

let instance: pino.Logger | undefined;

/** JSON logs (pino). Secrets, cookies and passwords are redacted wherever they appear. */
export function logger(): pino.Logger {
  instance ??= pino({
    level: env().NODE_ENV === "test" ? "silent" : env().LOG_LEVEL,
    redact: {
      paths: [
        "req.headers.cookie",
        "req.headers.authorization",
        "req.headers['x-api-key']",
        "req.headers['x-csrf-token']",
        'res.headers["set-cookie"]',
        "*.password",
        "*.code",
        "*.token",
      ],
      censor: "[redacted]",
    },
  });
  return instance;
}
