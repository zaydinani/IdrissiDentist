import { JOB_NAMES, runJobs, type JobName } from "../src/jobs";
import { db } from "../src/lib/core";

// `npm run jobs` runs all three; `npm run jobs -- outbox` (or reminders, retention) runs one.
const asked = process.argv.slice(2).filter((a): a is JobName => JOB_NAMES.includes(a as JobName));

runJobs(asked.length > 0 ? asked : JOB_NAMES)
  .then((report) => {
    console.log("Jobs done:", JSON.stringify(report));
  })
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => db().$disconnect());
