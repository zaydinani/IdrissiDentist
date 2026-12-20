/** Helpers for reading dashboard filters from Next search params (server side). */
export type SearchParamsRecord = Record<string, string | string[] | undefined>;

export function one(q: SearchParamsRecord, key: string): string | undefined {
  const v = q[key];
  return Array.isArray(v) ? v[0] : v;
}

export function isoDate(v: string | undefined): string | undefined {
  return v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : undefined;
}

/** End of the current month, or of the next one when fewer than 7 days remain. */
export function defaultRangeEnd(today: string): string {
  const [y, m, d] = today.split("-").map(Number) as [number, number, number];
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const month = last - d < 7 ? m + 1 : m;
  const end = new Date(Date.UTC(y, month, 0));
  return end.toISOString().slice(0, 10);
}
