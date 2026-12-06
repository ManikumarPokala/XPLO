"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { XploMascot } from "@/components/mascot/XploMascot";
import { GameIcon, XploBrandMark } from "@/components/ui/game-icon";
import type { LearningPlanRecord, PlayerRecord } from "@/types/xplo";

interface WelcomeRoadmapFlowProps {
  player: PlayerRecord;
  initialPlan: LearningPlanRecord | null;
}

export function WelcomeRoadmapFlow({
  player,
  initialPlan,
}: WelcomeRoadmapFlowProps) {
  const router = useRouter();
  const [plan, setPlan] = useState<LearningPlanRecord | null>(initialPlan);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateRoadmap = async (forceRegenerate = false) => {
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/learning/roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ forceRegenerate }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to generate roadmap.");
        setLoading(false);
        return;
      }
      setPlan(data.plan);
      if (data.usedFallback && data.reason) {
        setNotice(data.reason);
      }
    } catch {
      setError("Network error while generating your roadmap.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-white/8 bg-[#0B0D14]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link href="/">
            <XploBrandMark size="sm" />
          </Link>
          <Badge variant="outline">
            <Sparkles className="h-3 w-3 text-[#22D3EE]" />
            Demo Profile: {player.name}
          </Badge>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 space-y-8">
        {/* Step 6: Meet XPLO */}
        <Card className="border-[#8B5CF6]/30 bg-gradient-to-br from-[#141928] to-[#10131F]">
          <CardContent className="flex flex-col md:flex-row items-center gap-8 p-6 sm:p-8">
            <XploMascot
              state={loading ? "thinking" : plan ? "checklist" : "waving"}
              size="large"
              animate={!loading}
            />
            <div className="space-y-4 text-center md:text-left">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                <Badge variant="cyan">Meet XPLO</Badge>
                {player.games.map((g) => (
                  <Badge key={g.id} variant="outline">
                    <GameIcon slug={g.slug} className="h-3 w-3" />
                    {g.name}
                  </Badge>
                ))}
                <Badge variant="default">{player.experienceLevel}</Badge>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-white">
                {loading
                  ? "Building your personalized 7-day roadmap..."
                  : plan
                  ? `Your 7-Day Starter Roadmap is Ready, ${player.name}!`
                  : `Hey ${player.name}! Ready to level up?`}
              </h1>

              <p className="text-base text-slate-300 leading-relaxed max-w-2xl">
                {loading
                  ? "XPLO is analyzing your games, skill level, and daily learning budget to organize a step-by-step plan."
                  : "Hey! I'm XPLO, your personal AI Gaming Mentor. I've learned a little about your gaming interests. I'll help you understand your game, discover useful strategies and build your knowledge step by step. Ready to level up?"}
              </p>

              {!plan && !loading && (
                <div className="pt-2 flex flex-wrap justify-center md:justify-start gap-3">
                  <Button
                    size="lg"
                    variant="cyan"
                    onClick={() => handleGenerateRoadmap(false)}
                  >
                    Let&apos;s Level Up
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  <Button asChild size="lg" variant="outline">
                    <Link href="/onboarding">Edit Answers</Link>
                  </Button>
                </div>
              )}
            </div>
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

        {/* Step 7: Roadmap Preview */}
        {plan && (
          <section className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-xl font-bold text-white">
                    7-Day Learning Roadmap Preview
                  </h2>
                  <Badge variant={plan.planData.source === "deepseek" ? "cyan" : "warning"}>
                    {plan.planData.source === "deepseek"
                      ? "AI Generated (DeepSeek)"
                      : "Sample Fallback Plan"}
                  </Badge>
                </div>
                <p className="text-sm text-slate-400">{plan.planData.summary}</p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleGenerateRoadmap(true)}
                  disabled={loading}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Regenerate
                </Button>
                <Button
                  variant="default"
                  onClick={() => router.push("/dashboard")}
                >
                  Start My Learning Journey
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {notice && (
              <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
                {notice}
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              {plan.planData.days.map((day) => (
                <Card key={day.day} className="border-white/10">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="default">
                        <Calendar className="h-3 w-3" />
                        Day {day.day}
                      </Badge>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-400 tabular-nums">
                        <Clock className="h-3.5 w-3.5 text-[#22D3EE]" />
                        {day.estimatedDuration} min
                      </span>
                    </div>
                    <CardTitle className="text-base pt-1">{day.topic}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2.5">
                    <CardDescription>{day.description}</CardDescription>
                    <div className="flex items-start gap-2 rounded-xl bg-white/4 px-3 py-2 text-xs text-slate-300">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-slate-100">Objective:</strong>{" "}
                        {day.learningObjective}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="flex justify-end pt-2">
              <Button
                size="lg"
                variant="cyan"
                onClick={() => router.push("/dashboard")}
              >
                Start My Learning Journey
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
