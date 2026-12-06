import { NextResponse } from "next/server";
import { getSessionPlayerId } from "@/lib/session";
import { getQuizAttempts, getQuizzes } from "@/lib/db/store";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const gameSlug = searchParams.get("gameSlug") ?? undefined;

    const fullQuizzes = await getQuizzes(gameSlug);
    // Strip answer keys & explanations before sending to browser
    const publicQuizzes = fullQuizzes.map((quiz) => ({
      id: quiz.id,
      gameId: quiz.gameId,
      gameSlug: quiz.gameSlug,
      gameName: quiz.gameName,
      topic: quiz.topic,
      difficulty: quiz.difficulty,
      description: quiz.description,
      isSample: quiz.isSample,
      questions: quiz.questions.map((q) => ({
        id: q.id,
        prompt: q.prompt,
        options: q.options,
      })),
    }));

    const playerId = await getSessionPlayerId();
    const attempts = playerId ? await getQuizAttempts(playerId) : [];

    return NextResponse.json({ quizzes: publicQuizzes, attempts });
  } catch (err) {
    console.error("GET /api/quizzes failed:", err);
    return NextResponse.json(
      { error: "Unable to load Arena quizzes." },
      { status: 500 }
    );
  }
}
