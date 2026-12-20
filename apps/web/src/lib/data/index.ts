import { env } from "@/env";
import { headers } from "next/headers";
import { createApiRepo } from "./api/api-repo";
import { createDemoRepo, createDemoStore } from "./demo/demo-repo";
import type { Repository } from "./repository";

export type * from "./repository";

// Kept on globalThis so dev hot reloads don't wipe bookings made in the demo.
const globalStore = globalThis as unknown as { __idrissiRepo?: Repository };

/** The repository for the configured DATA_SOURCE. Server-side only. */
export function getRepository(): Repository {
  if (!globalStore.__idrissiRepo && env.DATA_SOURCE === "api") {
    // env.ts refuses to start without API_URL in api mode.
    globalStore.__idrissiRepo = createApiRepo({
      baseUrl: env.API_URL ?? "",
      secret: env.API_SHARED_SECRET ?? "",
      clientIp: visitorIp,
    });
  }
  if (!globalStore.__idrissiRepo) {
    const fixedNow = env.DEMO_NOW ? new Date(env.DEMO_NOW) : null;
    globalStore.__idrissiRepo = createDemoRepo({
      store: createDemoStore(),
      ...(fixedNow ? { clock: () => fixedNow } : {}),
    });
  }
  return globalStore.__idrissiRepo;
}

/** The visitor's IP from the proxy headers, for the API's per-IP form limits. Undefined outside a request. */
async function visitorIp(): Promise<string | undefined> {
  try {
    const h = await headers();
    return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || undefined;
  } catch {
    return undefined;
  }
}
