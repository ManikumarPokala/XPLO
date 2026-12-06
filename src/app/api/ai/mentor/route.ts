import { NextResponse } from "next/server";
import { getSessionPlayerId } from "@/lib/session";
import {
  appendChatMessage,
  createChatSession,
  getChatMessages,
  getChatSessions,
  getPlayerById,
  saveResearchSources,
} from "@/lib/db/store";
import { mentorChatRequestSchema } from "@/lib/validations/xplo";
import { generateMentorReply } from "@/lib/ai/deepseek";
import { discoverGamingResources } from "@/lib/tinyfish/research";

export async function GET(request: Request) {
  try {
    const playerId = await getSessionPlayerId();
    if (!playerId) {
      return NextResponse.json({ sessions: [], messages: [] });
    }

    const { searchParams } = new URL(request.url);
    const requestedSessionId = searchParams.get("sessionId");

    const sessions = await getChatSessions(playerId);
    const activeSession = requestedSessionId
      ? sessions.find((s) => s.id === requestedSessionId) ?? sessions[0]
      : sessions[0];

    const messages = activeSession ? await getChatMessages(activeSession.id) : [];

    return NextResponse.json({
      sessions,
      activeSessionId: activeSession?.id ?? null,
      messages,
    });
  } catch (err) {
    console.error("GET /api/ai/mentor failed:", err);
    return NextResponse.json(
      { error: "Unable to load mentor conversation." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const playerId = await getSessionPlayerId();
    if (!playerId) {
      return NextResponse.json(
        { error: "Complete onboarding first so XPLO knows your gaming profile." },
        { status: 401 }
      );
    }

    const player = await getPlayerById(playerId);
    if (!player) {
      return NextResponse.json({ error: "Player profile not found." }, { status: 404 });
    }

    const body = await request.json();
    const parsed = mentorChatRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid mentor request." },
        { status: 400 }
      );
    }

    const sessions = await getChatSessions(playerId);
    let session = parsed.data.sessionId
      ? sessions.find((s) => s.id === parsed.data.sessionId)
      : undefined;

    if (!session) {
      const title =
        parsed.data.message.length > 42
          ? `${parsed.data.message.slice(0, 42)}...`
          : parsed.data.message;
      session = await createChatSession(playerId, title);
    }

    const history = await getChatMessages(session.id);
    const userMsg = await appendChatMessage(session.id, "user", parsed.data.message);

    // Optional TinyFish research ONLY when explicitly requested or needed
    let researchSources: Array<{ title: string; sourceUrl: string; snippet: string }> = [];
    let researchContext: string | undefined;
    let researchNotice: string | undefined;

    if (parsed.data.useWebResearch) {
      const research = await discoverGamingResources({
        query: parsed.data.message,
        gameName: player.games[0]?.name,
        player,
        summarizeWithAi: false,
      });
      if (research.mode === "live_tinyfish" && research.sources.length > 0) {
        researchSources = research.sources;
        researchContext = research.sources
          .map((s, i) => `[${i + 1}] ${s.title} (${s.sourceUrl}): ${s.snippet}`)
          .join("\n");
        await saveResearchSources(
          player.id,
          research.sources.slice(0, 3).map((s) => ({
            gameId: player.games[0]?.id ?? null,
            title: s.title,
            sourceUrl: s.sourceUrl,
            summary: s.snippet,
          }))
        );
      } else if (research.error) {
        researchNotice = research.error;
      }
    }

    const aiRes = await generateMentorReply({
      player,
      history,
      userMessage: parsed.data.message,
      researchContext,
    });

    if (!aiRes.ok) {
      return NextResponse.json(
        { error: aiRes.error, sessionId: session.id, userMessage: userMsg },
        { status: 502 }
      );
    }

    const assistantMsg = await appendChatMessage(session.id, "assistant", aiRes.reply);

    return NextResponse.json({
      sessionId: session.id,
      userMessage: userMsg,
      assistantMessage: assistantMsg,
      suggestedFollowUps: aiRes.suggestedFollowUps,
      recommendedAction: aiRes.recommendedAction,
      isMock: aiRes.isMock,
      researchSources,
      researchNotice,
    });
  } catch (err) {
    console.error("POST /api/ai/mentor failed:", err);
    return NextResponse.json(
      { error: "Unable to get a response from XPLO Mentor." },
      { status: 500 }
    );
  }
}
