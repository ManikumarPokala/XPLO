import { NextResponse } from "next/server";
import { getSessionPlayerId } from "@/lib/session";
import {
  getActiveLearningPlan,
  getPlayerById,
  replacePlayerQuestsFromPlan,
  saveLearningPlan,
  syncStarterQuestsForPlayer,
  toggleRoadmapDay,
} from "@/lib/db/store";
import { generatePersonalizedRoadmap } from "@/lib/ai/deepseek";
import { roadmapDayProgressSchema } from "@/lib/validations/xplo";

export async function GET() {
  try {
    const playerId = await getSessionPlayerId();
    if (!playerId) {
      return NextResponse.json({ plan: null });
    }
    const plan = await getActiveLearningPlan(playerId);
    return NextResponse.json({ plan });
  } catch (err) {
    console.error("GET /api/learning/roadmap failed:", err);
    return NextResponse.json(
      { error: "Unable to load roadmap." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const playerId = await getSessionPlayerId();
    if (!playerId) {
      return NextResponse.json(
        { error: "Please complete onboarding first." },
        { status: 401 }
      );
    }

    const player = await getPlayerById(playerId);
    if (!player) {
      return NextResponse.json({ error: "Player profile not found." }, { status: 404 });
    }

    let forceRegenerate = false;
    try {
      const body = await request.json();
      forceRegenerate = Boolean(body?.forceRegenerate);
    } catch {
      // Optional body
    }

    const existing = await getActiveLearningPlan(playerId);
    if (existing && !forceRegenerate) {
      await syncStarterQuestsForPlayer(player, existing);
      return NextResponse.json({
        plan: existing,
        usedFallback: existing.planData.source === "fallback",
      });
    }

    const generated = await generatePersonalizedRoadmap(player);
    const primaryGameId = player.games[0]?.id ?? null;
    const saved = await saveLearningPlan(player.id, generated.planData, primaryGameId);

    if (forceRegenerate) {
      await replacePlayerQuestsFromPlan(player, saved);
    } else {
      await syncStarterQuestsForPlayer(player, saved);
    }

    return NextResponse.json({
      plan: saved,
      usedFallback: generated.usedFallback,
      reason: generated.reason,
    });
  } catch (err) {
    console.error("POST /api/learning/roadmap failed:", err);
    return NextResponse.json(
      { error: "Unable to generate learning roadmap." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const playerId = await getSessionPlayerId();
    if (!playerId) {
      return NextResponse.json(
        { error: "No active player session." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = roadmapDayProgressSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid roadmap update." },
        { status: 400 }
      );
    }

    const updated = await toggleRoadmapDay(
      playerId,
      parsed.data.planId,
      parsed.data.day,
      parsed.data.completed
    );

    if (!updated) {
      return NextResponse.json({ error: "Roadmap not found." }, { status: 404 });
    }

    return NextResponse.json({ plan: updated });
  } catch (err) {
    console.error("PATCH /api/learning/roadmap failed:", err);
    return NextResponse.json(
      { error: "Unable to update roadmap progress." },
      { status: 500 }
    );
  }
}
