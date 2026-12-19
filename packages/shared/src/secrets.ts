/** Rejects short or low-variety secrets so a production deploy cannot run on "changeme". */
export function isStrongSecret(value: string): boolean {
  if (value.length < 32) return false;
  const unique = new Set(value).size;
  const banned = /(changeme|secret|password|example|test|1234|qwerty|demo|dev_only)/i;
  return unique >= 12 && !banned.test(value);
}
