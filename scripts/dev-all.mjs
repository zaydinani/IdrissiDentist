// `npm run dev`: the website and the API together, in one terminal, without an extra package.
// Each line is prefixed with its app; Ctrl+C stops both. If the API stops (no database yet),
// the website keeps running on demo data or shows its friendly "can't reach" states.
import { spawn } from "node:child_process";

const apps = [
  { name: "api", args: ["run", "dev", "-w", "apps/api"], colour: "\x1b[33m" },
  { name: "web", args: ["run", "dev", "-w", "apps/web"], colour: "\x1b[36m" },
];
const children = apps.map(({ name, args, colour }) => {
  const child = spawn("npm", args, { shell: true, env: process.env });
  const tag = `${colour}[${name}]\x1b[0m `;
  const pipe = (stream, out) =>
    stream.on("data", (chunk) => {
      for (const line of chunk.toString().split(/\r?\n/)) if (line) out.write(tag + line + "\n");
    });
  pipe(child.stdout, process.stdout);
  pipe(child.stderr, process.stderr);
  child.on("exit", (code) => process.stdout.write(`${tag}stopped (${code ?? "signal"})\n`));
  return child;
});
const stop = () => {
  for (const c of children) c.kill();
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
