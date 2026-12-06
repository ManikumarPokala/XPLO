import { NextResponse } from "next/server";
import { getSessionPlayerId } from "@/lib/session";
import {
  getLessons,
  getPlayerProgress,
  markLessonProgress,
} from "@/lib/db/store";
import { lessonProgressSchema } from "@/lib/validations/xplo";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const gameSlug = searchParams.get("gameSlug") ?? undefined;
    const difficulty = searchParams.get("difficulty") ?? undefined;

    const lessons = await getLessons({ gameSlug, difficulty });
    const playerId = await getSessionPlayerId();
    const progress = playerId ? await getPlayerProgress(playerId) : [];
    const completedLessonIds = progress
      .filter((p) => p.activityType === "lesson" && p.completionStatus === "completed")
      .map((p) => p.activityId);

    return NextResponse.json({ lessons, completedLessonIds });
  } catch (err) {
    console.error("GET /api/learning/lessons failed:", err);
    return NextResponse.json(
      { error: "Unable to load lessons." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const playerId = await getSessionPlayerId();
    if (!playerId) {
      return NextResponse.json(
        { error: "Start onboarding to save lesson progress." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = lessonProgressSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid request." },
        { status: 400 }
      );
    }

    const progress = await markLessonProgress(
      playerId,
      parsed.data.lessonId,
      parsed.data.completed
    );

    const completedLessonIds = progress
      .filter((p) => p.activityType === "lesson" && p.completionStatus === "completed")
      .map((p) => p.activityId);

    return NextResponse.json({ completedLessonIds });
  } catch (err) {
    console.error("POST /api/learning/lessons failed:", err);
    return NextResponse.json(
      { error: "Unable to update lesson status." },
      { status: 500 }
    );
  }
}
