import { getSessionPlayerId } from "@/lib/session";
import { getPlayerById } from "@/lib/db/store";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";

export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const playerId = await getSessionPlayerId();
  const player = playerId ? await getPlayerById(playerId) : null;

  return <OnboardingWizard initialPlayer={player} />;
}
