type FetchWithAuthInit = RequestInit & {
  retry?: boolean;
};

async function refresh(): Promise<boolean> {
  const res = await fetch("/api/auth/refresh", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  });

  return res.ok;
}

export async function fetchWithAuth(
  input: RequestInfo | URL,
  init: FetchWithAuthInit = {},
): Promise<Response> {
  const res = await fetch(input, {
    ...init,
    credentials: "include",
  });

  if (res.status !== 401) return res;

  // 401 → refresh → 1回だけリトライ
  const alreadyRetried = init.retry === false;
  if (alreadyRetried) return res;

  const refreshed = await refresh();
  if (!refreshed) return res;

  return fetch(input, {
    ...init,
    retry: false,
    credentials: "include",
  } as RequestInit);
}