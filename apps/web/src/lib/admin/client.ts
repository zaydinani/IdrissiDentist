"use client";

import { useCallback, useEffect, useState } from "react";
import { useLocale } from "next-intl";

export interface ApiResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  /** API error key ("overlap", "badCsrf"…), or "network" when the server didn't answer. */
  error: string | null;
  fields?: Record<string, string>;
}

function csrfToken(): string {
  const match = document.cookie.match(/(?:^|;\s*)idr_csrf=([^;]+)/);
  return match ? decodeURIComponent(match[1] ?? "") : "";
}

/**
 * Calls apps/api through the same-origin /api rewrite. Writes carry the CSRF token from the
 * readable cookie; the session cookie itself is httpOnly and never touched here.
 */
export async function api<T = unknown>(
  path: string,
  init: { method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"; body?: unknown } = {},
): Promise<ApiResult<T>> {
  const method = init.method ?? "GET";
  try {
    const res = await fetch(`/api${path}`, {
      method,
      credentials: "same-origin",
      cache: "no-store",
      headers: {
        accept: "application/json",
        ...(method === "GET"
          ? {}
          : { "content-type": "application/json", "x-csrf-token": csrfToken() }),
      },
      ...(init.body === undefined ? {} : { body: JSON.stringify(init.body) }),
    });
    const isJson = res.headers.get("content-type")?.includes("json");
    const payload = isJson ? ((await res.json()) as Record<string, unknown>) : null;
    if (res.ok) return { ok: true, status: res.status, data: payload as T, error: null };
    // Errors: { error: { code, message, fields?, ...details } }. Details (attemptsLeft,
    // clashing visits…) are handed to the screen as data.
    const err = (payload?.error ?? null) as Record<string, unknown> | null;
    return {
      ok: false,
      status: res.status,
      data: err as T,
      error: typeof err?.code === "string" ? err.code : `http${res.status}`,
      ...(err?.fields ? { fields: err.fields as Record<string, string> } : {}),
    };
  } catch {
    return { ok: false, status: 0, data: null, error: "network" };
  }
}

/** Adds ?locale= so the API returns service names in the dashboard language. */
export function withLocale(path: string, locale: string) {
  return `${path}${path.includes("?") ? "&" : "?"}locale=${locale}`;
}

export interface AdminData<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  status: number;
  reload: () => Promise<void>;
  setData: (next: T) => void;
}

/**
 * Loads one API resource for a screen. Optional polling pauses while the tab is hidden and
 * refreshes as soon as the tab comes back.
 */
export function useAdminData<T>(path: string | null, opts: { pollMs?: number } = {}): AdminData<T> {
  const locale = useLocale();
  const key = path ? withLocale(path, locale) : null;
  // Data is kept per request key: while a new key loads, the last data stays on screen (no
  // skeleton flash on refresh) and "loading" is simply "the data on screen isn't for this key".
  const [state, setState] = useState<{
    key: string | null;
    data: T | null;
    error: string | null;
    status: number;
  }>({
    key: null,
    data: null,
    error: null,
    status: 0,
  });

  const apply = useCallback(
    (forKey: string, res: ApiResult<T>) => {
      if (res.status === 401) hardNavigate(`/${locale}/admin/login`);
      setState((prev) =>
        res.ok
          ? { key: forKey, data: res.data, error: null, status: res.status }
          : { key: forKey, data: prev.data, error: res.error, status: res.status },
      );
    },
    [locale],
  );

  const load = useCallback(async () => {
    if (!key) return;
    apply(key, await api<T>(key));
  }, [key, apply]);

  useEffect(() => {
    if (!key) return;
    let live = true;
    void api<T>(key).then((res) => {
      if (live) apply(key, res);
    });
    return () => {
      live = false;
    };
  }, [key, apply]);

  const setData = useCallback((next: T) => setState((prev) => ({ ...prev, data: next })), []);
  const loading = key !== null && state.key !== key;

  useEffect(() => {
    if (!opts.pollMs) return;
    let timer: ReturnType<typeof setInterval> | null = null;
    const start = () => {
      if (timer === null) timer = setInterval(() => void load(), opts.pollMs);
    };
    const stop = () => {
      if (timer !== null) clearInterval(timer);
      timer = null;
    };
    const onVisibility = () => {
      if (document.hidden) stop();
      else {
        void load();
        start();
      }
    };
    if (!document.hidden) start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [load, opts.pollMs]);

  return {
    data: state.data,
    loading,
    error: state.error,
    status: state.status,
    reload: load,
    setData,
  };
}

/**
 * Full page load (not a client-side route change) after sign-in, sign-out or an expired
 * session: server components must re-read the session cookie and all client state is dropped.
 */
export function hardNavigate(path: string) {
  window.location.assign(path);
}
