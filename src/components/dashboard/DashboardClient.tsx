"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bot,
  CalendarCheck2,
  CheckCircle2,
  CircleDashed,
  Clock,
  Compass,
  Lightbulb,
  RefreshCw,
  Swords,
  Target,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { XploMascot } from "@/components/mascot/XploMascot";
import { GameIcon } from "@/components/ui/game-icon";
import type {
  LearningPlanRecord,
  LessonRecord,
  PlayerRecord,
  QuestRecord,
  QuizAttemptRecord,
} from "@/types/xplo";
import { cn } from "@/lib/utils/cn";

interface DashboardClientProps {
  player: PlayerRecord;
  initialPlan: LearningPlanRecord | null;
  lessons: LessonRecord[];
  completedLessonIds: string[];
  quests: QuestRecord[];
  attempts: QuizAttemptRecord[];
}

export function DashboardClient({
  player,
  initialPlan,
  lessons,
  completedLessonIds,
  quests,
  attempts,
}: DashboardClientProps) {
  const [plan, setPlan] = useState<LearningPlanRecord | null>(initialPlan);
  const [togglingDay, setTogglingDay] = useState<number | null>(null);
  const [regenerating, setRegenerating] = useState(false);

  const playerGameIds = new Set(player.games.map((g) => g.id));
  const recommendedLesson =
    lessons.find(
      (l) => playerGameIds.has(l.gameId) && !completedLessonIds.includes(l.id)
    ) ??
    lessons.find((l) => !completedLessonIds.includes(l.id)) ??
    lessons[0];

  const nextQuest = quests.find((q) => q.status !== "completed");
  const latestAttempt = attempts[0] ?? null;

  const completedDays = plan ? plan.planData.days.filter((d) => d.completed).length : 0;
  const totalDays = plan ? plan.planData.days.length : 7;
  const roadmapPct = Math.round((completedDays / Math.max(1, totalDays)) * 100);

  const handleToggleDay = async (dayNumber: number, nextCompleted: boolean) => {
    if (!plan) return;
    setTogglingDay(dayNumber);
    try {
      const res = await fetch("/api/learning/roadmap", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: plan.id,
          day: dayNumber,
          completed: nextCompleted,
        }),
      });
      const data = await res.json();
      if (res.ok && data.plan) {
        setPlan(data.plan);
      }
    } finally {
      setTogglingDay(null);
    }
  };

  const handleGeneratePlan = async (force = false) => {
    setRegenerating(true);
    try {
      const res = await fetch("/api/learning/roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ forceRegenerate: force }),
      });
      const data = await res.json();
      if (res.ok && data.plan) {
        setPlan(data.plan);
      }
    } finally {
      setRegenerating(false);
    }
  };

  const primaryAction = recommendedLesson
    ? {
        label: "Continue Learning",
        title: recommendedLesson.title,
        subtitle: `${recommendedLesson.gameName} • ${recommendedLesson.estimatedDuration} min • ${recommendedLesson.difficulty}`,
        href: `/academy/${recommendedLesson.id}`,
      }
    : nextQuest
    ? {
        label: "Next Active Quest",
        title: nextQuest.title,
        subtitle: `${nextQuest.gameName} • ${nextQuest.estimatedDuration} min`,
        href: "/quests",
      }
    : {
        label: "Test Your Knowledge",
        title: "Take an Arena Quiz",
        subtitle: "5 questions with instant server-scored explanations",
        href: "/arena",
      };

  return (
    <div className="space-y-8">
      {/* Personalized Greeting + Primary Next Action */}
      <section className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-8 border-[#8B5CF6]/25 bg-gradient-to-br from-[#141928] to-[#111521]">
          <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 p-6">
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="cyan">{player.experienceLevel}</Badge>
                <Badge variant="outline">
                  <Clock className="h-3 w-3 text-[#22D3EE]" />
                  {player.dailyLearningTime} / day
                </Badge>
                {player.games.map((g) => (
                  <Badge key={g.id} variant="default">
                    <GameIcon slug={g.slug} className="h-3 w-3" />
                    {g.name}
                  </Badge>
                ))}
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Welcome back, {player.name}
              </h1>

              <div className="flex items-start gap-2.5 rounded-xl border border-white/8 bg-[#0D101A]/75 px-3.5 py-2.5 text-sm text-slate-300 max-w-xl">
                <Lightbulb className="h-4 w-4 shrink-0 text-[#22D3EE] mt-0.5" />
                <div>
                  <span className="font-semibold text-[#22D3EE]">
                    XPLO Recommendation:
                  </span>{" "}
                  {primaryAction.title}{" "}
                  <span className="text-slate-400">({primaryAction.subtitle})</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button asChild>
                  <Link href={primaryAction.href}>
                    {primaryAction.label}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="secondary">
                  <Link href="/mentor">
                    <Bot className="h-4 w-4 text-[#22D3EE]" />
                    Ask XPLO Mentor
                  </Link>
                </Button>
              </div>
            </div>

            <div className="hidden sm:flex shrink-0 flex-col items-center">
              <XploMascot state="idea" size="medium" />
            </div>
          </CardContent>
        </Card>

        {/* Key Progress Snapshot */}
        <Card className="lg:col-span-4">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Learning Progress</CardTitle>
              <CalendarCheck2 className="h-4 w-4 text-[#22D3EE]" />
            </div>
            <CardDescription>Saved session activity</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">7-Day Roadmap</span>
                <span className="font-semibold text-white tabular-nums">
                  {completedDays}/{totalDays} days ({roadmapPct}%)
                </span>
              </div>
              <Progress value={roadmapPct} />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="rounded-xl border border-white/8 bg-[#0D101A] p-3">
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <BookOpen className="h-3.5 w-3.5 text-purple-300" />
                  Lessons
                </div>
                <div className="mt-1 text-xl font-bold text-white tabular-nums">
                  {completedLessonIds.length}
                  <span className="text-xs font-normal text-slate-500">
                    /{lessons.length}
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-white/8 bg-[#0D101A] p-3">
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Swords className="h-3.5 w-3.5 text-[#22D3EE]" />
                  Recent Quiz
                </div>
                <div className="mt-1 text-xl font-bold text-white tabular-nums">
                  {latestAttempt
                    ? `${latestAttempt.score}/${latestAttempt.totalQuestions}`
                    : "—"}
                </div>
                <div className="text-[11px] text-slate-500 truncate">
                  {latestAttempt ? latestAttempt.gameName : "No quizzes yet"}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Current 7-Day Learning Roadmap */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl font-bold text-white">
                Current 7-Day Learning Roadmap
              </h2>
              {plan && (
                <Badge variant={plan.planData.source === "deepseek" ? "cyan" : "warning"}>
                  {plan.planData.source === "deepseek" ? "AI Roadmap" : "Sample Plan"}
                </Badge>
              )}
            </div>
            <p className="mt-1 text-sm text-slate-400">
              {plan
                ? plan.planData.summary
                : "Generate your 7-day starter roadmap tailored to your profile."}
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => handleGeneratePlan(Boolean(plan))}
            disabled={regenerating}
          >
            <RefreshCw className={cn("h-3.5 w-3.5", regenerating && "animate-spin")} />
            {plan ? "Regenerate Plan" : "Generate Roadmap"}
          </Button>
        </div>

        {!plan ? (
          <Card>
            <CardContent className="flex flex-col sm:flex-row items-center gap-6 p-6">
              <XploMascot state="checklist" size="medium" />
              <div className="space-y-3">
                <CardTitle>No active roadmap yet</CardTitle>
                <CardDescription>
                  Click Generate Roadmap to build a 7-day learning path around{" "}
                  {player.games.map((g) => g.name).join(", ")}.
                </CardDescription>
                <Button onClick={() => handleGeneratePlan(false)} disabled={regenerating}>
                  Generate 7-Day Roadmap
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3.5 md:grid-cols-2 lg:grid-cols-3">
            {plan.planData.days.map((day) => (
              <Card
                key={day.day}
                className={cn(
                  "flex flex-col justify-between transition-colors",
                  day.completed
                    ? "border-emerald-500/35 bg-emerald-950/12"
                    : "hover:border-[#8B5CF6]/40"
                )}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Badge variant={day.completed ? "success" : "default"}>
                        Day {day.day}
                      </Badge>
                      <span className="inline-flex items-center rounded-lg border border-white/8 bg-white/4 p-1">
                        <GameIcon slug={day.gameSlug} className="h-3.5 w-3.5" />
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-400 tabular-nums">
                      <Clock className="h-3.5 w-3.5 text-[#22D3EE]" />
                      {day.estimatedDuration} min
                    </span>
                  </div>
                  <CardTitle className="text-base pt-1.5">{day.topic}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <CardDescription className="text-xs">
                    {day.description}
                  </CardDescription>
                  <div className="text-xs text-slate-300 bg-white/4 border border-white/6 rounded-lg px-2.5 py-2">
                    <span className="font-medium text-slate-200">Goal:</span>{" "}
                    {day.learningObjective}
                  </div>
                  <Button
                    size="sm"
                    variant={day.completed ? "secondary" : "outline"}
                    className="w-full"
                    disabled={togglingDay === day.day}
                    onClick={() => handleToggleDay(day.day, !day.completed)}
                  >
                    {day.completed ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        Completed
                      </>
                    ) : (
                      <>
                        <CircleDashed className="h-4 w-4 text-slate-400" />
                        Mark Day Complete
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Quick Module Shortcuts */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/academy" className="group">
          <Card className="h-full hover:border-[#8B5CF6]/50 transition-colors">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-purple-500/25 bg-purple-500/12">
                  <BookOpen className="h-4 w-4 text-purple-300" />
                </span>
                <ArrowUpRight className="h-4 w-4 text-slate-500 group-hover:text-[#22D3EE] transition-colors" />
              </div>
              <CardTitle className="text-base pt-2">XPLO Academy</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-xs">
                Browse {lessons.length} curated lessons across supported games.
              </CardDescription>
            </CardContent>
          </Card>
        </Link>

        <Link href="/quests" className="group">
          <Card className="h-full hover:border-[#8B5CF6]/50 transition-colors">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/12">
                  <Target className="h-4 w-4 text-emerald-300" />
                </span>
                <ArrowUpRight className="h-4 w-4 text-slate-500 group-hover:text-[#22D3EE] transition-colors" />
              </div>
              <CardTitle className="text-base pt-2">XPLO Quests</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-xs">
                {quests.filter((q) => q.status === "completed").length} of{" "}
                {quests.length} roadmap quests completed.
              </CardDescription>
            </CardContent>
          </Card>
        </Link>

        <Link href="/arena" className="group">
          <Card className="h-full hover:border-[#8B5CF6]/50 transition-colors">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-500/25 bg-amber-500/12">
                  <Swords className="h-4 w-4 text-amber-300" />
                </span>
                <ArrowUpRight className="h-4 w-4 text-slate-500 group-hover:text-[#22D3EE] transition-colors" />
              </div>
              <CardTitle className="text-base pt-2">XPLO Arena</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-xs">
                Take 5-question quizzes scored securely on the server.
              </CardDescription>
            </CardContent>
          </Card>
        </Link>

        <Link href="/discover" className="group">
          <Card className="h-full hover:border-[#8B5CF6]/50 transition-colors">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-500/25 bg-cyan-500/12">
                  <Compass className="h-4 w-4 text-[#22D3EE]" />
                </span>
                <ArrowUpRight className="h-4 w-4 text-slate-500 group-hover:text-[#22D3EE] transition-colors" />
              </div>
              <CardTitle className="text-base pt-2">XPLO Discover</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-xs">
                Search external gaming guides with verified source links.
              </CardDescription>
            </CardContent>
          </Card>
        </Link>
      </section>
    </div>
  );
}
