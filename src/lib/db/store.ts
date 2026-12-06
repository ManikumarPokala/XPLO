import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/neon-http/migrator";
import { getDb, isDatabaseConfigured } from "./index";
import {
  chatMessages,
  chatSessions,
  games,
  learningPlans,
  lessons,
  playerGames,
  playerProgress,
  players,
  quests,
  quizAttempts,
  researchSources,
} from "./schema";
import { SEED_GAMES, SEED_LESSONS, SEED_QUIZZES } from "./seed-data";
import type {
  ChatMessageRecord,
  ChatSessionRecord,
  DailyLearningTime,
  ExperienceLevel,
  GameRecord,
  LearningPlanData,
  LearningPlanRecord,
  LessonRecord,
  PlayerProgressRecord,
  PlayerRecord,
  PlayingExperience,
  QuestRecord,
  QuestStatus,
  QuizAttemptAnswer,
  QuizAttemptRecord,
  QuizDefinition,
  ResearchSourceRecord,
} from "@/types/xplo";

interface LocalDevStore {
  games: GameRecord[];
  players: Array<{
    id: string;
    name: string;
    experienceLevel: ExperienceLevel;
    playingExperience: PlayingExperience;
    learningGoals: string[];
    interests: string[];
    dailyLearningTime: DailyLearningTime;
    gameIds: string[];
    createdAt: string;
    updatedAt: string;
  }>;
  lessons: Array<{
    id: string;
    gameId: string;
    title: string;
    topic: string;
    difficulty: ExperienceLevel;
    content: string;
    estimatedDuration: number;
    isSample: boolean;
    createdAt: string;
  }>;
  learningPlans: LearningPlanRecord[];
  quests: Array<{
    id: string;
    playerId: string;
    lessonId: string | null;
    gameId: string | null;
    title: string;
    description: string;
    learningObjective: string;
    estimatedDuration: number;
    status: QuestStatus;
    createdAt: string;
  }>;
  quizAttempts: QuizAttemptRecord[];
  playerProgress: PlayerProgressRecord[];
  chatSessions: ChatSessionRecord[];
  chatMessages: ChatMessageRecord[];
  researchSources: ResearchSourceRecord[];
}

const LOCAL_STORE_PATH = path.join(process.cwd(), ".xplo-dev-store.json");
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isValidUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}

export function assertLocalFallbackAllowed(): void {
  if (
    !isDatabaseConfigured() &&
    process.env.NODE_ENV === "production" &&
    process.env.XPLO_ALLOW_LOCAL_STORE !== "true"
  ) {
    throw new Error(
      "DATABASE_URL is required in production. Silent JSON storage fallback is disabled."
    );
  }
}

export function getStorageMode(): string {
  return isDatabaseConfigured() ? "Neon PostgreSQL" : "Local Dev Store (Demo)";
}

function createInitialLocalStore(): LocalDevStore {
  const gameRecords: GameRecord[] = SEED_GAMES.map((g, index) => ({
    id: `00000000-0000-4000-8000-00000000000${index + 1}`,
    name: g.name,
    slug: g.slug,
    description: g.description,
  }));

  const slugToId = new Map(gameRecords.map((g) => [g.slug, g.id]));
  const now = new Date().toISOString();

  const lessonRecords = SEED_LESSONS.map((l) => ({
    id: l.id,
    gameId: slugToId.get(l.gameSlug) ?? gameRecords[0].id,
    title: l.title,
    topic: l.topic,
    difficulty: l.difficulty,
    content: l.content,
    estimatedDuration: l.estimatedDuration,
    isSample: true,
    createdAt: now,
  }));

  return {
    games: gameRecords,
    players: [],
    lessons: lessonRecords,
    learningPlans: [],
    quests: [],
    quizAttempts: [],
    playerProgress: [],
    chatSessions: [],
    chatMessages: [],
    researchSources: [],
  };
}

