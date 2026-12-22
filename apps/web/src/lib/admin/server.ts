import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { StaffUser } from "@template-dental/shared/schemas/admin";
import type { Locale } from "@/brand.config";

/** apps/api address for server-side calls (the browser uses the /api rewrites instead). */
export const apiBase = `${(process.env.API_URL ?? "http://127.0.0.1:4000").replace(/\/$/, "")}/api/v1`;

export class ApiUnavailableError extends Error {}

/** GET from the API as the signed-in staff member (their cookies are forwarded). */
export async function serverGet<T>(path: string): Promise<{ status: number; data: T | null }> {
  const jar = await cookies();
  let res: Response;
  try {
    res = await fetch(`${apiBase}${path}`, {
      headers: { cookie: jar.toString(), accept: "application/json" },
      cache: "no-store",
    });
  } catch {
    throw new ApiUnavailableError("The clinic server is not reachable.");
  }
  const data = res.ok ? ((await res.json()) as T) : null;
  return { status: res.status, data };
}

export interface MeResponse {
  user: StaffUser | null;
  stage: "password" | "setup" | "full" | null;
}

export async function getMe(): Promise<MeResponse> {
  const { data } = await serverGet<MeResponse>("/auth/me");
  return data ?? { user: null, stage: null };
}

/** Desk pages: a full session or back to sign-in (setup stage goes to 2FA setup). */
export async function requireStaff(locale: Locale): Promise<StaffUser> {
  const me = await getMe();
  if (me.user && me.stage === "full") return me.user;
  if (me.user && me.stage === "setup") redirect(`/${locale}/admin/first-login?step=2`);
  redirect(`/${locale}/admin/login`);
}
