import { tinySearchResponseSchema, type TinySearchResult } from "./schemas";

const TINYFISH_SEARCH_URL = "https://api.search.tinyfish.ai";

export function isTinyFishConfigured(): boolean {
  return Boolean(
    process.env.TINYFISH_API_KEY && process.env.TINYFISH_API_KEY.trim().length > 0
  );
}

export async function searchTinyFish(params: {
  query: string;
  purpose?: string;
  language?: string;
  timeoutMs?: number;
}): Promise<
  | { ok: true; results: TinySearchResult[] }
  | { ok: false; error: string; notConfigured?: boolean }
> {
  const apiKey = process.env.TINYFISH_API_KEY?.trim();
  if (!apiKey) {
    return {
      ok: false,
      notConfigured: true,
      error: "TINYFISH_API_KEY is not configured.",
    };
  }

  const url = new URL(TINYFISH_SEARCH_URL);
  url.searchParams.set("query", params.query);
  if (params.purpose) {
    url.searchParams.set("purpose", params.purpose);
  }
  url.searchParams.set("language", params.language ?? "en");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), params.timeoutMs ?? 15000);

  try {
    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        "X-API-Key": apiKey,
        Accept: "application/json",
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        return { ok: false, error: "TinyFish API authentication failed." };
      }
      if (response.status === 429) {
        return { ok: false, error: "TinyFish search rate limit reached. Try again soon." };
      }
      return {
        ok: false,
        error: `TinyFish search returned status ${response.status}.`,
      };
    }

    const raw = await response.json();
    const parsed = tinySearchResponseSchema.safeParse(raw);
    if (!parsed.success) {
      return {
        ok: false,
        error: "TinyFish returned an unexpected search response format.",
      };
    }

    return { ok: true, results: parsed.data.results.slice(0, 6) };
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      return { ok: false, error: "TinyFish search timed out." };
    }
    return { ok: false, error: "Unable to reach TinyFish Search API." };
  } finally {
    clearTimeout(timer);
  }
}
