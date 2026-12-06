import { NextResponse } from "next/server";
import { getSessionPlayerId } from "@/lib/session";
import {
  getActiveLearningPlan,
  getLessons,
  getPlayerById,
  getPlayerProgress,
  getQuests,
  getQuizAttempts,
} from "@/lib/db/store";

export async function GET() {
  try {
    const playerId = await getSessionPlayerId();
    if (!playerId) {
      return NextResponse.json({ player: null });
    }

    const [player, plan, quests, lessons, progress, attempts] = await Promise.all([
      getPlayerById(playerId),
      getActiveLearningPlan(playerId),
      getQuests(playerId),
      getLessons(),
      getPlayerProgress(playerId),
      getQuizAttempts(playerId),
    ]);

    if (!player) {
      return NextResponse.json({ player: null });
    }

    const completedLessonIds = new Set(
      progress
        .filter((p) => p.activityType === "lesson" && p.completionStatus === "completed")
        .map((p) => p.activityId)
    );

    const completedLessonsCount = completedLessonIds.size;
    const completedQuestsCount = quests.filter((q) => q.status === "completed").length;
    const roadmapDaysCompleted = plan
      ? plan.planData.days.filter((d) => d.completed).length
      : 0;
    const roadmapTotalDays = plan ? plan.planData.days.length : 7;

    const avgQuizPct =
      attempts.length > 0
        ? Math.round(
            attempts.reduce((acc, a) => acc + (a.score / a.totalQuestions) * 100, 0) /
              attempts.length
          )
        : null;

    // Derive evidence-based strengths & improvement areas strictly from saved quiz & lesson data
    const strengths: string[] = [];
    const improvementAreas: string[] = [];

    for (const attempt of attempts.slice(0, 5)) {
      const pct = Math.round((attempt.score / attempt.totalQuestions) * 100);
      if (pct >= 80) {
        strengths.push(`Strong knowledge in ${attempt.gameName}: ${attempt.topic} (${attempt.score}/${attempt.totalQuestions})`);
      } else {
        improvementAreas.push(`Review ${attempt.gameName}: ${attempt.topic} (${attempt.score}/${attempt.totalQuestions} on assessment)`);
      }
    }

    if (completedLessonsCount > 0) {
      strengths.push(`Completed ${completedLessonsCount} Academy lesson${completedLessonsCount > 1 ? "s" : ""}`);
    }
    if (completedQuestsCount === 0 && quests.length > 0) {
      improvementAreas.push("Complete your first daily Quest to turn roadmap theory into practice");
    }
    if (attempts.length === 0) {
      improvementAreas.push("Take a 5-question Arena quiz to baseline your game knowledge");
    }

    return NextResponse.json({
      player,
      summary: {
        lessonsCompleted: completedLessonsCount,
        totalLessons: lessons.length,
        questsCompleted: completedQuestsCount,
        totalQuests: quests.length,
        roadmapDaysCompleted,
        roadmapTotalDays,
        quizAttemptsCount: attempts.length,
        averageQuizPercentage: avgQuizPct,
      },
      attempts,
      strengths,
      improvementAreas,
    });
  } catch (err) {
    console.error("GET /api/progress failed:", err);
    return NextResponse.json(
      { error: "Unable to load progress insights." },
      { status: 500 }
    );
  }
}
