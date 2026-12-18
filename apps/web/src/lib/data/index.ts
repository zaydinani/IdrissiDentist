import { env } from "@/env";
import { createDemoRepo, createDemoStore } from "./demo/demo-repo";
import type { Repository } from "./repository";

export type * from "./repository";

// Kept on globalThis so dev hot reloads don't wipe bookings made in the demo.
const globalStore = globalThis as unknown as { __idrissiRepo?: Repository };

/** The repository for the configured DATA_SOURCE. Server-side only. */
export function getRepository(): Repository {
  if (env.DATA_SOURCE === "api") {
    throw new Error("DATA_SOURCE=api is not implemented yet (apps/api comes in a later phase).");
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
