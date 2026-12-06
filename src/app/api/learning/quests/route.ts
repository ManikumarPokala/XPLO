import { NextResponse } from "next/server";
import { getSessionPlayerId } from "@/lib/session";
import {
  getActiveLearningPlan,
  getPlayerById,
  getQuests,
  syncStarterQuestsForPlayer,
  updateQuestStatus,
} from "@/lib/db/store";
import { questStatusUpdateSchema } from "@/lib/validations/xplo";

export async function GET() {
  try {
    const playerId = await getSessionPlayerId();
    if (!playerId) {
      return NextResponse.json({ quests: [] });
    }

    let quests = await getQuests(playerId);
    if (quests.length === 0) {
      const player = await getPlayerById(playerId);
      const plan = await getActiveLearningPlan(playerId);
      if (player && plan) {
        quests = await syncStarterQuestsForPlayer(player, plan);
      }
    }

    return NextResponse.json({ quests });
  } catch (err) {
    console.error("GET /api/learning/quests failed:", err);
    return NextResponse.json(
      { error: "Unable to load quests." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const playerId = await getSessionPlayerId();
    if (!playerId) {
      return NextResponse.json(
        { error: "Start onboarding to track quests." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = questStatusUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid quest update." },
        { status: 400 }
      );
    }

    const updated = await updateQuestStatus(
      playerId,
      parsed.data.questId,
      parsed.data.status
    );
    if (!updated) {
      return NextResponse.json({ error: "Quest not found." }, { status: 404 });
    }

    return NextResponse.json({ quest: updated });
  } catch (err) {
    console.error("PATCH /api/learning/quests failed:", err);
    return NextResponse.json(
      { error: "Unable to update quest." },
      { status: 500 }
    );
  }
}
