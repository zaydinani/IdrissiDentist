import { createApp } from "./app";
import { env } from "./env";
import { db } from "./lib/core";
import { logger } from "./lib/logger";

const app = createApp();
const port = env().PORT;
const server = app.listen(port, () => {
  logger().info({ port }, "Clinic API listening");
});

function shutdown() {
  server.close(() => {
    void db()
      .$disconnect()
      .finally(() => process.exit(0));
  });
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
