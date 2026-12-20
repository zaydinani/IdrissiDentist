/**
 * Starts the local Postgres 16 used by development and the API tests.
 * 1. Docker Compose (docker-compose.yml at the repo root) when the Docker engine runs.
 * 2. Otherwise the same Postgres 16 from the `embedded-postgres` dev package, started with
 *    pg_ctl on the same port and credentials (data in apps/api/.pgdata, git-ignored).
 * Both create the databases `idrissi` (dev), `idrissi_test` (API tests) and `idrissi_e2e`
 * (dashboard browser tests).
 */
import { execFileSync, spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const apiRoot = path.resolve(here, "..");
const repoRoot = path.resolve(apiRoot, "../..");
export const PG = { user: "idrissi", password: "idrissi_dev", port: 5433 };

function dockerRuns() {
  const r = spawnSync("docker", ["info", "--format", "{{.ServerVersion}}"], { encoding: "utf8" });
  return r.status === 0 && /\d/.test(r.stdout);
}

async function ensureDatabases() {
  const { default: pg } = await import("pg");
  for (let attempt = 0; attempt < 120; attempt++) {
    const client = new pg.Client({ ...PG, host: "127.0.0.1", database: "postgres" });
    try {
      await client.connect();
      for (const db of ["idrissi", "idrissi_test", "idrissi_e2e"]) {
        const found = await client.query("SELECT 1 FROM pg_database WHERE datname = $1", [db]);
        if (found.rowCount === 0) await client.query(`CREATE DATABASE ${db} OWNER ${PG.user}`);
      }
      await client.end();
      return;
    } catch {
      await client.end().catch(() => {});
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
  throw new Error("Postgres did not accept connections on port " + PG.port);
}

function embeddedBinDir() {
  const pkg = `@embedded-postgres/${os.platform() === "win32" ? "windows" : os.platform()}-${os.arch()}`;
  const candidates = [
    path.join(repoRoot, "node_modules", pkg, "native"),
    path.join(apiRoot, "node_modules", pkg, "native"),
  ];
  const dir = candidates.find((d) => fs.existsSync(d));
  if (!dir)
    throw new Error(`No Docker engine and no ${pkg} binaries: run npm install, or start Docker.`);
  const bin = fs.existsSync(path.join(dir, "bin", "pg_ctl" + exe())) ? path.join(dir, "bin") : dir;
  return bin;
}
const exe = () => (os.platform() === "win32" ? ".exe" : "");

function startEmbedded() {
  const bin = embeddedBinDir();
  const data = path.join(apiRoot, ".pgdata");
  if (!fs.existsSync(path.join(data, "PG_VERSION"))) {
    fs.mkdirSync(data, { recursive: true });
    const pwfile = path.join(os.tmpdir(), `idrissi-pw-${process.pid}`);
    fs.writeFileSync(pwfile, PG.password);
    execFileSync(
      path.join(bin, "initdb" + exe()),
      [
        "-D",
        data,
        "-U",
        PG.user,
        "--pwfile",
        pwfile,
        "--auth=scram-sha-256",
        "-E",
        "UTF8",
        "--locale=C",
      ],
      { stdio: "inherit" },
    );
    fs.rmSync(pwfile);
  }
  const status = spawnSync(path.join(bin, "pg_ctl" + exe()), ["status", "-D", data], {
    encoding: "utf8",
  });
  if (status.status === 0) {
    console.log("Postgres (embedded) already running on port", PG.port);
    return;
  }
  // Detached with no inherited handles: on Windows an inherited stdout keeps this script alive
  // as long as the server runs.
  const child = spawn(
    path.join(bin, "pg_ctl" + exe()),
    [
      "start",
      "-D",
      data,
      "-l",
      path.join(data, "server.log"),
      "-o",
      `-p ${PG.port} -c listen_addresses=127.0.0.1`,
    ],
    { detached: true, stdio: "ignore", windowsHide: true },
  );
  child.unref();
  console.log("Postgres (embedded) started on port", PG.port);
}

if (process.argv[2] === "--stop") {
  if (dockerRuns())
    execFileSync("docker", ["compose", "stop", "db"], { cwd: repoRoot, stdio: "inherit" });
  else {
    const data = path.join(apiRoot, ".pgdata");
    if (fs.existsSync(data))
      spawnSync(path.join(embeddedBinDir(), "pg_ctl" + exe()), ["stop", "-D", data, "-m", "fast"], {
        stdio: "inherit",
      });
  }
} else {
  if (dockerRuns()) {
    execFileSync("docker", ["compose", "up", "-d", "--wait", "db"], {
      cwd: repoRoot,
      stdio: "inherit",
    });
  } else {
    console.log("Docker engine not running: using the embedded Postgres 16 fallback.");
    startEmbedded();
  }
  await ensureDatabases();
  console.log("Databases ready: idrissi, idrissi_test (port " + PG.port + ")");
}
