// The site prerenders pages from the API at build time, so wait until it answers.
const url = process.argv[2];
for (let i = 0; i < 120; i++) {
  try {
    if ((await fetch(url)).ok) process.exit(0);
  } catch {}
  await new Promise((r) => setTimeout(r, 1000));
}
console.error(`API at ${url} did not start`);
process.exit(1);
