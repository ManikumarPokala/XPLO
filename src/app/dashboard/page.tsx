import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getSessionPlayerId } from "@/lib/session";
import {
  getActiveLearningPlan,
  getLessons,
  getPlayerById,
  getPlayerProgress,
  getQuests,
  getQuizAttempts,
  getStorageMode,
  syncStarterQuestsForPlayer,
} from "@/lib/db/store";
import { AppShell } from "@/components/layout/AppShell";
import { DashboardClient } from "@/components/dashboard/DashboardClient";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { XploMascot } from "@/components/mascot/XploMascot";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const playerId = await getSessionPlayerId();
  const storageMode = getStorageMode();
  const player = playerId ? await getPlayerById(playerId) : null;

  if (!player) {
    return (
      <AppShell storageMode={storageMode}>
        <Card className="mx-auto max-w-2xl border-white/10">
          <CardContent className="flex flex-col sm:flex-row items-center gap-6 p-8">
            <XploMascot state="peeking" size="medium" />
            <div className="space-y-3 text-center sm:text-left">
              <CardTitle className="text-2xl">Create your demo profile first</CardTitle>
              <CardDescription>
                Complete the quick 4-step onboarding so XPLO can personalize your
                7-day roadmap, quests, and mentor advice.
              </CardDescription>
              <Button asChild>
                <Link href="/onboarding">
                  Start Your Journey
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </AppShell>
    );
  }

  const [plan, lessons, progress, existingQuests, attempts] = await Promise.all([
    getActiveLearningPlan(player.id),
    getLessons(),
    getPlayerProgress(player.id),
    getQuests(player.id),
    getQuizAttempts(player.id),
  ]);

  const quests =
    existingQuests.length === 0 && plan
      ? await syncStarterQuestsForPlayer(player, plan)
      : existingQuests;

  const completedLessonIds = progress
    .filter((p) => p.activityType === "lesson" && p.completionStatus === "completed")
    .map((p) => p.activityId);

  return (
    <AppShell playerName={player.name} storageMode={storageMode}>
      <DashboardClient
        player={player}
        initialPlan={plan}
        lessons={lessons}
        completedLessonIds={completedLessonIds}
        quests={quests}
        attempts={attempts}
      />
    </AppShell>
  );
}
