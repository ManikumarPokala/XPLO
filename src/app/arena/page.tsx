import Link from "next/link";
import { ArrowRight, CheckCircle2, Swords, Trophy } from "lucide-react";
import { getSessionPlayerId } from "@/lib/session";
import {
  getPlayerById,
  getQuizAttempts,
  getQuizzes,
  getStorageMode,
} from "@/lib/db/store";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { XploMascot } from "@/components/mascot/XploMascot";
import { GameIcon } from "@/components/ui/game-icon";

export const dynamic = "force-dynamic";

export default async function ArenaPage() {
  const playerId = await getSessionPlayerId();
  const storageMode = getStorageMode();
  const [player, quizzes, attempts] = await Promise.all([
    playerId ? getPlayerById(playerId) : null,
    getQuizzes(),
    playerId ? getQuizAttempts(playerId) : [],
  ]);

  return (
    <AppShell playerName={player?.name} storageMode={storageMode}>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#121622] p-6">
          <div className="space-y-2">
            <Badge variant="cyan">XPLO Arena • Knowledge Assessments</Badge>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              Five-Question Knowledge Checks
            </h1>
            <p className="text-sm text-slate-400 max-w-2xl">
              Test your game fundamentals with five multiple-choice questions scored
              on the server—complete with instant explanations for every answer.
            </p>
          </div>
          <XploMascot state="focused" size="medium" />
        </div>

        {/* Available Quizzes */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-white">Available Assessments</h2>
          <div className="grid gap-5 md:grid-cols-2">
            {quizzes.map((quiz) => {
              const pastAttempts = attempts.filter(
                (a) => a.topic === quiz.topic
              );
              const bestScore =
                pastAttempts.length > 0
                  ? Math.max(...pastAttempts.map((a) => a.score))
                  : null;

              return (
                <Card key={quiz.id} className="hover:border-[#8B5CF6]/45 transition-colors">
                  <CardHeader>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="default">
                          <GameIcon slug={quiz.gameSlug} className="h-3 w-3" />
                          {quiz.gameName}
                        </Badge>
                        <Badge variant="outline">{quiz.difficulty}</Badge>
                        <Badge variant="outline">5 Questions</Badge>
                      </div>
                      {bestScore !== null && (
                        <Badge variant="success">
                          <Trophy className="h-3 w-3" />
                          Best: {bestScore}/5
                        </Badge>
                      )}
                    </div>
                    <CardTitle className="pt-2">{quiz.topic}</CardTitle>
                    <CardDescription>{quiz.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">
                      Server-graded • Instant explanations
                    </span>
                    <Button asChild size="sm">
                      <Link href={`/arena/${quiz.id}`}>
                        <Swords className="h-4 w-4" />
                        Start Quiz
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Recent Attempts */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-white">Recent Quiz Attempts</h2>
          {attempts.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col sm:flex-row items-center gap-4 p-6 text-center sm:text-left">
                <XploMascot state="peeking" size="small" />
                <div>
                  <div className="font-semibold text-white">No quiz attempts yet</div>
                  <p className="text-sm text-slate-400">
                    Pick any 5-question quiz above to record your first knowledge
                    baseline.
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-3">
              {attempts.slice(0, 6).map((attempt) => (
                <Card key={attempt.id}>
                  <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="h-5 w-5 text-[#22D3EE] shrink-0" />
                      <div>
                        <div className="font-medium text-white">
                          {attempt.gameName}: {attempt.topic}
                        </div>
                        <div className="text-xs text-slate-400">
                          {new Date(attempt.createdAt).toLocaleString()}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="cyan" className="tabular-nums">
                        Score: {attempt.score}/{attempt.totalQuestions}
                      </Badge>
                      <Button asChild variant="ghost" size="sm">
                        <Link href="/insights">
                          Insights <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
