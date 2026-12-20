import type { Metadata } from "next";
import { connection } from "next/server";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Hidden kit page that always fails, so the 500 page can be reviewed and tested. */
export default async function ErrorDemo(): Promise<never> {
  await connection();
  throw new Error("Kit: the 500 page demo");
}
