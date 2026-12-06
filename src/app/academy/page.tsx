import { getSessionPlayerId } from "@/lib/session";
import {
  getLessons,
  getPlayerById,
  getPlayerProgress,
  getStorageMode,
  listGames,
} from "@/lib/db/store";
import { AppShell } from "@/components/layout/AppShell";
import { AcademyClient } from "@/components/academy/AcademyClient";

export const dynamic = "force-dynamic";

export default async function AcademyPage() {
  const playerId = await getSessionPlayerId();
  const storageMode = getStorageMode();
  const [player, lessons, games, progress] = await Promise.all([
    playerId ? getPlayerById(playerId) : null,
    getLessons(),
    listGames(),
    playerId ? getPlayerProgress(playerId) : [],
  ]);

  const completedLessonIds = progress
    .filter((p) => p.activityType === "lesson" && p.completionStatus === "completed")
    .map((p) => p.activityId);

  return (
    <AppShell playerName={player?.name} storageMode={storageMode}>
      <AcademyClient
        lessons={lessons}
        games={games}
        completedLessonIds={completedLessonIds}
      />
    </AppShell>
  );
}
