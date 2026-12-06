import { notFound } from "next/navigation";
import { getSessionPlayerId } from "@/lib/session";
import {
  getLessonById,
  getPlayerById,
  getPlayerProgress,
  getQuizzes,
  getStorageMode,
} from "@/lib/db/store";
import { AppShell } from "@/components/layout/AppShell";
import { LessonDetailClient } from "@/components/academy/LessonDetailClient";

export const dynamic = "force-dynamic";

export default async function LessonDetailPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  const lesson = await getLessonById(lessonId);
  if (!lesson) {
    notFound();
  }

  const playerId = await getSessionPlayerId();
  const storageMode = getStorageMode();
  const [player, progress, quizzes] = await Promise.all([
    playerId ? getPlayerById(playerId) : null,
    playerId ? getPlayerProgress(playerId) : [],
    getQuizzes(lesson.gameSlug),
  ]);

  const initiallyCompleted = progress.some(
    (p) =>
      p.activityType === "lesson" &&
      p.activityId === lesson.id &&
      p.completionStatus === "completed"
  );

  return (
    <AppShell playerName={player?.name} storageMode={storageMode}>
      <LessonDetailClient
        lesson={lesson}
        initiallyCompleted={initiallyCompleted}
        hasSession={Boolean(player)}
        linkedQuizId={quizzes[0]?.id ?? null}
      />
    </AppShell>
  );
}
