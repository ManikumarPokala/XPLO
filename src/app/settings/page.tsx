import { getSessionPlayerId } from "@/lib/session";
import { getPlayerById, getStorageMode } from "@/lib/db/store";
import { isDatabaseConfigured } from "@/lib/db";
import { isDeepSeekConfigured } from "@/lib/ai/deepseek";
import { isTinyFishConfigured } from "@/lib/tinyfish/client";
import { AppShell } from "@/components/layout/AppShell";
import { SettingsClient } from "@/components/layout/SettingsClient";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const playerId = await getSessionPlayerId();
  const storageMode = getStorageMode();
  const player = playerId ? await getPlayerById(playerId) : null;

  return (
    <AppShell playerName={player?.name} storageMode={storageMode}>
      <SettingsClient
        hasPlayer={Boolean(player)}
        playerName={player?.name}
        storageMode={storageMode}
        databaseConfigured={isDatabaseConfigured()}
        deepseekConfigured={isDeepSeekConfigured()}
        tinyfishConfigured={isTinyFishConfigured()}
      />
    </AppShell>
  );
}
