export type ExperienceLevel = "Beginner" | "Intermediate" | "Advanced";

export type PlayingExperience =
  | "Just started"
  | "Under 6 months"
  | "6-12 months"
  | "1-3 years"
  | "3+ years";

export type DailyLearningTime =
  | "15 minutes"
  | "30 minutes"
  | "1 hour"
  | "2+ hours";

export type QuestStatus = "pending" | "in_progress" | "completed";

export interface GameRecord {
  id: string;
  name: string;
  slug: string;
  description: string;
}

export interface PlayerRecord {
  id: string;
  name: string;
  experienceLevel: ExperienceLevel;
  playingExperience: PlayingExperience;
  learningGoals: string[];
  interests: string[];
  dailyLearningTime: DailyLearningTime;
  createdAt: string;
  updatedAt: string;
  games: GameRecord[];
}

export interface RoadmapDay {
  day: number;
  topic: string;
  description: string;
  learningObjective: string;
  estimatedDuration: number; // minutes
  gameSlug: string;
  completed: boolean;
}

export interface LearningPlanData {
  source: "deepseek" | "fallback";
  summary: string;
  days: RoadmapDay[];
}

export interface LearningPlanRecord {
  id: string;
  playerId: string;
  gameId: string | null;
  planData: LearningPlanData;
  status: "active" | "completed" | "archived";
  createdAt: string;
}

export interface LessonRecord {
  id: string;
  gameId: string;
  gameName: string;
  gameSlug: string;
  title: string;
  topic: string;
  difficulty: ExperienceLevel;
  content: string;
  estimatedDuration: number;
  isSample: boolean;
  createdAt: string;
}

export interface QuestRecord {
  id: string;
  playerId: string;
  lessonId: string | null;
  gameId: string | null;
  gameName: string;
  title: string;
  description: string;
  learningObjective: string;
  estimatedDuration: number;
  status: QuestStatus;
  createdAt: string;
}

export interface QuizQuestionPublic {
  id: string;
  prompt: string;
  options: [string, string, string, string];
}

export interface QuizQuestionFull extends QuizQuestionPublic {
  correctIndex: number;
  explanation: string;
}

export interface QuizDefinition {
  id: string;
  gameId: string;
  gameSlug: string;
  gameName: string;
  topic: string;
  difficulty: ExperienceLevel;
  description: string;
  isSample: boolean;
  questions: QuizQuestionFull[];
}

export interface QuizAttemptAnswer {
  questionId: string;
  prompt: string;
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  explanation: string;
}

export interface QuizAttemptRecord {
  id: string;
  playerId: string;
  gameId: string;
  gameName: string;
  topic: string;
  score: number;
  totalQuestions: number;
  answers: QuizAttemptAnswer[];
  createdAt: string;
}

export interface PlayerProgressRecord {
  id: string;
  playerId: string;
  activityType: "lesson" | "quest" | "roadmap_day" | "quiz";
  activityId: string;
  completionStatus: "completed" | "in_progress";
  completedAt: string | null;
}

export interface ChatSessionRecord {
  id: string;
  playerId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessageRecord {
  id: string;
  sessionId: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export interface ResearchSourceRecord {
  id: string;
  playerId: string;
  gameId: string | null;
  title: string;
  sourceUrl: string;
  summary: string;
  retrievedAt: string;
}
