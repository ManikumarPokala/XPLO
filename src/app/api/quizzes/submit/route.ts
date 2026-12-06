import { NextResponse } from "next/server";
import { getSessionPlayerId } from "@/lib/session";
import { getQuizById, saveQuizAttempt } from "@/lib/db/store";
import { quizSubmitSchema } from "@/lib/validations/xplo";
import { gradeQuizSubmission } from "@/lib/quizzes/scoring";

export async function POST(request: Request) {
  try {
    const playerId = await getSessionPlayerId();
    if (!playerId) {
      return NextResponse.json(
        { error: "Complete onboarding first so XPLO can save your quiz results." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = quizSubmitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid quiz submission." },
        { status: 400 }
      );
    }

    const quiz = await getQuizById(parsed.data.quizId);
    if (!quiz) {
      return NextResponse.json({ error: "Quiz not found." }, { status: 404 });
    }

    const graded = gradeQuizSubmission(quiz, parsed.data.answers);

    const savedAttempt = await saveQuizAttempt({
      playerId,
      gameId: quiz.gameId,
      topic: quiz.topic,
      score: graded.score,
      totalQuestions: graded.totalQuestions,
      answers: graded.answers,
    });

    return NextResponse.json({
      attempt: savedAttempt,
      percentage: graded.percentage,
    });
  } catch (err) {
    console.error("POST /api/quizzes/submit failed:", err);
    return NextResponse.json(
      { error: "Unable to score quiz submission." },
      { status: 500 }
    );
  }
}
