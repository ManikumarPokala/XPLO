import { NextResponse } from "next/server";
import {
  clearSessionPlayerId,
  getSessionPlayerId,
  setSessionPlayerId,
} from "@/lib/session";
import {
  getPlayerById,
  getStorageMode,
  resetPlayerDemoData,
  savePlayerProfile,
} from "@/lib/db/store";
import { onboardingSchema, profileUpdateSchema } from "@/lib/validations/xplo";

export async function GET() {
  try {
    const playerId = await getSessionPlayerId();
    const player = playerId ? await getPlayerById(playerId) : null;
    return NextResponse.json({
      player,
      storageMode: getStorageMode(),
    });
  } catch (err) {
    console.error("GET /api/player failed:", err);
    return NextResponse.json(
      { error: "Unable to load player profile." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = onboardingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid profile input.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const existingId = await getSessionPlayerId();
    const player = await savePlayerProfile(parsed.data, existingId);
    await setSessionPlayerId(player.id);

    return NextResponse.json({
      player,
      storageMode: getStorageMode(),
    });
  } catch (err) {
    const code =
      typeof err === "object" && err !== null && "code" in err
        ? String((err as { code?: unknown }).code)
        : undefined;
    console.error("POST /api/player failed:", code ?? "unknown_error");
    if (code === "42P01") {
      return NextResponse.json(
        { error: "Database tables are not initialized yet. Please retry in a moment." },
        { status: 500 }
      );
    }
    return NextResponse.json(
      { error: "Unable to save player profile." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const playerId = await getSessionPlayerId();
    if (!playerId) {
      return NextResponse.json(
        { error: "No active demo player session." },
        { status: 401 }
      );
    }

    const existing = await getPlayerById(playerId);
    if (!existing) {
      return NextResponse.json({ error: "Player not found." }, { status: 404 });
    }

    const body = await request.json();
    const parsed = profileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid update payload." },
        { status: 400 }
      );
    }

    const updated = await savePlayerProfile(
      {
        name: parsed.data.name ?? existing.name,
        experienceLevel: parsed.data.experienceLevel ?? existing.experienceLevel,
        playingExperience: parsed.data.playingExperience ?? existing.playingExperience,
        learningGoals: parsed.data.learningGoals ?? existing.learningGoals,
        interests: parsed.data.interests ?? existing.interests,
        dailyLearningTime: parsed.data.dailyLearningTime ?? existing.dailyLearningTime,
        gameSlugs: parsed.data.gameSlugs ?? existing.games.map((g) => g.slug),
      },
      existing.id
    );

    return NextResponse.json({ player: updated, storageMode: getStorageMode() });
  } catch (err) {
    console.error("PATCH /api/player failed:", err);
    return NextResponse.json(
      { error: "Unable to update profile." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const playerId = await getSessionPlayerId();
    if (playerId) {
      await resetPlayerDemoData(playerId);
    }
    await clearSessionPlayerId();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/player failed:", err);
    return NextResponse.json(
      { error: "Unable to reset demo session." },
      { status: 500 }
    );
  }
}
