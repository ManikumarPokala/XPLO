import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getSessionPlayerId } from "@/lib/session";
import {
  getActiveLearningPlan,
  getPlayerById,
  getQuests,
  getStorageMode,
  syncStarterQuestsForPlayer,
} from "@/lib/db/store";
import { AppShell } from "@/components/layout/AppShell";
import { QuestsClient } from "@/components/learning/QuestsClient";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { XploMascot } from "@/components/mascot/XploMascot";

export const dynamic = "force-dynamic";

export default async function QuestsPage() {
  const playerId = await getSessionPlayerId();
  const storageMode = getStorageMode();
  const player = playerId ? await getPlayerById(playerId) : null;

  if (!player) {
    return (
      <AppShell storageMode={storageMode}>
        <Card className="mx-auto max-w-2xl">
          <CardContent className="flex flex-col sm:flex-row items-center gap-6 p-8">
            <XploMascot state="checklist" size="medium" />
            <div className="space-y-3 text-center sm:text-left">
              <CardTitle>Complete onboarding to unlock your Quests</CardTitle>
              <CardDescription>
                Quests are personalized around your selected games and 7-day learning
                roadmap.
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

  let quests = await getQuests(player.id);
  if (quests.length === 0) {
    const plan = await getActiveLearningPlan(player.id);
    if (plan) {
      quests = await syncStarterQuestsForPlayer(player, plan);
    }
  }

  return (
    <AppShell playerName={player.name} storageMode={storageMode}>
      <QuestsClient initialQuests={quests} />
    </AppShell>
  );
}
