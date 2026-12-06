import { getSessionPlayerId } from "@/lib/session";
import {
  getPlayerById,
  getResearchSources,
  getStorageMode,
  listGames,
} from "@/lib/db/store";
import { isTinyFishConfigured } from "@/lib/tinyfish/client";
import { AppShell } from "@/components/layout/AppShell";
import { DiscoverClient } from "@/components/learning/DiscoverClient";

export const dynamic = "force-dynamic";

export default async function DiscoverPage() {
  const playerId = await getSessionPlayerId();
  const storageMode = getStorageMode();
  const [player, games, savedSources] = await Promise.all([
    playerId ? getPlayerById(playerId) : null,
    listGames(),
    playerId ? getResearchSources(playerId) : [],
  ]);

  return (
    <AppShell playerName={player?.name} storageMode={storageMode}>
      <DiscoverClient
        games={games}
        initialSavedSources={savedSources}
        tinyfishConfigured={isTinyFishConfigured()}
      />
    </AppShell>
  );
}
