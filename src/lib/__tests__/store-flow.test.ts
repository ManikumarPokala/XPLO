import { afterAll, describe, expect, it } from "vitest";
import {
  appendChatMessage,
  createChatSession,
  getActiveLearningPlan,
  getChatMessages,
  getLessons,
  getPlayerById,
  getPlayerProgress,
  getQuests,
  getQuizAttempts,
  getQuizzes,
  markLessonProgress,
  resetPlayerDemoData,
  saveLearningPlan,
  savePlayerProfile,
  saveQuizAttempt,
  syncStarterQuestsForPlayer,
  toggleRoadmapDay,
  updateQuestStatus,
} from "@/lib/db/store";
import { generateMentorReply, generatePersonalizedRoadmap } from "@/lib/ai/deepseek";
import { gradeQuizSubmission } from "@/lib/quizzes/scoring";

describe("XPLO end-to-end persistence journey", () => {
  let createdPlayerId: string | null = null;

  afterAll(async () => {
    if (createdPlayerId) {
      await resetPlayerDemoData(createdPlayerId);
    }
  });

  it("runs onboarding -> roadmap -> quests -> lessons -> quiz -> mentor -> cleanup", async () => {
    // 1. Onboarding profile persistence
    const player = await savePlayerProfile({
      name: "VitestPlayer",
      experienceLevel: "Beginner",
      playingExperience: "Under 6 months",
      learningGoals: ["Improve my gaming skills"],
      interests: ["Crosshair placement", "Game sense"],
      dailyLearningTime: "30 minutes",
      gameSlugs: ["valorant", "minecraft"],
    });
    createdPlayerId = player.id;

    const fetched = await getPlayerById(player.id);
    expect(fetched?.name).toBe("VitestPlayer");
    expect(fetched?.games.map((g) => g.slug)).toEqual(
      expect.arrayContaining(["valorant", "minecraft"])
    );

    // 2. Roadmap generation & day completion
    const roadmap = await generatePersonalizedRoadmap(player);
    expect(roadmap.planData.days).toHaveLength(7);

    const savedPlan = await saveLearningPlan(player.id, roadmap.planData, player.games[0].id);
    const toggled = await toggleRoadmapDay(player.id, savedPlan.id, 1, true);
    expect(toggled?.planData.days[0].completed).toBe(true);

    const activePlan = await getActiveLearningPlan(player.id);
    expect(activePlan?.id).toBe(savedPlan.id);

    // 3. Quests sync & status update
    const quests = await syncStarterQuestsForPlayer(player, savedPlan);
    expect(quests.length).toBeGreaterThan(0);
    const completedQuest = await updateQuestStatus(player.id, quests[0].id, "completed");
    expect(completedQuest?.status).toBe("completed");
    const allQuests = await getQuests(player.id);
    expect(allQuests.find((q) => q.id === quests[0].id)?.status).toBe("completed");

    // 4. Lesson completion
    const lessons = await getLessons({ gameSlug: "valorant" });
    expect(lessons.length).toBeGreaterThan(0);
    await markLessonProgress(player.id, lessons[0].id, true);
    const progress = await getPlayerProgress(player.id);
    expect(
      progress.some(
        (p) => p.activityType === "lesson" && p.activityId === lessons[0].id
      )
    ).toBe(true);

    // 5. Server-side quiz grading & persistence
    const quizzes = await getQuizzes("valorant");
    const quiz = quizzes[0];
    const graded = gradeQuizSubmission(
      quiz,
      quiz.questions.map((q) => ({ questionId: q.id, selectedIndex: q.correctIndex }))
    );
    expect(graded.score).toBe(5);
    await saveQuizAttempt({
      playerId: player.id,
      gameId: quiz.gameId,
      topic: quiz.topic,
      score: graded.score,
      totalQuestions: graded.totalQuestions,
      answers: graded.answers,
    });
    const attempts = await getQuizAttempts(player.id);
    expect(attempts).toHaveLength(1);
    expect(attempts[0].score).toBe(5);

    // 6. Mentor session & message persistence
    const session = await createChatSession(player.id, "Valorant Aim Check");
    await appendChatMessage(session.id, "user", "How can I improve my aim in Valorant?");
    const reply = await generateMentorReply({
      player,
      history: [],
      userMessage: "How can I improve my aim in Valorant?",
    });
    expect(reply.ok).toBe(true);
    if (reply.ok) {
      await appendChatMessage(session.id, "assistant", reply.reply);
    }
    const msgs = await getChatMessages(session.id);
    expect(msgs).toHaveLength(2);
  });
});
