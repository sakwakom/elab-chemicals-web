/** Safe client-side fetch JSON parser that never hides non-JSON/HTML errors. */
export async function safeFetchJson<T extends { ok: boolean; error?: string }>(
  url: string,
  init?: RequestInit
): Promise<{ ok: true; data: T } | { ok: false; error: string; status: number }> {
  try {
    const res = await fetch(url, init);
    const ct = res.headers.get("content-type") ?? "";
    if (!ct.includes("application/json")) {
      return {
        ok: false,
        status: res.status,
        error: `Server returned HTTP ${res.status} (non-JSON). Please reload and try again.`,
      };
    }
    const json = (await res.json()) as T;
    if (!res.ok || !json.ok) {
      return {
        ok: false,
        status: res.status,
        error: json.error ?? `Request failed (HTTP ${res.status}).`,
      };
    }
    return { ok: true, data: json };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      error: err instanceof Error ? err.message : "Network connection error.",
    };
  }
}