function readLocalStore(): LocalDevStore {
  assertLocalFallbackAllowed();
  if (!fs.existsSync(LOCAL_STORE_PATH)) {
    const initial = createInitialLocalStore();
    fs.writeFileSync(LOCAL_STORE_PATH, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
  const raw = fs.readFileSync(LOCAL_STORE_PATH, "utf8");
  return JSON.parse(raw) as LocalDevStore;
}

function writeLocalStore(store: LocalDevStore): void {
  assertLocalFallbackAllowed();
  fs.writeFileSync(LOCAL_STORE_PATH, JSON.stringify(store, null, 2), "utf8");
}

let dbSeedPromise: Promise<void> | null = null;

async function ensureDbSeeded(): Promise<void> {
  if (!isDatabaseConfigured()) return;
  if (!dbSeedPromise) {
    dbSeedPromise = (async () => {
      const db = getDb();

      // Auto-apply Drizzle migrations on a fresh Neon database if tables do not exist yet
      const tableCheck = await db.execute(
        sql`SELECT to_regclass('public.games') AS reg`
      );
      const regValue = (tableCheck.rows?.[0] as { reg?: string | null } | undefined)?.reg;
      if (!regValue) {
        const migrationsFolder = path.join(process.cwd(), "drizzle");
        if (fs.existsSync(migrationsFolder)) {
          try {
            await migrate(db, { migrationsFolder });
          } catch (migErr) {
            const msg = migErr instanceof Error ? migErr.message : String(migErr);
            // Ignore race if a concurrent cold start already created tables
            if (!msg.toLowerCase().includes("already exists")) {
              throw migErr;
            }
          }
        }
      }

      const existingGames = await db.select().from(games);
      if (existingGames.length === 0) {
        await db.insert(games).values(
          SEED_GAMES.map((g) => ({
            name: g.name,
            slug: g.slug,
            description: g.description,
          }))
        );
      } else {
        const existingSlugs = new Set(existingGames.map((g) => g.slug));
        const missing = SEED_GAMES.filter((g) => !existingSlugs.has(g.slug));
        if (missing.length > 0) {
          await db.insert(games).values(
            missing.map((g) => ({
              name: g.name,
              slug: g.slug,
              description: g.description,
            }))
          );
        }
      }

      const allGames = await db.select().from(games);
      const slugToId = new Map(allGames.map((g) => [g.slug, g.id]));
      const existingLessons = await db.select({ id: lessons.id }).from(lessons);
      if (existingLessons.length === 0) {
        await db.insert(lessons).values(
          SEED_LESSONS.map((l) => ({
            id: l.id,
            gameId: slugToId.get(l.gameSlug) ?? allGames[0].id,
            title: l.title,
            topic: l.topic,
            difficulty: l.difficulty,
            content: l.content,
            estimatedDuration: l.estimatedDuration,
            isSample: true,
          }))
        );
      }
    })().catch((err) => {
      dbSeedPromise = null;
      throw err;
    });
  }
  await dbSeedPromise;
}

export async function listGames(): Promise<GameRecord[]> {
  if (!isDatabaseConfigured()) {
    return readLocalStore().games;
  }
  await ensureDbSeeded();
  const db = getDb();
  return db.select().from(games);
}

export async function getPlayerById(playerId: string): Promise<PlayerRecord | null> {
  if (!isValidUuid(playerId)) return null;
  if (!isDatabaseConfigured()) {
    const store = readLocalStore();
    const found = store.players.find((p) => p.id === playerId);
    if (!found) return null;
    const playerGameRecords = store.games.filter((g) => found.gameIds.includes(g.id));
    return {
      id: found.id,
      name: found.name,
      experienceLevel: found.experienceLevel,
      playingExperience: found.playingExperience,
      learningGoals: found.learningGoals,
      interests: found.interests,
      dailyLearningTime: found.dailyLearningTime,
      createdAt: found.createdAt,
      updatedAt: found.updatedAt,
      games: playerGameRecords,
    };
  }

  await ensureDbSeeded();
  const db = getDb();
  const [player] = await db.select().from(players).where(eq(players.id, playerId));
  if (!player) return null;

  const pgRows = await db
    .select({ game: games })
    .from(playerGames)
    .innerJoin(games, eq(playerGames.gameId, games.id))
    .where(eq(playerGames.playerId, player.id));

  return {
    id: player.id,
    name: player.name,
    experienceLevel: player.experienceLevel as ExperienceLevel,
    playingExperience: player.playingExperience as PlayingExperience,
    learningGoals: player.learningGoals,
    interests: player.interests,
    dailyLearningTime: player.dailyLearningTime as DailyLearningTime,
    createdAt: player.createdAt.toISOString(),
    updatedAt: player.updatedAt.toISOString(),
    games: pgRows.map((r) => r.game),
  };
}

export interface SavePlayerInput {
  name: string;
  experienceLevel: ExperienceLevel;
  playingExperience: PlayingExperience;
  learningGoals: string[];
  interests: string[];
  dailyLearningTime: DailyLearningTime;
  gameSlugs: string[];
}

export async function savePlayerProfile(
  input: SavePlayerInput,
  existingPlayerId?: string | null
): Promise<PlayerRecord> {
  const allGames = await listGames();
  const selectedGames = allGames.filter((g) => input.gameSlugs.includes(g.slug));
  const resolvedGames = selectedGames.length > 0 ? selectedGames : [allGames[0]];

  if (!isDatabaseConfigured()) {
    const store = readLocalStore();
    const now = new Date().toISOString();
    const existingIdx = existingPlayerId
      ? store.players.findIndex((p) => p.id === existingPlayerId)
      : -1;

    const id = existingIdx >= 0 ? store.players[existingIdx].id : randomUUID();
    const record = {
      id,
      name: input.name,
      experienceLevel: input.experienceLevel,
      playingExperience: input.playingExperience,
      learningGoals: input.learningGoals,
      interests: input.interests,
      dailyLearningTime: input.dailyLearningTime,
      gameIds: resolvedGames.map((g) => g.id),
      createdAt: existingIdx >= 0 ? store.players[existingIdx].createdAt : now,
      updatedAt: now,
    };

    if (existingIdx >= 0) {
      store.players[existingIdx] = record;
    } else {
      store.players.push(record);
    }
    writeLocalStore(store);

    return {
      ...record,
      games: resolvedGames,
    };
  }

  await ensureDbSeeded();
  const db = getDb();
  let targetId =
    existingPlayerId && isValidUuid(existingPlayerId) ? existingPlayerId : null;

  if (targetId) {
    const [existing] = await db.select({ id: players.id }).from(players).where(eq(players.id, targetId));
    if (!existing) targetId = null;
  }

  if (targetId) {
    await db
      .update(players)
      .set({
        name: input.name,
        experienceLevel: input.experienceLevel,
        playingExperience: input.playingExperience,
        learningGoals: input.learningGoals,
        interests: input.interests,
        dailyLearningTime: input.dailyLearningTime,
        updatedAt: new Date(),
      })
      .where(eq(players.id, targetId));

    await db.delete(playerGames).where(eq(playerGames.playerId, targetId));
  } else {
    const [inserted] = await db
      .insert(players)
      .values({
        name: input.name,
        experienceLevel: input.experienceLevel,
        playingExperience: input.playingExperience,
        learningGoals: input.learningGoals,
        interests: input.interests,
        dailyLearningTime: input.dailyLearningTime,
      })
      .returning();
    targetId = inserted.id;
  }

  await db.insert(playerGames).values(
    resolvedGames.map((g) => ({
      playerId: targetId!,
      gameId: g.id,
    }))
  );

  const player = await getPlayerById(targetId);
  if (!player) {
    throw new Error("Failed to retrieve saved player profile.");
  }
  return player;
}

export async function getLessons(filters?: {
  gameSlug?: string;
  difficulty?: string;
}): Promise<LessonRecord[]> {
  if (!isDatabaseConfigured()) {
    const store = readLocalStore();
    const gameMap = new Map(store.games.map((g) => [g.id, g]));
    return store.lessons
      .map((l) => {
        const g = gameMap.get(l.gameId);
        return {
          ...l,
          gameName: g?.name ?? "Gaming",
          gameSlug: g?.slug ?? "general",
        };
      })
      .filter((l) => {
        if (filters?.gameSlug && filters.gameSlug !== "all" && l.gameSlug !== filters.gameSlug) {
          return false;
        }
        if (filters?.difficulty && filters.difficulty !== "all" && l.difficulty !== filters.difficulty) {
          return false;
        }
        return true;
      });
  }

  await ensureDbSeeded();
  const db = getDb();
  const rows = await db
    .select({
      lesson: lessons,
      game: games,
    })
    .from(lessons)
    .innerJoin(games, eq(lessons.gameId, games.id));

  return rows
    .map(({ lesson, game }) => ({
      id: lesson.id,
      gameId: lesson.gameId,
      gameName: game.name,
      gameSlug: game.slug,
      title: lesson.title,
      topic: lesson.topic,
      difficulty: lesson.difficulty as ExperienceLevel,
      content: lesson.content,
      estimatedDuration: lesson.estimatedDuration,
      isSample: lesson.isSample,
      createdAt: lesson.createdAt.toISOString(),
    }))
    .filter((l) => {
      if (filters?.gameSlug && filters.gameSlug !== "all" && l.gameSlug !== filters.gameSlug) {
        return false;
      }
      if (filters?.difficulty && filters.difficulty !== "all" && l.difficulty !== filters.difficulty) {
        return false;
      }
      return true;
    });
}

export async function getLessonById(lessonId: string): Promise<LessonRecord | null> {
  const all = await getLessons();
  return all.find((l) => l.id === lessonId) ?? null;
}

export async function getActiveLearningPlan(playerId: string): Promise<LearningPlanRecord | null> {
  if (!isValidUuid(playerId)) return null;
  if (!isDatabaseConfigured()) {
    const store = readLocalStore();
    const plans = store.learningPlans
      .filter((p) => p.playerId === playerId && p.status === "active")
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return plans[0] ?? null;
  }

  await ensureDbSeeded();
  const db = getDb();
  const [row] = await db
    .select()
    .from(learningPlans)
    .where(and(eq(learningPlans.playerId, playerId), eq(learningPlans.status, "active")))
    .orderBy(desc(learningPlans.createdAt))
    .limit(1);

  if (!row) return null;
  return {
    id: row.id,
    playerId: row.playerId,
    gameId: row.gameId,
    planData: row.planData,
    status: row.status as LearningPlanRecord["status"],
    createdAt: row.createdAt.toISOString(),
  };
}

export async function saveLearningPlan(
  playerId: string,
  planData: LearningPlanData,
  gameId: string | null = null
): Promise<LearningPlanRecord> {
  if (!isDatabaseConfigured()) {
    const store = readLocalStore();
    for (const p of store.learningPlans) {
      if (p.playerId === playerId && p.status === "active") {
        p.status = "archived";
      }
    }
    const record: LearningPlanRecord = {
      id: randomUUID(),
      playerId,
      gameId,
      planData,
      status: "active",
      createdAt: new Date().toISOString(),
    };
    store.learningPlans.push(record);
    writeLocalStore(store);
    return record;
  }

  await ensureDbSeeded();
  const db = getDb();
  await db
    .update(learningPlans)
    .set({ status: "archived" })
    .where(and(eq(learningPlans.playerId, playerId), eq(learningPlans.status, "active")));

  const [inserted] = await db
    .insert(learningPlans)
    .values({
      playerId,
      gameId,
      planData,
      status: "active",
    })
    .returning();

  return {
    id: inserted.id,
    playerId: inserted.playerId,
    gameId: inserted.gameId,
    planData: inserted.planData,
    status: inserted.status as LearningPlanRecord["status"],
    createdAt: inserted.createdAt.toISOString(),
  };
}

export async function toggleRoadmapDay(
  playerId: string,
  planId: string,
  day: number,
  completed: boolean
): Promise<LearningPlanRecord | null> {
  if (!isValidUuid(playerId) || !isValidUuid(planId)) return null;
  if (!isDatabaseConfigured()) {
    const store = readLocalStore();
    const plan = store.learningPlans.find((p) => p.id === planId && p.playerId === playerId);
    if (!plan) return null;
    plan.planData = {
      ...plan.planData,
      days: plan.planData.days.map((d) =>
        d.day === day ? { ...d, completed } : d
      ),
    };
    writeLocalStore(store);
    return plan;
  }

  await ensureDbSeeded();
  const db = getDb();
  const [plan] = await db
    .select()
    .from(learningPlans)
    .where(and(eq(learningPlans.id, planId), eq(learningPlans.playerId, playerId)));
  if (!plan) return null;

  const updatedPlanData: LearningPlanData = {
    ...plan.planData,
    days: plan.planData.days.map((d) => (d.day === day ? { ...d, completed } : d)),
  };

  const [updated] = await db
    .update(learningPlans)
    .set({ planData: updatedPlanData })
    .where(eq(learningPlans.id, plan.id))
    .returning();

  return {
    id: updated.id,
    playerId: updated.playerId,
    gameId: updated.gameId,
    planData: updated.planData,
    status: updated.status as LearningPlanRecord["status"],
    createdAt: updated.createdAt.toISOString(),
  };
}

export async function getQuests(playerId: string): Promise<QuestRecord[]> {
  if (!isValidUuid(playerId)) return [];
  const allGames = await listGames();
  const gameMap = new Map(allGames.map((g) => [g.id, g.name]));

  if (!isDatabaseConfigured()) {
    const store = readLocalStore();
    return store.quests
      .filter((q) => q.playerId === playerId)
      .map((q) => ({
        ...q,
        gameName: (q.gameId && gameMap.get(q.gameId)) || "General",
      }));
  }

  await ensureDbSeeded();
  const db = getDb();
  const rows = await db.select().from(quests).where(eq(quests.playerId, playerId));
  return rows.map((q) => ({
    id: q.id,
    playerId: q.playerId,
    lessonId: q.lessonId,
    gameId: q.gameId,
    gameName: (q.gameId && gameMap.get(q.gameId)) || "General",
    title: q.title,
    description: q.description,
    learningObjective: q.learningObjective,
    estimatedDuration: q.estimatedDuration,
    status: q.status as QuestStatus,
    createdAt: q.createdAt.toISOString(),
  }));
}

export async function syncStarterQuestsForPlayer(
  player: PlayerRecord,
  plan: LearningPlanRecord
): Promise<QuestRecord[]> {
  const existing = await getQuests(player.id);
  if (existing.length > 0) return existing;

  const allGames = await listGames();
  const allLessons = await getLessons();
  const slugToGame = new Map(allGames.map((g) => [g.slug, g]));

  const questsToCreate = plan.planData.days.slice(0, 5).map((day) => {
    const game = slugToGame.get(day.gameSlug) ?? player.games[0] ?? allGames[0];
    const matchingLesson = allLessons.find((l) => l.gameId === game.id);
    return {
      playerId: player.id,
      lessonId: matchingLesson?.id ?? null,
      gameId: game.id,
      title: `Day ${day.day}: ${day.topic}`,
      description: day.description,
      learningObjective: day.learningObjective,
      estimatedDuration: day.estimatedDuration,
      status: (day.completed ? "completed" : "pending") as QuestStatus,
    };
  });

  if (!isDatabaseConfigured()) {
    const store = readLocalStore();
    const now = new Date().toISOString();
    const created = questsToCreate.map((q) => ({
      id: randomUUID(),
      ...q,
      createdAt: now,
    }));
    store.quests.push(...created);
    writeLocalStore(store);
    return getQuests(player.id);
  }

  await ensureDbSeeded();
  const db = getDb();
  await db.insert(quests).values(questsToCreate);
  return getQuests(player.id);
}

export async function replacePlayerQuestsFromPlan(
  player: PlayerRecord,
  plan: LearningPlanRecord
): Promise<QuestRecord[]> {
  if (!isDatabaseConfigured()) {
    const store = readLocalStore();
    store.quests = store.quests.filter((q) => q.playerId !== player.id);
    writeLocalStore(store);
  } else {
    await ensureDbSeeded();
    const db = getDb();
    await db.delete(quests).where(eq(quests.playerId, player.id));
  }
  return syncStarterQuestsForPlayer(player, plan);
}

export async function updateQuestStatus(
  playerId: string,
  questId: string,
  status: QuestStatus
): Promise<QuestRecord | null> {
  if (!isValidUuid(playerId) || !isValidUuid(questId)) return null;
  if (!isDatabaseConfigured()) {
    const store = readLocalStore();
    const quest = store.quests.find((q) => q.id === questId && q.playerId === playerId);
    if (!quest) return null;
    quest.status = status;

    const existingProg = store.playerProgress.find(
      (p) => p.playerId === playerId && p.activityType === "quest" && p.activityId === questId
    );
    if (status === "completed") {
      if (existingProg) {
        existingProg.completionStatus = "completed";
        existingProg.completedAt = new Date().toISOString();
      } else {
        store.playerProgress.push({
          id: randomUUID(),
          playerId,
          activityType: "quest",
          activityId: questId,
          completionStatus: "completed",
          completedAt: new Date().toISOString(),
        });
      }
    } else if (existingProg) {
      store.playerProgress = store.playerProgress.filter((p) => p.id !== existingProg.id);
    }

    writeLocalStore(store);
    const list = await getQuests(playerId);
    return list.find((q) => q.id === questId) ?? null;
  }

  await ensureDbSeeded();
  const db = getDb();
  const [updated] = await db
    .update(quests)
    .set({ status })
    .where(and(eq(quests.id, questId), eq(quests.playerId, playerId)))
    .returning();
  if (!updated) return null;

  if (status === "completed") {
    await db
      .insert(playerProgress)
      .values({
        playerId,
        activityType: "quest",
        activityId: questId,
        completionStatus: "completed",
        completedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [playerProgress.playerId, playerProgress.activityType, playerProgress.activityId],
        set: { completionStatus: "completed", completedAt: new Date() },
      });
  } else {
    await db
      .delete(playerProgress)
      .where(
        and(
          eq(playerProgress.playerId, playerId),
          eq(playerProgress.activityType, "quest"),
          eq(playerProgress.activityId, questId)
        )
      );
  }

  const list = await getQuests(playerId);
  return list.find((q) => q.id === questId) ?? null;
}

export async function getPlayerProgress(playerId: string): Promise<PlayerProgressRecord[]> {
  if (!isValidUuid(playerId)) return [];
  if (!isDatabaseConfigured()) {
    return readLocalStore().playerProgress.filter((p) => p.playerId === playerId);
  }
  await ensureDbSeeded();
  const db = getDb();
  const rows = await db
    .select()
    .from(playerProgress)
    .where(eq(playerProgress.playerId, playerId));
  return rows.map((r) => ({
    id: r.id,
    playerId: r.playerId,
    activityType: r.activityType as PlayerProgressRecord["activityType"],
    activityId: r.activityId,
    completionStatus: r.completionStatus as PlayerProgressRecord["completionStatus"],
    completedAt: r.completedAt ? r.completedAt.toISOString() : null,
  }));
}

export async function markLessonProgress(
  playerId: string,
  lessonId: string,
  completed: boolean
): Promise<PlayerProgressRecord[]> {
  if (!isValidUuid(playerId) || !isValidUuid(lessonId)) return [];
  if (!isDatabaseConfigured()) {
    const store = readLocalStore();
    store.playerProgress = store.playerProgress.filter(
      (p) =>
        !(p.playerId === playerId && p.activityType === "lesson" && p.activityId === lessonId)
    );
    if (completed) {
      store.playerProgress.push({
        id: randomUUID(),
        playerId,
        activityType: "lesson",
        activityId: lessonId,
        completionStatus: "completed",
        completedAt: new Date().toISOString(),
      });
    }
    writeLocalStore(store);
    return getPlayerProgress(playerId);
  }

  await ensureDbSeeded();
  const db = getDb();
  if (completed) {
    await db
      .insert(playerProgress)
      .values({
        playerId,
        activityType: "lesson",
        activityId: lessonId,
        completionStatus: "completed",
        completedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [playerProgress.playerId, playerProgress.activityType, playerProgress.activityId],
        set: { completionStatus: "completed", completedAt: new Date() },
      });
  } else {
    await db
      .delete(playerProgress)
      .where(
        and(
          eq(playerProgress.playerId, playerId),
          eq(playerProgress.activityType, "lesson"),
          eq(playerProgress.activityId, lessonId)
        )
      );
  }
  return getPlayerProgress(playerId);
}

export async function getQuizzes(gameSlug?: string): Promise<QuizDefinition[]> {
  const allGames = await listGames();
  const slugToId = new Map(allGames.map((g) => [g.slug, g.id]));
  return SEED_QUIZZES.map((q) => ({
    ...q,
    gameId: slugToId.get(q.gameSlug) ?? q.gameId,
  })).filter((q) => (!gameSlug || gameSlug === "all" ? true : q.gameSlug === gameSlug));
}

export async function getQuizById(quizId: string): Promise<QuizDefinition | null> {
  const all = await getQuizzes();
  return all.find((q) => q.id === quizId) ?? null;
}

export async function saveQuizAttempt(input: {
  playerId: string;
  gameId: string;
  topic: string;
  score: number;
  totalQuestions: number;
  answers: QuizAttemptAnswer[];
}): Promise<QuizAttemptRecord> {
  const allGames = await listGames();
  const gameName = allGames.find((g) => g.id === input.gameId)?.name ?? "Gaming";

  if (!isDatabaseConfigured()) {
    const store = readLocalStore();
    const record: QuizAttemptRecord = {
      id: randomUUID(),
      playerId: input.playerId,
      gameId: input.gameId,
      gameName,
      topic: input.topic,
      score: input.score,
      totalQuestions: input.totalQuestions,
      answers: input.answers,
      createdAt: new Date().toISOString(),
    };
    store.quizAttempts.push(record);
    writeLocalStore(store);
    return record;
  }

  await ensureDbSeeded();
  const db = getDb();
  const [inserted] = await db
    .insert(quizAttempts)
    .values({
      playerId: input.playerId,
      gameId: input.gameId,
      topic: input.topic,
      score: input.score,
      totalQuestions: input.totalQuestions,
      answers: input.answers,
    })
    .returning();

  return {
    id: inserted.id,
    playerId: inserted.playerId,
    gameId: inserted.gameId,
    gameName,
    topic: inserted.topic,
    score: inserted.score,
    totalQuestions: inserted.totalQuestions,
    answers: inserted.answers,
    createdAt: inserted.createdAt.toISOString(),
  };
}

export async function getQuizAttempts(playerId: string): Promise<QuizAttemptRecord[]> {
  if (!isValidUuid(playerId)) return [];
  const allGames = await listGames();
  const gameMap = new Map(allGames.map((g) => [g.id, g.name]));

  if (!isDatabaseConfigured()) {
    return readLocalStore()
      .quizAttempts.filter((a) => a.playerId === playerId)
      .map((a) => ({ ...a, gameName: gameMap.get(a.gameId) ?? a.gameName }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  await ensureDbSeeded();
  const db = getDb();
  const rows = await db
    .select()
    .from(quizAttempts)
    .where(eq(quizAttempts.playerId, playerId))
    .orderBy(desc(quizAttempts.createdAt));

  return rows.map((r) => ({
    id: r.id,
    playerId: r.playerId,
    gameId: r.gameId,
    gameName: gameMap.get(r.gameId) ?? "Gaming",
    topic: r.topic,
    score: r.score,
    totalQuestions: r.totalQuestions,
    answers: r.answers,
    createdAt: r.createdAt.toISOString(),
  }));
}

export async function getChatSessions(playerId: string): Promise<ChatSessionRecord[]> {
  if (!isValidUuid(playerId)) return [];
  if (!isDatabaseConfigured()) {
    return readLocalStore()
      .chatSessions.filter((s) => s.playerId === playerId)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  await ensureDbSeeded();
  const db = getDb();
  const rows = await db
    .select()
    .from(chatSessions)
    .where(eq(chatSessions.playerId, playerId))
    .orderBy(desc(chatSessions.updatedAt));

  return rows.map((r) => ({
    id: r.id,
    playerId: r.playerId,
    title: r.title,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  }));
}

export async function createChatSession(
  playerId: string,
  title: string
): Promise<ChatSessionRecord> {
  if (!isDatabaseConfigured()) {
    const store = readLocalStore();
    const now = new Date().toISOString();
    const record: ChatSessionRecord = {
      id: randomUUID(),
      playerId,
      title,
      createdAt: now,
      updatedAt: now,
    };
    store.chatSessions.push(record);
    writeLocalStore(store);
    return record;
  }

  await ensureDbSeeded();
  const db = getDb();
  const [inserted] = await db
    .insert(chatSessions)
    .values({ playerId, title })
    .returning();

  return {
    id: inserted.id,
    playerId: inserted.playerId,
    title: inserted.title,
    createdAt: inserted.createdAt.toISOString(),
    updatedAt: inserted.updatedAt.toISOString(),
  };
}

export async function getChatMessages(sessionId: string): Promise<ChatMessageRecord[]> {
  if (!isValidUuid(sessionId)) return [];
  if (!isDatabaseConfigured()) {
    return readLocalStore()
      .chatMessages.filter((m) => m.sessionId === sessionId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  await ensureDbSeeded();
  const db = getDb();
  const rows = await db
    .select()
    .from(chatMessages)
    .where(eq(chatMessages.sessionId, sessionId))
    .orderBy(chatMessages.createdAt);

  return rows.map((r) => ({
    id: r.id,
    sessionId: r.sessionId,
    role: r.role as "user" | "assistant",
    content: r.content,
    createdAt: r.createdAt.toISOString(),
  }));
}

export async function appendChatMessage(
  sessionId: string,
  role: "user" | "assistant",
  content: string
): Promise<ChatMessageRecord> {
  if (!isDatabaseConfigured()) {
    const store = readLocalStore();
    const now = new Date().toISOString();
    const record: ChatMessageRecord = {
      id: randomUUID(),
      sessionId,
      role,
      content,
      createdAt: now,
    };
    store.chatMessages.push(record);
    const session = store.chatSessions.find((s) => s.id === sessionId);
    if (session) session.updatedAt = now;
    writeLocalStore(store);
    return record;
  }

  await ensureDbSeeded();
  const db = getDb();
  const [inserted] = await db
    .insert(chatMessages)
    .values({ sessionId, role, content })
    .returning();

  await db
    .update(chatSessions)
    .set({ updatedAt: new Date() })
    .where(eq(chatSessions.id, sessionId));

  return {
    id: inserted.id,
    sessionId: inserted.sessionId,
    role: inserted.role as "user" | "assistant",
    content: inserted.content,
    createdAt: inserted.createdAt.toISOString(),
  };
}

export async function getResearchSources(playerId: string): Promise<ResearchSourceRecord[]> {
  if (!isValidUuid(playerId)) return [];
  if (!isDatabaseConfigured()) {
    return readLocalStore()
      .researchSources.filter((r) => r.playerId === playerId)
      .sort((a, b) => b.retrievedAt.localeCompare(a.retrievedAt));
  }

  await ensureDbSeeded();
  const db = getDb();
  const rows = await db
    .select()
    .from(researchSources)
    .where(eq(researchSources.playerId, playerId))
    .orderBy(desc(researchSources.retrievedAt));

  return rows.map((r) => ({
    id: r.id,
    playerId: r.playerId,
    gameId: r.gameId,
    title: r.title,
    sourceUrl: r.sourceUrl,
    summary: r.summary,
    retrievedAt: r.retrievedAt.toISOString(),
  }));
}

export async function saveResearchSources(
  playerId: string,
  items: Array<{ gameId?: string | null; title: string; sourceUrl: string; summary: string }>
): Promise<ResearchSourceRecord[]> {
  if (items.length === 0) return [];

  if (!isDatabaseConfigured()) {
    const store = readLocalStore();
    const now = new Date().toISOString();
    const inserted = items.map((item) => ({
      id: randomUUID(),
      playerId,
      gameId: item.gameId ?? null,
      title: item.title,
      sourceUrl: item.sourceUrl,
      summary: item.summary,
      retrievedAt: now,
    }));
    store.researchSources.push(...inserted);
    writeLocalStore(store);
    return inserted;
  }

  await ensureDbSeeded();
  const db = getDb();
  const inserted = await db
    .insert(researchSources)
    .values(
      items.map((item) => ({
        playerId,
        gameId: item.gameId ?? null,
        title: item.title,
        sourceUrl: item.sourceUrl,
        summary: item.summary,
      }))
    )
    .returning();

  return inserted.map((r) => ({
    id: r.id,
    playerId: r.playerId,
    gameId: r.gameId,
    title: r.title,
    sourceUrl: r.sourceUrl,
    summary: r.summary,
    retrievedAt: r.retrievedAt.toISOString(),
  }));
}

export async function resetPlayerDemoData(playerId: string): Promise<void> {
  if (!isValidUuid(playerId)) return;
  if (!isDatabaseConfigured()) {
    const store = readLocalStore();
    const sessionIds = new Set(
      store.chatSessions.filter((s) => s.playerId === playerId).map((s) => s.id)
    );
    store.players = store.players.filter((p) => p.id !== playerId);
    store.learningPlans = store.learningPlans.filter((p) => p.playerId !== playerId);
    store.quests = store.quests.filter((q) => q.playerId !== playerId);
    store.quizAttempts = store.quizAttempts.filter((a) => a.playerId !== playerId);
    store.playerProgress = store.playerProgress.filter((p) => p.playerId !== playerId);
    store.chatSessions = store.chatSessions.filter((s) => s.playerId !== playerId);
    store.chatMessages = store.chatMessages.filter((m) => !sessionIds.has(m.sessionId));
    store.researchSources = store.researchSources.filter((r) => r.playerId !== playerId);
    writeLocalStore(store);
    return;
  }

  await ensureDbSeeded();
  const db = getDb();
  const sessions = await db
    .select({ id: chatSessions.id })
    .from(chatSessions)
    .where(eq(chatSessions.playerId, playerId));
  if (sessions.length > 0) {
    await db
      .delete(chatMessages)
      .where(inArray(chatMessages.sessionId, sessions.map((s) => s.id)));
  }
  await db.delete(players).where(eq(players.id, playerId));
}
