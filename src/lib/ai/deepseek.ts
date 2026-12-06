import { z } from "zod";
import { deepseekChatCompletionSchema } from "./schemas";
import {
  mentorStructuredResponseSchema,
  roadmapAiOutputSchema,
} from "@/lib/validations/xplo";
import {
  buildMentorSystemPrompt,
  buildRoadmapSystemPrompt,
  buildRoadmapUserPrompt,
} from "./prompts";
import type {
  ChatMessageRecord,
  LearningPlanData,
  PlayerRecord,
  RoadmapDay,
} from "@/types/xplo";

const DEEPSEEK_API_URL = "https://api.deepseek.com/chat/completions";

export function isDeepSeekConfigured(): boolean {
  return Boolean(
    process.env.DEEPSEEK_API_KEY && process.env.DEEPSEEK_API_KEY.trim().length > 0
  );
}

export function getDeepSeekModel(): string {
  return process.env.DEEPSEEK_MODEL?.trim() || "deepseek-chat";
}

interface DeepSeekMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export async function callDeepSeekJson<T>(params: {
  messages: DeepSeekMessage[];
  schema: z.ZodType<T>;
  maxTokens?: number;
  temperature?: number;
  timeoutMs?: number;
}): Promise<{ ok: true; data: T; model: string } | { ok: false; error: string }> {
  const apiKey = process.env.DEEPSEEK_API_KEY?.trim();
  if (!apiKey) {
    return { ok: false, error: "DEEPSEEK_API_KEY is not configured." };
  }

  const model = getDeepSeekModel();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), params.timeoutMs ?? 25000);

  try {
    const response = await fetch(DEEPSEEK_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: params.messages,
        response_format: { type: "json_object" },
        max_tokens: params.maxTokens ?? 1400,
        temperature: params.temperature ?? 0.6,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const status = response.status;
      if (status === 401 || status === 403) {
        return { ok: false, error: "DeepSeek authentication failed (check API key)." };
      }
      if (status === 429) {
        return { ok: false, error: "DeepSeek rate limit reached. Please retry shortly." };
      }
      return { ok: false, error: `DeepSeek request failed with status ${status}.` };
    }

    const raw = await response.json();
    const completion = deepseekChatCompletionSchema.safeParse(raw);
    if (!completion.success) {
      return { ok: false, error: "Unexpected response structure from DeepSeek." };
    }

    const content = completion.data.choices[0]?.message?.content;
    if (!content) {
      return { ok: false, error: "DeepSeek returned an empty message." };
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(content);
    } catch {
      return { ok: false, error: "DeepSeek returned malformed JSON." };
    }

    const validated = params.schema.safeParse(parsedJson);
    if (!validated.success) {
      return { ok: false, error: "DeepSeek output failed schema validation." };
    }

    return { ok: true, data: validated.data, model };
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      return { ok: false, error: "DeepSeek request timed out." };
    }
    return { ok: false, error: "Unable to reach DeepSeek API." };
  } finally {
    clearTimeout(timer);
  }
}

function durationMinutesFromLabel(label: string): number {
  switch (label) {
    case "15 minutes":
      return 15;
    case "30 minutes":
      return 30;
    case "1 hour":
      return 45;
    case "2+ hours":
      return 60;
    default:
      return 30;
  }
}

export function buildSampleFallbackRoadmap(player: PlayerRecord): LearningPlanData {
  const duration = durationMinutesFromLabel(player.dailyLearningTime);
  const primaryGame = player.games[0] ?? {
    slug: "valorant",
    name: "Valorant",
  };
  const secondaryGame = player.games[1] ?? primaryGame;
  const primaryInterest = player.interests[0] ?? "core mechanics";
  const secondaryInterest = player.interests[1] ?? "positioning and awareness";

  const days: RoadmapDay[] = [
    {
      day: 1,
      topic: `${primaryGame.name} Baseline & Settings Audit`,
      description: `Review your comfort settings, sensitivity, and core habits in ${primaryGame.name} tailored to ${player.experienceLevel} play.`,
      learningObjective: "Establish consistent controls and a repeatable warm-up baseline.",
      estimatedDuration: duration,
      gameSlug: primaryGame.slug,
      completed: false,
    },
    {
      day: 2,
      topic: `Focus Drill: ${primaryInterest}`,
      description: `Complete a dedicated practice block concentrating strictly on ${primaryInterest.toLowerCase()} before queuing matches.`,
      learningObjective: `Improve consistency in ${primaryInterest.toLowerCase()}.`,
      estimatedDuration: duration,
      gameSlug: primaryGame.slug,
      completed: false,
    },
    {
      day: 3,
      topic: `${secondaryGame.name} Map & Spatial Awareness`,
      description: `Study key routes, cover spots, and timing windows in ${secondaryGame.name} through an Academy lesson and review.`,
      learningObjective: "Recognize safer paths and high-value positions.",
      estimatedDuration: duration,
      gameSlug: secondaryGame.slug,
      completed: false,
    },
    {
      day: 4,
      topic: `Decision Making & ${secondaryInterest}`,
      description: `Apply ${secondaryInterest.toLowerCase()} concepts in low-pressure matches while focusing on one habit per round or fight.`,
      learningObjective: "Reduce panicked mistakes and slow down mid-round decisions.",
      estimatedDuration: duration,
      gameSlug: primaryGame.slug,
      completed: false,
    },
    {
      day: 5,
      topic: "Knowledge Check in XPLO Arena",
      description: `Take a 5-question quiz in XPLO Arena for ${primaryGame.name} and review every answer explanation with XPLO Mentor.`,
      learningObjective: "Identify knowledge gaps and reinforce core fundamentals.",
      estimatedDuration: Math.min(duration, 25),
      gameSlug: primaryGame.slug,
      completed: false,
    },
    {
      day: 6,
      topic: `${secondaryGame.name} Practical Scrimmage & Review`,
      description: `Play 2–3 focused sessions in ${secondaryGame.name} and ask XPLO Mentor to break down your toughest situation.`,
      learningObjective: "Connect theory directly to in-game execution.",
      estimatedDuration: duration,
      gameSlug: secondaryGame.slug,
      completed: false,
    },
    {
      day: 7,
      topic: "Weekly Reflection & Next-Week Goal Setting",
      description: "Check XPLO Insights for completed lessons, quests, and quiz accuracy, then pick your next focus skill.",
      learningObjective: "Consolidate weekly gains and set next week's priority.",
      estimatedDuration: Math.min(duration, 25),
      gameSlug: primaryGame.slug,
      completed: false,
    },
  ];

  return {
    source: "fallback",
    summary: `Sample 7-day starter plan for ${player.name} (${player.experienceLevel} • ${player.dailyLearningTime}/day) focusing on ${primaryGame.name}${secondaryGame.slug !== primaryGame.slug ? ` & ${secondaryGame.name}` : ""}.`,
    days,
  };
}

