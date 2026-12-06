import { NextResponse } from "next/server";
import { listGames } from "@/lib/db/store";
import { SEED_GAMES } from "@/lib/db/seed-data";

export async function GET() {
  try {
    const dbGames = await listGames();
    const metaBySlug = new Map(SEED_GAMES.map((g) => [g.slug, g]));
    const enriched = dbGames.map((g) => ({
      ...g,
      isPrimary: metaBySlug.get(g.slug)?.isPrimary ?? false,
      genre: metaBySlug.get(g.slug)?.genre ?? "Gaming",
    }));
    return NextResponse.json({ games: enriched });
  } catch (err) {
    console.error("GET /api/games failed:", err);
    return NextResponse.json(
      { error: "Unable to load games." },
      { status: 500 }
    );
  }
}
