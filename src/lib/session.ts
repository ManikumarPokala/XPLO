import { cookies } from "next/headers";

export const DEMO_PLAYER_COOKIE = "xplo_demo_player_id";

export async function getSessionPlayerId(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(DEMO_PLAYER_COOKIE)?.value ?? null;
}

export async function setSessionPlayerId(playerId: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(DEMO_PLAYER_COOKIE, playerId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days for demo persistence
  });
}

export async function clearSessionPlayerId(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(DEMO_PLAYER_COOKIE);
}