export async function generatePersonalizedRoadmap(player: PlayerRecord): Promise<{
  planData: LearningPlanData;
  usedFallback: boolean;
  reason?: string;
}> {
  if (!isDeepSeekConfigured()) {
    return {
      planData: buildSampleFallbackRoadmap(player),
      usedFallback: true,
      reason: "Sample fallback roadmap shown because DEEPSEEK_API_KEY is not configured.",
    };
  }

  const res = await callDeepSeekJson({
    messages: [
      { role: "system", content: buildRoadmapSystemPrompt() },
      { role: "user", content: buildRoadmapUserPrompt(player) },
    ],
    schema: roadmapAiOutputSchema,
    maxTokens: 1600,
    temperature: 0.5,
  });

  if (!res.ok) {
    return {
      planData: buildSampleFallbackRoadmap(player),
      usedFallback: true,
      reason: `Sample fallback roadmap shown (${res.error})`,
    };
  }

  const validSlugs = new Set(player.games.map((g) => g.slug));
  const defaultSlug = player.games[0]?.slug ?? "valorant";

  return {
    planData: {
      source: "deepseek",
      summary: res.data.summary,
      days: res.data.days.map((d, idx) => ({
        ...d,
        day: idx + 1,
        gameSlug: validSlugs.has(d.gameSlug) ? d.gameSlug : defaultSlug,
        completed: false,
      })),
    },
    usedFallback: false,
  };
}

export async function generateMentorReply(params: {
  player: PlayerRecord;
  history: ChatMessageRecord[];
  userMessage: string;
  researchContext?: string;
}): Promise<{
  ok: true;
  reply: string;
  suggestedFollowUps: string[];
  recommendedAction?: {
    title: string;
    type: "lesson" | "quest" | "quiz" | "practice";
    href?: string;
  };
  isMock: boolean;
} | {
  ok: false;
  error: string;
}> {
  if (!isDeepSeekConfigured()) {
    const primaryGame = params.player.games[0]?.name ?? "your game";
    const lower = params.userMessage.toLowerCase();
    const isAim = lower.includes("aim") || lower.includes("crosshair");
    const mockReply = isAim
      ? `[Demo Mock Mode — configure DEEPSEEK_API_KEY for live DeepSeek responses]\n\nGreat question for **${primaryGame}** (${params.player.experienceLevel} level)! Let's keep it focused:\n\n1. **Keep your crosshair at head height** while moving between angles so you minimize last-second flicks.\n2. **Stop before shooting**—give yourself 10 minutes in the practice range focusing on clean 2-shot bursts rather than speed.\n3. **Next step:** Try the *Crosshair Placement Fundamentals* lesson in XPLO Academy and reinforce it with a 5-question check in Arena.`
      : `[Demo Mock Mode — configure DEEPSEEK_API_KEY for live DeepSeek responses]\n\nHere's a structured ${params.player.experienceLevel}-level tip for **${primaryGame}**:\n\n- Focus on **one concrete habit** during your ${params.player.dailyLearningTime} session today (${params.player.interests[0] ?? "fundamentals"}).\n- Review what worked right after each match or round rather than queuing immediately.\n- Head over to **XPLO Academy** or **Quests** to log your next milestone!`;

    return {
      ok: true,
      reply: mockReply,
      suggestedFollowUps: [
        `Give me a 15-minute ${primaryGame} warm-up routine`,
        "Explain crosshair placement and positioning",
        "Which Arena quiz should I take next?",
      ],
      recommendedAction: {
        title: "Browse XPLO Academy Lessons",
        type: "lesson",
        href: "/academy",
      },
      isMock: true,
    };
  }

  const recentHistory = params.history.slice(-8).map((m) => ({
    role: m.role,
    content: m.content,
  }));

  const userContent = params.researchContext
    ? `${params.userMessage}\n\nVerified external web research context (cite these URLs if referenced):\n${params.researchContext}`
    : params.userMessage;

  const res = await callDeepSeekJson({
    messages: [
      { role: "system", content: buildMentorSystemPrompt(params.player) },
      ...recentHistory,
      { role: "user", content: userContent },
    ],
    schema: mentorStructuredResponseSchema,
    maxTokens: 1100,
    temperature: 0.65,
  });

  if (!res.ok) {
    return { ok: false, error: res.error };
  }

  return {
    ok: true,
    reply: res.data.reply,
    suggestedFollowUps: res.data.suggestedFollowUps,
    recommendedAction: res.data.recommendedAction,
    isMock: false,
  };
}
