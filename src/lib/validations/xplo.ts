import { z } from "zod";

export const EXPERIENCE_LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;

export const PLAYING_EXPERIENCES = [
  "Just started",
  "Under 6 months",
  "6-12 months",
  "1-3 years",
  "3+ years",
] as const;

export const DAILY_LEARNING_TIMES = [
  "15 minutes",
  "30 minutes",
  "1 hour",
  "2+ hours",
] as const;

export const GAMING_GOALS = [
  "Learn a new game",
  "Improve my gaming skills",
  "Understand strategies and tactics",
  "Prepare for competitive gaming",
  "Explore esports and gaming careers",
] as const;

export const onboardingSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter a player name (at least 2 characters).")
    .max(40, "Player name must be 40 characters or less."),
  learningGoals: z
    .array(z.string().min(1))
    .min(1, "Select at least one gaming goal."),
  gameSlugs: z
    .array(z.string().min(1))
    .min(1, "Select at least one game."),
  experienceLevel: z.enum(EXPERIENCE_LEVELS),
  playingExperience: z.enum(PLAYING_EXPERIENCES),
  dailyLearningTime: z.enum(DAILY_LEARNING_TIMES),
  interests: z
    .array(z.string().min(1))
    .min(1, "Select at least one area of interest."),
});

export const profileUpdateSchema = onboardingSchema.partial();

export const roadmapDaySchema = z.object({
  day: z.number().int().min(1).max(7),
  topic: z.string().min(3),
  description: z.string().min(10),
  learningObjective: z.string().min(5),
  estimatedDuration: z.number().int().min(5).max(180),
  gameSlug: z.string().min(1),
  completed: z.boolean().default(false),
});

export const roadmapAiOutputSchema = z.object({
  summary: z.string().min(10),
  days: z.array(roadmapDaySchema).length(7),
});

export const mentorChatRequestSchema = z.object({
  sessionId: z.string().optional(),
  message: z
    .string()
    .trim()
    .min(1, "Please enter a question for XPLO.")
    .max(1500, "Message is too long."),
  useWebResearch: z.boolean().optional().default(false),
});

export const mentorStructuredResponseSchema = z.object({
  reply: z.string().min(1),
  suggestedFollowUps: z.array(z.string()).max(4).default([]),
  recommendedAction: z
    .object({
      title: z.string(),
      type: z.enum(["lesson", "quest", "quiz", "practice"]),
      href: z.string().optional(),
    })
    .optional(),
});

export const questStatusUpdateSchema = z.object({
  questId: z.string().min(1),
  status: z.enum(["pending", "in_progress", "completed"]),
});

export const lessonProgressSchema = z.object({
  lessonId: z.string().min(1),
  completed: z.boolean(),
});

export const roadmapDayProgressSchema = z.object({
  planId: z.string().min(1),
  day: z.number().int().min(1).max(7),
  completed: z.boolean(),
});

export const quizSubmitSchema = z.object({
  quizId: z.string().min(1),
  answers: z
    .array(
      z.object({
        questionId: z.string().min(1),
        selectedIndex: z.number().int().min(0).max(3),
      })
    )
    .length(5, "All 5 quiz questions must be answered."),
});

export const researchRequestSchema = z.object({
  query: z
    .string()
    .trim()
    .min(3, "Enter a search topic (at least 3 characters).")
    .max(250, "Search query must be 250 characters or less."),
  gameSlug: z.string().optional(),
  summarizeWithAi: z.boolean().optional().default(true),
});
