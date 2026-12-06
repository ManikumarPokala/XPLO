"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  Lightbulb,
  Loader2,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { XploMascot } from "@/components/mascot/XploMascot";
import type {
  ExperienceLevel,
  QuizAttemptRecord,
  QuizQuestionPublic,
} from "@/types/xplo";
import { cn } from "@/lib/utils/cn";

interface QuizRunnerClientProps {
  quiz: {
    id: string;
    gameName: string;
    topic: string;
    difficulty: ExperienceLevel;
    description: string;
    questions: QuizQuestionPublic[];
  };
  hasSession: boolean;
}

export function QuizRunnerClient({ quiz, hasSession }: QuizRunnerClientProps) {
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    attempt: QuizAttemptRecord;
    percentage: number;
  } | null>(null);

  const answeredCount = Object.keys(selected).length;
  const total = quiz.questions.length;
  const progressPct = Math.round((answeredCount / Math.max(1, total)) * 100);

  const handleSubmit = async () => {
    setError(null);
    if (!hasSession) {
      setError("Please complete quick onboarding first so your quiz score can be saved.");
      return;
    }
    if (answeredCount < total) {
      setError("Please select an answer for all 5 questions before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        quizId: quiz.id,
        answers: quiz.questions.map((q) => ({
          questionId: q.id,
          selectedIndex: selected[q.id],
        })),
      };

      const res = await fetch("/api/quizzes/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to grade quiz submission.");
        setSubmitting(false);
        return;
      }
      setResult(data);
    } catch {
      setError("Network error while submitting your quiz.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetake = () => {
    setSelected({});
    setResult(null);
    setError(null);
  };

  if (result) {
    const passed = result.attempt.score >= 3;
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <Button asChild variant="ghost" size="sm">
          <Link href="/arena">
            <ArrowLeft className="h-4 w-4" />
            Back to Arena
          </Link>
        </Button>

        <Card className="border-[#8B5CF6]/35 bg-gradient-to-br from-[#141928] to-[#111521]">
          <CardContent className="flex flex-col sm:flex-row items-center gap-6 p-6 sm:p-8">
            <XploMascot
              state={passed ? "celebrating" : "encouraging"}
              size="large"
            />
            <div className="space-y-3 text-center sm:text-left">
              <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                <Badge variant="cyan">{quiz.gameName}</Badge>
                <Badge variant={passed ? "success" : "warning"}>
                  Knowledge Assessment
                </Badge>
              </div>
              <h1 className="text-3xl font-bold text-white tabular-nums">
                You scored {result.attempt.score} / {result.attempt.totalQuestions} (
                {result.percentage}%)
              </h1>
              <p className="text-sm text-slate-300 max-w-xl">
                {passed
                  ? "Strong grasp of these concepts! Review the explanations below, then take the next step in Academy or Insights."
                  : "Good effort—knowledge checks help spotlight exact concepts to review next. Check each explanation below."}
              </p>
              <div className="flex flex-wrap justify-center sm:justify-start gap-3 pt-1">
                <Button variant="outline" onClick={handleRetake}>
                  <RotateCcw className="h-4 w-4" />
                  Retake Quiz
                </Button>
                <Button asChild variant="default">
                  <Link href="/academy">
                    <BookOpen className="h-4 w-4" />
                    Review Lessons
                  </Link>
                </Button>
                <Button asChild variant="cyan">
                  <Link href="/mentor">
                    <Bot className="h-4 w-4" />
                    Discuss with XPLO
                  </Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Detailed Server-Graded Review */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-white">Answer Breakdown</h2>
          {result.attempt.answers.map((ans, idx) => {
            const question = quiz.questions.find((q) => q.id === ans.questionId);
            return (
              <Card
                key={ans.questionId}
                className={
                  ans.isCorrect
                    ? "border-emerald-500/35"
                    : "border-rose-500/35"
                }
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={ans.isCorrect ? "success" : "warning"}>
                      {ans.isCorrect ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5" />
                      )}
                      Question {idx + 1} • {ans.isCorrect ? "Correct" : "Needs Review"}
                    </Badge>
                  </div>
                  <CardTitle className="text-base pt-1">{ans.prompt}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  {question && (
                    <div className="space-y-1 text-xs text-slate-300">
                      <div>
                        <span className="text-slate-400">Your answer:</span>{" "}
                        <span className={ans.isCorrect ? "text-emerald-300" : "text-rose-300"}>
                          {question.options[ans.selectedIndex]}
                        </span>
                      </div>
                      {!ans.isCorrect && (
                        <div>
                          <span className="text-slate-400">Correct answer:</span>{" "}
                          <span className="text-emerald-300">
                            {question.options[ans.correctIndex]}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                  <div className="flex items-start gap-2 rounded-xl bg-[#0D101A] border border-white/8 p-3 text-xs text-slate-300 leading-relaxed">
                    <Lightbulb className="h-3.5 w-3.5 shrink-0 text-[#22D3EE] mt-0.5" />
                    <div>
                      <strong className="text-[#22D3EE]">Explanation:</strong>{" "}
                      {ans.explanation}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Button asChild variant="ghost" size="sm">
          <Link href="/arena">
            <ArrowLeft className="h-4 w-4" />
            Back to Arena
          </Link>
        </Button>
        <div className="flex items-center gap-2">
          <Badge variant="cyan">{quiz.gameName}</Badge>
          <Badge variant="outline">{quiz.difficulty}</Badge>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <CardTitle className="text-2xl">{quiz.topic}</CardTitle>
            <CardDescription>{quiz.description}</CardDescription>
          </div>
          <XploMascot state="focused" size="small" />
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Answered</span>
            <span className="tabular-nums text-white font-semibold">
              {answeredCount}/{total}
            </span>
          </div>
          <Progress value={progressPct} />
        </CardContent>
      </Card>

      {!hasSession && (
        <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-sm text-amber-200 flex items-center justify-between gap-3">
          <span>Complete onboarding first to submit and save your quiz score.</span>
          <Button asChild size="sm" variant="cyan">
            <Link href="/onboarding">Start Onboarding</Link>
          </Button>
        </div>
      )}

      <div className="space-y-5">
        {quiz.questions.map((question, qIndex) => (
          <Card key={question.id}>
            <CardHeader className="pb-3">
              <Badge variant="outline" className="w-fit">
                Question {qIndex + 1} of {total}
              </Badge>
              <CardTitle className="text-base pt-1">{question.prompt}</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2.5">
              {question.options.map((option, optIdx) => {
                const isSelected = selected[question.id] === optIdx;
                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => {
                      setError(null);
                      setSelected((prev) => ({ ...prev, [question.id]: optIdx }));
                    }}
                    className={cn(
                      "flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all cursor-pointer",
                      isSelected
                        ? "border-[#22D3EE] bg-[#22D3EE]/12 text-white"
                        : "border-white/10 bg-[#0D101A] text-slate-300 hover:border-white/25"
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                        isSelected
                          ? "border-[#22D3EE] bg-[#22D3EE] text-[#081018]"
                          : "border-white/20 text-slate-400"
                      )}
                    >
                      {String.fromCharCode(65 + optIdx)}
                    </span>
                    <span>{option}</span>
                  </button>
                );
              })}
            </CardContent>
          </Card>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
        >
          {error}
        </div>
      )}

      <div className="flex justify-end">
        <Button
          size="lg"
          variant="cyan"
          disabled={submitting || answeredCount < total}
          onClick={handleSubmit}
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Scoring on Server...
            </>
          ) : (
            <>
              Submit 5 Answers
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
