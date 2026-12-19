import { runJobs } from "../src/jobs";
import { db } from "../src/lib/core";

runJobs()
  .then((report) => {
    console.log("Jobs done:", JSON.stringify(report));
  })
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => db().$disconnect());
