import { cookies } from "next/headers";

const ORIGIN =
  process.env.NEXT_PUBLIC_APP_ORIGIN ?? "http://localhost:3000";

async function buildCookieHeader(): Promise<string> {
  const store = await cookies();

  const access = store.get("access_token")?.value;
  const refresh = store.get("refresh_token")?.value;

  const parts: string[] = [];
  if (access) parts.push(`access_token=${access}`);
  if (refresh) parts.push(`refresh_token=${refresh}`);

  return parts.join("; ");
}

async function refreshServerSide(): Promise<boolean> {
  const cookieHeader = await buildCookieHeader();

  const res = await fetch(`${ORIGIN}/api/auth/refresh`, {
    method: "POST",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookieHeader,
    },
  });

  return res.ok;
}

export async function serverFetchWithAuth(
  path: string,
  init: RequestInit & { retry?: boolean } = {},
): Promise<Response> {
  const cookieHeader = await buildCookieHeader();

  const res = await fetch(`${ORIGIN}${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      ...(init.headers ?? {}),
      Cookie: cookieHeader,
    },
  });

  if (res.status !== 401) return res;

  const alreadyRetried = init.retry === false;
  if (alreadyRetried) return res;

  const refreshed = await refreshServerSide();
  if (!refreshed) return res;

  const cookieHeader2 = await buildCookieHeader();

  return fetch(`${ORIGIN}${path}`, {
    ...init,
    retry: false,
    cache: "no-store",
    headers: {
      ...(init.headers ?? {}),
      Cookie: cookieHeader2,
    },
  } as RequestInit);
}

export async function getMeServerSide<T = unknown>(): Promise<T | null> {
  const res = await serverFetchWithAuth("/api/me", { method: "GET" });
  if (!res.ok) return null;
  return (await res.json()) as T;
}