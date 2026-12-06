import { redirect } from "next/navigation";
import { getSessionPlayerId } from "@/lib/session";
import { getActiveLearningPlan, getPlayerById } from "@/lib/db/store";
import { WelcomeRoadmapFlow } from "@/components/onboarding/WelcomeRoadmapFlow";

export const dynamic = "force-dynamic";

export default async function WelcomePage() {
  const playerId = await getSessionPlayerId();
  if (!playerId) {
    redirect("/onboarding");
  }

  const player = await getPlayerById(playerId);
  if (!player) {
    redirect("/onboarding");
  }

  const plan = await getActiveLearningPlan(player.id);

  return <WelcomeRoadmapFlow player={player} initialPlan={plan} />;
}
