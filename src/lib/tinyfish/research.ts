import { searchTinyFish, isTinyFishConfigured } from "./client";
import { callDeepSeekJson, isDeepSeekConfigured } from "@/lib/ai/deepseek";
import { z } from "zod";
import type { PlayerRecord } from "@/types/xplo";

const researchSummarySchema = z.object({
  overview: z.string().min(10),
  keyTakeaways: z.array(z.string()).min(1).max(5),
});

export interface DiscoverResearchResult {
  mode: "live_tinyfish" | "error" | "not_configured";
  error?: string;
  sources: Array<{
    title: string;
    sourceUrl: string;
    snippet: string;
    siteName?: string;
    publishedDate?: string;
  }>;
  aiSummary?: {
    overview: string;
    keyTakeaways: string[];
  };
}

export async function discoverGamingResources(params: {
  query: string;
  gameName?: string;
  player?: PlayerRecord | null;
  summarizeWithAi?: boolean;
}): Promise<DiscoverResearchResult> {
  if (!isTinyFishConfigured()) {
    return {
      mode: "not_configured",
      error:
        "TinyFish live web search requires TINYFISH_API_KEY. Add it to .env.local to fetch real-time external guides and patch resources.",
      sources: [],
    };
  }

  const fullQuery = params.gameName
    ? `${params.gameName} ${params.query} guide`
    : `${params.query} gaming guide`;

  const searchRes = await searchTinyFish({
    query: fullQuery,
    purpose: "Find accurate educational gaming guides and official strategy resources",
  });

  if (!searchRes.ok) {
    return {
      mode: "error",
      error: searchRes.error,
      sources: [],
    };
  }

  const sources = searchRes.results.map((r) => ({
    title: r.title,
    sourceUrl: r.url,
    snippet: r.snippet || "Retrieved external resource.",
    siteName: r.site_name,
    publishedDate: r.published_date,
  }));

  let aiSummary: DiscoverResearchResult["aiSummary"];
  if (params.summarizeWithAi && sources.length > 0 && isDeepSeekConfigured()) {
    const contextLines = sources
      .map((s, idx) => `[${idx + 1}] ${s.title} (${s.sourceUrl}): ${s.snippet}`)
      .join("\n");

    const aiRes = await callDeepSeekJson({
      messages: [
        {
          role: "system",
          content: `You are XPLO, an AI Gaming Mentor summarizing retrieved web resources.
Return valid JSON only matching:
{
  "overview": "2-3 sentence synthesis grounded strictly in the provided sources.",
  "keyTakeaways": ["Actionable takeaway 1", "Actionable takeaway 2", "Actionable takeaway 3"]
}`,
        },
        {
          role: "user",
          content: `Player level: ${params.player?.experienceLevel ?? "All levels"}\nQuery: ${params.query}\n\nRetrieved sources:\n${contextLines}`,
        },
      ],
      schema: researchSummarySchema,
      maxTokens: 600,
      temperature: 0.4,
    });

    if (aiRes.ok) {
      aiSummary = aiRes.data;
    }
  }

  return {
    mode: "live_tinyfish",
    sources,
    aiSummary,
  };
}
