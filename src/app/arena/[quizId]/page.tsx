import { notFound } from "next/navigation";
import { getSessionPlayerId } from "@/lib/session";
import { getPlayerById, getQuizById, getStorageMode } from "@/lib/db/store";
import { AppShell } from "@/components/layout/AppShell";
import { QuizRunnerClient } from "@/components/learning/QuizRunnerClient";

export const dynamic = "force-dynamic";

export default async function ArenaQuizPage({
  params,
}: {
  params: Promise<{ quizId: string }>;
}) {
  const { quizId } = await params;
  const quiz = await getQuizById(quizId);
  if (!quiz) {
    notFound();
  }

  const playerId = await getSessionPlayerId();
  const storageMode = getStorageMode();
  const player = playerId ? await getPlayerById(playerId) : null;

  // Strip correctIndex and explanation before sending to client!
  const publicQuiz = {
    id: quiz.id,
    gameName: quiz.gameName,
    topic: quiz.topic,
    difficulty: quiz.difficulty,
    description: quiz.description,
    questions: quiz.questions.map((q) => ({
      id: q.id,
      prompt: q.prompt,
      options: q.options,
    })),
  };

  return (
    <AppShell playerName={player?.name} storageMode={storageMode}>
      <QuizRunnerClient quiz={publicQuiz} hasSession={Boolean(player)} />
    </AppShell>
  );
}
