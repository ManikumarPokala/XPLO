"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  CircleDot,
  Clock,
  PlayCircle,
  RotateCcw,
  Target,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { XploMascot } from "@/components/mascot/XploMascot";
import { GameIcon } from "@/components/ui/game-icon";
import type { QuestRecord, QuestStatus } from "@/types/xplo";
import { cn } from "@/lib/utils/cn";

interface QuestsClientProps {
  initialQuests: QuestRecord[];
}

export function QuestsClient({ initialQuests }: QuestsClientProps) {
  const [quests, setQuests] = useState<QuestRecord[]>(initialQuests);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const completedCount = quests.filter((q) => q.status === "completed").length;
  const pct =
    quests.length > 0 ? Math.round((completedCount / quests.length) * 100) : 0;

  const updateStatus = async (questId: string, status: QuestStatus) => {
    setUpdatingId(questId);
    setError(null);
    try {
      const res = await fetch("/api/learning/quests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questId, status }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to update quest status.");
        return;
      }
      setQuests((prev) => prev.map((q) => (q.id === questId ? data.quest : q)));
    } catch {
      setError("Network error while updating quest.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <Card className="border-white/10">
        <CardContent className="flex flex-col sm:flex-row items-center justify-between gap-6 p-6">
          <div className="space-y-2 flex-1">
            <Badge variant="cyan">
              <Target className="h-3 w-3" />
              XPLO Quests
            </Badge>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              Daily &amp; Roadmap Activities
            </h1>
            <p className="text-sm text-slate-400">
              Turn your roadmap into concrete practice sessions and track each
              completed objective.
            </p>
            <div className="max-w-md pt-2 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Quest Completion</span>
                <span className="text-white font-semibold tabular-nums">
                  {completedCount}/{quests.length} ({pct}%)
                </span>
              </div>
              <Progress value={pct} />
            </div>
          </div>
          <XploMascot
            state={
              quests.length > 0 && completedCount === quests.length
                ? "trophy"
                : "checklist"
            }
            size="medium"
          />
        </CardContent>
      </Card>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
        >
          {error}
        </div>
      )}

      {quests.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center text-center py-12 space-y-4">
            <XploMascot state="peeking" size="medium" />
            <CardTitle>No quests generated yet</CardTitle>
            <CardDescription>
              Visit your Dashboard or Welcome screen to generate your 7-day learning
              roadmap and starter quests.
            </CardDescription>
            <Button asChild>
              <Link href="/dashboard">Go to Dashboard</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {quests.map((quest) => {
            const isCompleted = quest.status === "completed";
            const isInProgress = quest.status === "in_progress";
            const isBusy = updatingId === quest.id;

            return (
              <Card
                key={quest.id}
                className={cn(
                  "transition-colors",
                  isCompleted
                    ? "border-emerald-500/35 bg-emerald-950/10"
                    : isInProgress
                    ? "border-[#22D3EE]/40"
                    : "hover:border-white/20"
                )}
              >
                <CardContent className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 sm:p-6">
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="default">
                        <GameIcon slug={quest.gameName} className="h-3 w-3" />
                        {quest.gameName}
                      </Badge>
                      <Badge
                        variant={
                          isCompleted
                            ? "success"
                            : isInProgress
                            ? "cyan"
                            : "outline"
                        }
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : isInProgress ? (
                          <PlayCircle className="h-3 w-3" />
                        ) : (
                          <CircleDot className="h-3 w-3" />
                        )}
                        {isCompleted
                          ? "Completed"
                          : isInProgress
                          ? "In Progress"
                          : "Pending"}
                      </Badge>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-400 tabular-nums">
                        <Clock className="h-3.5 w-3.5 text-[#22D3EE]" />
                        {quest.estimatedDuration} min
                      </span>
                    </div>

                    <h2 className="text-lg font-semibold text-white">
                      {quest.title}
                    </h2>
                    <p className="text-sm text-slate-300">{quest.description}</p>
                    <p className="text-xs text-slate-400">
                      <span className="font-medium text-slate-300">Objective:</span>{" "}
                      {quest.learningObjective}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    {quest.lessonId && (
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/academy/${quest.lessonId}`}>
                          <BookOpen className="h-3.5 w-3.5" />
                          Linked Lesson
                        </Link>
                      </Button>
                    )}

                    {quest.status === "pending" && (
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={isBusy}
                        onClick={() => updateStatus(quest.id, "in_progress")}
                      >
                        <PlayCircle className="h-3.5 w-3.5 text-[#22D3EE]" />
                        Start Quest
                      </Button>
                    )}

                    {quest.status !== "completed" ? (
                      <Button
                        size="sm"
                        variant="cyan"
                        disabled={isBusy}
                        onClick={() => updateStatus(quest.id, "completed")}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Complete
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={isBusy}
                        onClick={() => updateStatus(quest.id, "pending")}
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Reopen
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
