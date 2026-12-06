"use client";

import { useState } from "react";
import {
  BookMarked,
  Compass,
  ExternalLink,
  Globe,
  Loader2,
  Search,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { XploMascot } from "@/components/mascot/XploMascot";
import type { GameRecord, ResearchSourceRecord } from "@/types/xplo";

interface DiscoverClientProps {
  games: GameRecord[];
  initialSavedSources: ResearchSourceRecord[];
  tinyfishConfigured: boolean;
}

const SUGGESTED_QUERIES = [
  { gameSlug: "valorant", query: "Valorant crosshair placement and peek timing guide" },
  { gameSlug: "bgmi", query: "BGMI sensitivity settings and recoil tips" },
  { gameSlug: "fortnite", query: "Fortnite piece control practice map guide" },
  { gameSlug: "minecraft", query: "Minecraft redstone beginner contraptions guide" },
];

export function DiscoverClient({
  games,
  initialSavedSources,
  tinyfishConfigured,
}: DiscoverClientProps) {
  const [query, setQuery] = useState("");
  const [gameSlug, setGameSlug] = useState<string>("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sources, setSources] = useState<
    Array<{
      title: string;
      sourceUrl: string;
      snippet: string;
      siteName?: string;
      publishedDate?: string;
    }>
  >([]);
  const [aiSummary, setAiSummary] = useState<{
    overview: string;
    keyTakeaways: string[];
  } | null>(null);
  const [savedSources, setSavedSources] =
    useState<ResearchSourceRecord[]>(initialSavedSources);

  const runSearch = async (searchQuery: string, slugOverride?: string) => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 3) {
      setError("Enter at least 3 characters to search gaming resources.");
      return;
    }

    setLoading(true);
    setError(null);
    setSources([]);
    setAiSummary(null);

    const activeSlug = slugOverride ?? gameSlug;

    try {
      const res = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: trimmed,
          gameSlug: activeSlug === "all" ? undefined : activeSlug,
          summarizeWithAi: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to search external gaming resources.");
        return;
      }

      if (data.mode !== "live_tinyfish") {
        setError(data.error ?? "TinyFish search is unavailable.");
        return;
      }

      setSources(data.sources ?? []);
      setAiSummary(data.aiSummary ?? null);

      const savedRes = await fetch("/api/research");
      if (savedRes.ok) {
        const savedData = await savedRes.json();
        setSavedSources(savedData.sources ?? []);
      }
    } catch {
      setError("Network error while contacting TinyFish Discover.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#121622] p-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant="cyan">
              <Compass className="h-3 w-3" />
              XPLO Discover • TinyFish Search
            </Badge>
            {!tinyfishConfigured && (
              <Badge variant="warning">Requires TINYFISH_API_KEY</Badge>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            External Gaming Resource Discovery
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">
            Search live external guides, patch notes, and strategy writeups with
            verified source links—kept cleanly separate from AI summaries.
          </p>
        </div>
        <XploMascot state={loading ? "thinking" : "starEyes"} size="medium" />
      </div>

      {/* Search Form */}
      <Card>
        <CardContent className="p-6 space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runSearch(query);
            }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <select
              aria-label="Filter game for research"
              value={gameSlug}
              onChange={(e) => setGameSlug(e.target.value)}
              className="h-10 rounded-xl border border-white/12 bg-[#0D101A] px-3 text-sm text-slate-200 focus-visible:outline-none focus-visible:border-[#22D3EE]"
            >
              <option value="all">All Games</option>
              {games.map((g) => (
                <option key={g.slug} value={g.slug}>
                  {g.name}
                </option>
              ))}
            </select>

            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search current guides, patch notes, lineups, or mechanics..."
                className="pl-9"
              />
            </div>

            <Button type="submit" variant="cyan" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Searching...
                </>
              ) : (
                <>
                  <Compass className="h-4 w-4" />
                  Search Web
                </>
              )}
            </Button>
          </form>

          <div className="flex flex-wrap gap-2">
            {SUGGESTED_QUERIES.map((sq) => (
              <button
                key={sq.query}
                type="button"
                disabled={loading}
                onClick={() => {
                  setQuery(sq.query);
                  setGameSlug(sq.gameSlug);
                  runSearch(sq.query, sq.gameSlug);
                }}
                className="rounded-xl border border-white/10 bg-[#0D101A] px-3 py-1.5 text-xs text-slate-300 hover:border-[#22D3EE]/50 hover:text-white cursor-pointer"
              >
                {sq.query}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200"
        >
          {error}
        </div>
      )}

      {/* AI Synthesis (kept strictly separate from raw retrieved links) */}
      {aiSummary && (
        <Card className="border-[#8B5CF6]/35 bg-[#141928]">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#22D3EE]" />
              <CardTitle className="text-base">
                XPLO AI Summary of Retrieved Sources
              </CardTitle>
            </div>
            <CardDescription>{aiSummary.overview}</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-1.5 text-sm text-slate-200 list-disc pl-5">
              {aiSummary.keyTakeaways.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Live Retrieved Sources */}
      {sources.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">
            Retrieved External Sources ({sources.length})
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {sources.map((src) => (
              <Card key={src.sourceUrl} className="hover:border-[#22D3EE]/45 transition-colors">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Globe className="h-3.5 w-3.5 text-[#22D3EE]" />
                      {src.siteName || new URL(src.sourceUrl).hostname}
                    </span>
                    {src.publishedDate && <span>{src.publishedDate}</span>}
                  </div>
                  <CardTitle className="text-base">{src.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <CardDescription className="text-xs">{src.snippet}</CardDescription>
                  <a
                    href={src.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#22D3EE] hover:underline break-all"
                  >
                    Open Source <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Saved Research History */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <BookMarked className="h-4 w-4 text-purple-300" />
          <h2 className="text-lg font-bold text-white">Saved Research History</h2>
        </div>
        {savedSources.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-sm text-slate-400">
              No external resources saved yet. Run a search above when{" "}
              <code className="text-slate-200">TINYFISH_API_KEY</code> is configured to
              save verified links to your profile.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3">
            {savedSources.slice(0, 8).map((s) => (
              <Card key={s.id}>
                <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4">
                  <div className="space-y-1">
                    <div className="text-sm font-medium text-white">{s.title}</div>
                    <p className="text-xs text-slate-400 line-clamp-2">{s.summary}</p>
                  </div>
                  <a
                    href={s.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#22D3EE] hover:underline shrink-0"
                  >
                    Visit <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
