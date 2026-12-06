"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, Clock, GraduationCap } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { XploMascot } from "@/components/mascot/XploMascot";
import { GameIcon } from "@/components/ui/game-icon";
import type { GameRecord, LessonRecord } from "@/types/xplo";
import { cn } from "@/lib/utils/cn";

interface AcademyClientProps {
  lessons: LessonRecord[];
  games: GameRecord[];
  completedLessonIds: string[];
}

const DIFFICULTIES = ["all", "Beginner", "Intermediate", "Advanced"] as const;

export function AcademyClient({
  lessons,
  games,
  completedLessonIds,
}: AcademyClientProps) {
  const [selectedGame, setSelectedGame] = useState<string>("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("all");

  const primaryGames = useMemo(
    () =>
      games.filter((g) =>
        ["valorant", "bgmi", "fortnite", "minecraft"].includes(g.slug)
      ),
    [games]
  );

  const filtered = useMemo(() => {
    return lessons.filter((l) => {
      if (selectedGame !== "all" && l.gameSlug !== selectedGame) return false;
      if (selectedDifficulty !== "all" && l.difficulty !== selectedDifficulty)
        return false;
      return true;
    });
  }, [lessons, selectedGame, selectedDifficulty]);

  const completedSet = new Set(completedLessonIds);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#121622] p-6">
        <div className="space-y-2">
          <Badge variant="default">
            <GraduationCap className="h-3.5 w-3.5 text-[#22D3EE]" />
            XPLO Academy • Curated Sample Library
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            Structured Gaming Lessons
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">
            Build fundamentals step by step with focused lessons, practical drills,
            and linked Arena knowledge checks.
          </p>
        </div>
        <XploMascot state="reading" size="medium" />
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedGame("all")}
            className={cn(
              "rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
              selectedGame === "all"
                ? "border-[#8B5CF6] bg-[#7C3AED]/20 text-white"
                : "border-white/10 bg-[#121622] text-slate-400 hover:text-white"
            )}
          >
            All Games
          </button>
          {primaryGames.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setSelectedGame(g.slug)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                selectedGame === g.slug
                  ? "border-[#22D3EE] bg-[#22D3EE]/15 text-white"
                  : "border-white/10 bg-[#121622] text-slate-400 hover:text-white"
              )}
            >
              <GameIcon slug={g.slug} className="h-3.5 w-3.5" />
              {g.name}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {DIFFICULTIES.map((diff) => (
            <button
              key={diff}
              type="button"
              onClick={() => setSelectedDifficulty(diff)}
              className={cn(
                "rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                selectedDifficulty === diff
                  ? "border-[#8B5CF6] bg-[#7C3AED]/20 text-white"
                  : "border-white/10 bg-[#121622] text-slate-400 hover:text-white"
              )}
            >
              {diff === "all" ? "All Levels" : diff}
            </button>
          ))}
        </div>
      </div>

      {/* Lessons Grid */}
      {filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center space-y-3">
            <XploMascot state="peeking" size="medium" />
            <CardTitle>No lessons match these filters</CardTitle>
            <CardDescription>
              Try switching back to All Games or All Levels to view available lessons.
            </CardDescription>
            <Button
              variant="outline"
              onClick={() => {
                setSelectedGame("all");
                setSelectedDifficulty("all");
              }}
            >
              Reset Filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((lesson) => {
            const isCompleted = completedSet.has(lesson.id);
            return (
              <Card
                key={lesson.id}
                className={cn(
                  "flex flex-col justify-between transition-colors",
                  isCompleted
                    ? "border-emerald-500/35 bg-emerald-950/10"
                    : "hover:border-[#8B5CF6]/45"
                )}
              >
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="cyan">
                        <GameIcon slug={lesson.gameSlug} className="h-3 w-3" />
                        {lesson.gameName}
                      </Badge>
                      <Badge variant="outline">{lesson.difficulty}</Badge>
                      {lesson.isSample && (
                        <Badge variant="outline" className="text-[11px]">
                          Sample
                        </Badge>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-400 tabular-nums">
                      <Clock className="h-3.5 w-3.5 text-[#22D3EE]" />
                      {lesson.estimatedDuration} min
                    </span>
                  </div>
                  <CardTitle className="pt-2">{lesson.title}</CardTitle>
                  <CardDescription>Topic: {lesson.topic}</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-between pt-2">
                  {isCompleted ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" />
                      Completed
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                      <BookOpen className="h-4 w-4" />
                      Ready to learn
                    </span>
                  )}

                  <Button asChild size="sm" variant={isCompleted ? "secondary" : "default"}>
                    <Link href={`/academy/${lesson.id}`}>
                      {isCompleted ? "Review Lesson" : "Start Lesson"}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
