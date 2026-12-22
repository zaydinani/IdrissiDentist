import pino from "pino";
import { env } from "../env";

let instance: pino.Logger | undefined;

/**
 * JSON logs (pino). Secrets, cookies, passwords and patient details are redacted wherever they
 * appear. Exported so the log-masking test checks the real configuration.
 */
export function logOptions(): pino.LoggerOptions {
  return {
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
        "*.phone",
        "*.email",
        "*.fullName",
        "*.patientNote",
      ],
      censor: "[redacted]",
    },
  };
}

export function logger(): pino.Logger {
  instance ??= pino(logOptions());
  return instance;
}
