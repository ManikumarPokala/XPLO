import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getSessionPlayerId } from "@/lib/session";
import { getPlayerById, getStorageMode } from "@/lib/db/store";
import { AppShell } from "@/components/layout/AppShell";
import { ProfileClient } from "@/components/onboarding/ProfileClient";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { XploMascot } from "@/components/mascot/XploMascot";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const playerId = await getSessionPlayerId();
  const storageMode = getStorageMode();
  const player = playerId ? await getPlayerById(playerId) : null;

  return (
    <AppShell playerName={player?.name} storageMode={storageMode}>
      {!player ? (
        <Card className="mx-auto max-w-2xl">
          <CardContent className="flex flex-col sm:flex-row items-center gap-6 p-8">
            <XploMascot state="peeking" size="medium" />
            <div className="space-y-3 text-center sm:text-left">
              <CardTitle>No active demo player profile</CardTitle>
              <CardDescription>
                Complete onboarding first to create your demo player profile.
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
      ) : (
        <ProfileClient player={player} />
      )}
    </AppShell>
  );
}
