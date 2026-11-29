const CACHE_MS = 10 * 60 * 1000;

/** Reads a fresh cached GitHub response, or undefined if missing/stale. */
export function readGitHubCache<T>(key: string): T | undefined {
  try {
    const raw = sessionStorage.getItem(key);
    if (raw) {
      const { at, data } = JSON.parse(raw) as { at: number; data: T };
      if (Date.now() - at < CACHE_MS) return data;
    }
  } catch {
    /* ignore unreadable cache */
  }
  return undefined;
}

/** Fetches a GitHub REST endpoint and caches the (transformed) result for 10 minutes. */
export async function fetchGitHub<Raw, T>(
  path: string,
  key: string,
  transform: (raw: Raw) => T,
  signal: AbortSignal,
): Promise<T> {
  const res = await fetch(`https://api.github.com${path}`, {
    signal,
    headers: { Accept: 'application/vnd.github+json' },
  });
  if (!res.ok) throw new Error(`GitHub responded ${res.status}`);
  const data = transform((await res.json()) as Raw);
  try {
    sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), data }));
  } catch {
    /* storage may be unavailable */
  }
  return data;
}

export const isAbort = (err: unknown) => (err as Error)?.name === 'AbortError';
