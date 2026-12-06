import { describe, expect, it } from "vitest";
import { onboardingSchema, roadmapAiOutputSchema } from "@/lib/validations/xplo";
import { getInterestsForGames, SEED_QUIZZES } from "@/lib/db/seed-data";
import { gradeQuizSubmission } from "@/lib/quizzes/scoring";
import { buildSampleFallbackRoadmap } from "@/lib/ai/deepseek";
import { assertLocalFallbackAllowed } from "@/lib/db/store";
import type { PlayerRecord } from "@/types/xplo";

describe("XPLO validations and core logic", () => {
  it("validates onboarding payload and rejects missing games", () => {
    const valid = onboardingSchema.safeParse({
      name: "Nova",
      learningGoals: ["Improve my gaming skills"],
      gameSlugs: ["valorant"],
      experienceLevel: "Beginner",
      playingExperience: "Under 6 months",
      dailyLearningTime: "30 minutes",
      interests: ["Crosshair placement"],
    });
    expect(valid.success).toBe(true);

    const invalid = onboardingSchema.safeParse({
      name: "N",
      learningGoals: [],
      gameSlugs: [],
      experienceLevel: "Beginner",
      playingExperience: "Under 6 months",
      dailyLearningTime: "30 minutes",
      interests: [],
    });
    expect(invalid.success).toBe(false);
  });

  it("returns game-specific interests dynamically", () => {
    const valorantInterests = getInterestsForGames(["valorant"]);
    expect(valorantInterests).toContain("Crosshair placement");
    expect(valorantInterests).toContain("Agent abilities");

    const combined = getInterestsForGames(["bgmi", "minecraft"]);
    expect(combined).toContain("Zone rotations");
    expect(combined).toContain("Redstone & automation");
  });

  it("grades 5-question quizzes accurately on the server", () => {
    const quiz = SEED_QUIZZES[0];
    const perfectSubmission = quiz.questions.map((q) => ({
      questionId: q.id,
      selectedIndex: q.correctIndex,
    }));

    const perfectResult = gradeQuizSubmission(quiz, perfectSubmission);
    expect(perfectResult.score).toBe(5);
    expect(perfectResult.totalQuestions).toBe(5);
    expect(perfectResult.percentage).toBe(100);
    expect(perfectResult.answers.every((a) => a.isCorrect)).toBe(true);

    const partialSubmission = quiz.questions.map((q, idx) => ({
      questionId: q.id,
      selectedIndex: idx < 2 ? q.correctIndex : (q.correctIndex + 1) % 4,
    }));

    const partialResult = gradeQuizSubmission(quiz, partialSubmission);
    expect(partialResult.score).toBe(2);
    expect(partialResult.percentage).toBe(40);
  });

  it("generates a valid 7-day sample fallback roadmap", () => {
    const mockPlayer: PlayerRecord = {
      id: "player-1",
      name: "Alex",
      experienceLevel: "Beginner",
      playingExperience: "Under 6 months",
      learningGoals: ["Improve my gaming skills"],
      interests: ["Crosshair placement", "Game sense"],
      dailyLearningTime: "30 minutes",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      games: [
        {
          id: "g1",
          name: "Valorant",
          slug: "valorant",
          description: "5v5 tactical shooter",
        },
      ],
    };

    const plan = buildSampleFallbackRoadmap(mockPlayer);
    expect(plan.source).toBe("fallback");
    expect(plan.days).toHaveLength(7);

    const validated = roadmapAiOutputSchema.safeParse({
      summary: plan.summary,
      days: plan.days,
    });
    expect(validated.success).toBe(true);
  });

  it("refuses silent JSON storage fallback in production when DATABASE_URL is unset", () => {
    const prevNodeEnv = process.env.NODE_ENV;
    const prevDbUrl = process.env.DATABASE_URL;
    const prevAllow = process.env.XPLO_ALLOW_LOCAL_STORE;

    try {
      (process.env as Record<string, string | undefined>).NODE_ENV = "production";
      delete process.env.DATABASE_URL;
      delete process.env.XPLO_ALLOW_LOCAL_STORE;

      expect(() => assertLocalFallbackAllowed()).toThrow(
        /DATABASE_URL is required in production/
      );
    } finally {
      (process.env as Record<string, string | undefined>).NODE_ENV = prevNodeEnv;
      if (prevDbUrl !== undefined) process.env.DATABASE_URL = prevDbUrl;
      if (prevAllow !== undefined) process.env.XPLO_ALLOW_LOCAL_STORE = prevAllow;
    }
  });
});
