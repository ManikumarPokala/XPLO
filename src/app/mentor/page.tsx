import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getSessionPlayerId } from "@/lib/session";
import {
  getChatMessages,
  getChatSessions,
  getPlayerById,
  getStorageMode,
} from "@/lib/db/store";
import { isDeepSeekConfigured } from "@/lib/ai/deepseek";
import { isTinyFishConfigured } from "@/lib/tinyfish/client";
import { AppShell } from "@/components/layout/AppShell";
import { MentorChatClient } from "@/components/mentor/MentorChatClient";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { XploMascot } from "@/components/mascot/XploMascot";

export const dynamic = "force-dynamic";

export default async function MentorPage() {
  const playerId = await getSessionPlayerId();
  const storageMode = getStorageMode();
  const player = playerId ? await getPlayerById(playerId) : null;

  if (!player) {
    return (
      <AppShell storageMode={storageMode}>
        <Card className="mx-auto max-w-2xl">
          <CardContent className="flex flex-col sm:flex-row items-center gap-6 p-8">
            <XploMascot state="waving" size="medium" />
            <div className="space-y-3 text-center sm:text-left">
              <CardTitle>Meet XPLO after quick onboarding</CardTitle>
              <CardDescription>
                Pick your games and goals first so XPLO can tailor advice to your level.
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

  const sessions = await getChatSessions(player.id);
  const activeSession = sessions[0] ?? null;
  const messages = activeSession ? await getChatMessages(activeSession.id) : [];

  return (
    <AppShell playerName={player.name} storageMode={storageMode}>
      <MentorChatClient
        player={player}
        initialSessions={sessions}
        initialSessionId={activeSession?.id ?? null}
        initialMessages={messages}
        deepseekConfigured={isDeepSeekConfigured()}
        tinyfishConfigured={isTinyFishConfigured()}
      />
    </AppShell>
  );
}
