import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  LineChart,
  Swords,
  Target,
  TrendingUp,
} from "lucide-react";
import { getSessionPlayerId } from "@/lib/session";
import {
  getActiveLearningPlan,
  getLessons,
  getPlayerById,
  getPlayerProgress,
  getQuests,
  getQuizAttempts,
  getStorageMode,
} from "@/lib/db/store";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { XploMascot } from "@/components/mascot/XploMascot";

export const dynamic = "force-dynamic";

export default async function InsightsPage() {
  const playerId = await getSessionPlayerId();
  const storageMode = getStorageMode();
  const player = playerId ? await getPlayerById(playerId) : null;

  if (!player) {
    return (
      <AppShell storageMode={storageMode}>
        <Card className="mx-auto max-w-2xl">
          <CardContent className="flex flex-col sm:flex-row items-center gap-6 p-8">
            <XploMascot state="insights" size="medium" />
            <div className="space-y-3 text-center sm:text-left">
              <CardTitle>Start onboarding to track XPLO Insights</CardTitle>
              <CardDescription>
                Once you complete lessons, quests, and quizzes, your learning progress
                will appear here.
              </CardDescription>
              <Button asChild>
                <Link href="/onboarding">
                  Start Your Journey
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </AppShell>
    );
  }

  const [plan, lessons, progress, quests, attempts] = await Promise.all([
    getActiveLearningPlan(player.id),
    getLessons(),
    getPlayerProgress(player.id),
    getQuests(player.id),
    getQuizAttempts(player.id),
  ]);

  const completedLessonIds = new Set(
    progress
      .filter((p) => p.activityType === "lesson" && p.completionStatus === "completed")
      .map((p) => p.activityId)
  );

  const lessonsCompleted = completedLessonIds.size;
  const questsCompleted = quests.filter((q) => q.status === "completed").length;
  const roadmapCompleted = plan
    ? plan.planData.days.filter((d) => d.completed).length
    : 0;
  const roadmapTotal = plan ? plan.planData.days.length : 7;
  const roadmapPct = Math.round((roadmapCompleted / Math.max(1, roadmapTotal)) * 100);

  const avgQuizPct =
    attempts.length > 0
      ? Math.round(
          attempts.reduce((acc, a) => acc + (a.score / a.totalQuestions) * 100, 0) /
            attempts.length
        )
      : null;

  const strengths: string[] = [];
  const improvementAreas: string[] = [];

  for (const a of attempts.slice(0, 5)) {
    const pct = Math.round((a.score / a.totalQuestions) * 100);
    if (pct >= 80) {
      strengths.push(
        `${a.gameName} — ${a.topic}: ${a.score}/${a.totalQuestions} (${pct}%)`
      );
    } else {
      improvementAreas.push(
        `Review ${a.gameName} — ${a.topic} (${a.score}/${a.totalQuestions} on assessment)`
      );
    }
  }

  if (lessonsCompleted > 0) {
    strengths.push(
      `Completed ${lessonsCompleted} structured Academy lesson${lessonsCompleted > 1 ? "s" : ""}`
    );
  }
  if (questsCompleted > 0) {
    strengths.push(
      `Completed ${questsCompleted} practical learning quest${questsCompleted > 1 ? "s" : ""}`
    );
  }
  if (lessonsCompleted === 0) {
    improvementAreas.push("Complete your first Academy lesson to build a knowledge baseline.");
  }
  if (attempts.length === 0) {
    improvementAreas.push("Take a 5-question Arena assessment to measure concept retention.");
  }

  return (
    <AppShell playerName={player.name} storageMode={storageMode}>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#121622] p-6">
          <div className="space-y-2">
            <Badge variant="default">XPLO Insights • Learning Progress</Badge>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              Learning Progress &amp; Assessment Review
            </h1>
            <p className="text-sm text-slate-400 max-w-2xl">
              Summary based strictly on your saved Academy lessons, Quests, Roadmap
              milestones, and Arena knowledge assessments.
            </p>
          </div>
          <XploMascot state="insights" size="medium" />
        </div>

        {/* Stat Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <BookOpen className="h-4 w-4 text-purple-300" />
                Lessons Completed
              </div>
              <CardTitle className="text-3xl tabular-nums">
                {lessonsCompleted}
                <span className="text-sm font-normal text-slate-500">
                  /{lessons.length}
                </span>
              </CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Target className="h-4 w-4 text-emerald-300" />
                Quests Completed
              </div>
              <CardTitle className="text-3xl tabular-nums">
                {questsCompleted}
                <span className="text-sm font-normal text-slate-500">
                  /{quests.length}
                </span>
              </CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Swords className="h-4 w-4 text-[#22D3EE]" />
                Average Quiz Score
              </div>
              <CardTitle className="text-3xl tabular-nums">
                {avgQuizPct !== null ? `${avgQuizPct}%` : "—"}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-slate-500">
              {attempts.length} knowledge assessment{attempts.length === 1 ? "" : "s"}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Calendar className="h-4 w-4 text-amber-300" />
                7-Day Roadmap
              </div>
              <CardTitle className="text-3xl tabular-nums">{roadmapPct}%</CardTitle>
            </CardHeader>
            <CardContent>
              <Progress value={roadmapPct} />
            </CardContent>
          </Card>
        </div>

        {/* Strengths & Improvement Areas */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                <CardTitle>Observed Strengths</CardTitle>
              </div>
              <CardDescription>
                Evidence from your completed learning activities
              </CardDescription>
            </CardHeader>
            <CardContent>
              {strengths.length === 0 ? (
                <p className="text-sm text-slate-400">
                  Complete lessons, quests, or Arena quizzes to see your strengths
                  highlighted here.
                </p>
              ) : (
                <ul className="space-y-2.5 text-sm text-slate-200">
                  {strengths.map((item, i) => (
                    <li
                      key={i}
                      className="rounded-xl border border-emerald-500/20 bg-emerald-950/15 px-3.5 py-2.5"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-[#22D3EE]" />
                <CardTitle>Focus &amp; Improvement Areas</CardTitle>
              </div>
              <CardDescription>
                Recommended next review topics based on your saved assessments
              </CardDescription>
            </CardHeader>
            <CardContent>
              {improvementAreas.length === 0 ? (
                <p className="text-sm text-slate-400">
                  Great job! No flagged review gaps right now.
                </p>
              ) : (
                <ul className="space-y-2.5 text-sm text-slate-200">
                  {improvementAreas.map((item, i) => (
                    <li
                      key={i}
                      className="rounded-xl border border-[#22D3EE]/20 bg-[#22D3EE]/8 px-3.5 py-2.5"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Assessment History */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <LineChart className="h-5 w-5 text-purple-300" />
                <CardTitle>Knowledge Assessment History</CardTitle>
              </div>
              <CardDescription>
                Scores reflect conceptual quiz performance in XPLO Arena—not live
                in-game rank.
              </CardDescription>
            </div>
            <Button asChild size="sm" variant="outline">
              <Link href="/arena">Open Arena</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {attempts.length === 0 ? (
              <p className="text-sm text-slate-400">
                No quiz attempts recorded yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {attempts.map((a) => (
                  <div
                    key={a.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#0D101A] px-4 py-3"
                  >
                    <div>
                      <div className="text-sm font-medium text-white">
                        {a.gameName} — {a.topic}
                      </div>
                      <div className="text-xs text-slate-500">
                        {new Date(a.createdAt).toLocaleString()}
                      </div>
                    </div>
                    <Badge variant="cyan" className="tabular-nums">
                      {a.score} / {a.totalQuestions} (
                      {Math.round((a.score / a.totalQuestions) * 100)}%)
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
