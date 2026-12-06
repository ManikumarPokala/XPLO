import { NextResponse } from "next/server";
import { getSessionPlayerId } from "@/lib/session";
import {
  getPlayerById,
  getResearchSources,
  listGames,
  saveResearchSources,
} from "@/lib/db/store";
import { researchRequestSchema } from "@/lib/validations/xplo";
import { discoverGamingResources } from "@/lib/tinyfish/research";

export async function GET() {
  try {
    const playerId = await getSessionPlayerId();
    if (!playerId) {
      return NextResponse.json({ sources: [] });
    }
    const sources = await getResearchSources(playerId);
    return NextResponse.json({ sources });
  } catch (err) {
    console.error("GET /api/research failed:", err);
    return NextResponse.json(
      { error: "Unable to load saved research sources." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const playerId = await getSessionPlayerId();
    const player = playerId ? await getPlayerById(playerId) : null;

    const body = await request.json();
    const parsed = researchRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid research query." },
        { status: 400 }
      );
    }

    const allGames = await listGames();
    const selectedGame = parsed.data.gameSlug
      ? allGames.find((g) => g.slug === parsed.data.gameSlug)
      : undefined;

    const result = await discoverGamingResources({
      query: parsed.data.query,
      gameName: selectedGame?.name,
      player,
      summarizeWithAi: parsed.data.summarizeWithAi,
    });

    if (player && result.mode === "live_tinyfish" && result.sources.length > 0) {
      await saveResearchSources(
        player.id,
        result.sources.map((s) => ({
          gameId: selectedGame?.id ?? null,
          title: s.title,
          sourceUrl: s.sourceUrl,
          summary: s.snippet,
        }))
      );
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error("POST /api/research failed:", err);
    return NextResponse.json(
      { error: "Unable to run TinyFish gaming research." },
      { status: 500 }
    );
  }
}
