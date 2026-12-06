"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bot,
  CheckCircle2,
  Clock,
  Swords,
  Target,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { XploMascot } from "@/components/mascot/XploMascot";
import { GameIcon } from "@/components/ui/game-icon";
import type { LessonRecord } from "@/types/xplo";

interface LessonDetailClientProps {
  lesson: LessonRecord;
  initiallyCompleted: boolean;
  hasSession: boolean;
  linkedQuizId: string | null;
}

export function LessonDetailClient({
  lesson,
  initiallyCompleted,
  hasSession,
  linkedQuizId,
}: LessonDetailClientProps) {
  const [completed, setCompleted] = useState(initiallyCompleted);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleComplete = async () => {
    setError(null);
    if (!hasSession) {
      setError("Complete quick onboarding first to save lesson progress.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/learning/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: lesson.id,
          completed: !completed,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to update lesson status.");
        return;
      }
      setCompleted(!completed);
    } catch {
      setError("Network error while saving progress.");
    } finally {
      setSaving(false);
    }
  };

  // Render clean structured paragraphs & headings from lesson markdown
  const blocks = lesson.content.split("\n\n");

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Button asChild variant="ghost" size="sm">
          <Link href="/academy">
            <ArrowLeft className="h-4 w-4" />
            Back to Academy
          </Link>
        </Button>

        <div className="flex items-center gap-2">
          <Badge variant="cyan">
            <GameIcon slug={lesson.gameSlug} className="h-3 w-3" />
            {lesson.gameName}
          </Badge>
          <Badge variant="outline">{lesson.difficulty}</Badge>
          {lesson.isSample && <Badge variant="outline">Sample Lesson</Badge>}
        </div>
      </div>

      <Card className="border-white/10">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/8 pb-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs text-slate-400">
              <Clock className="h-3.5 w-3.5 text-[#22D3EE]" />
              <span>{lesson.estimatedDuration} min read &amp; drill</span>
              <span>•</span>
              <span>Topic: {lesson.topic}</span>
            </div>
            <CardTitle className="text-2xl sm:text-3xl">{lesson.title}</CardTitle>
          </div>
          <XploMascot
            state={completed ? "celebrating" : "reading"}
            size="medium"
          />
        </CardHeader>

        <CardContent className="space-y-5 pt-6">
          {blocks.map((block, index) => {
            if (block.startsWith("## ")) {
              return (
                <h2 key={index} className="text-xl font-bold text-white pt-2">
                  {block.replace("## ", "")}
                </h2>
              );
            }
            if (block.startsWith("### ")) {
              return (
                <h3 key={index} className="text-base font-semibold text-[#22D3EE] pt-1">
                  {block.replace("### ", "")}
                </h3>
              );
            }
            if (block.includes("\n- ") || block.startsWith("- ") || block.startsWith("1. ")) {
              const lines = block.split("\n");
              return (
                <ul key={index} className="space-y-2 rounded-xl bg-[#0D101A] border border-white/8 p-4">
                  {lines.map((line, i) => (
                    <li key={i} className="text-sm text-slate-200 leading-relaxed">
                      {line.replace(/\*\*/g, "")}
                    </li>
                  ))}
                </ul>
              );
            }
            return (
              <p key={index} className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {block.replace(/\*\*/g, "")}
              </p>
            );
          })}

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
            >
              {error}
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/8 pt-6">
            <Button
              size="lg"
              variant={completed ? "secondary" : "cyan"}
              onClick={toggleComplete}
              disabled={saving}
            >
              <CheckCircle2 className="h-4 w-4" />
              {completed ? "Lesson Completed (Undo)" : "Mark Lesson Complete"}
            </Button>

            <div className="flex flex-wrap items-center gap-2.5">
              {linkedQuizId && (
                <Button asChild variant="outline" size="sm">
                  <Link href={`/arena/${linkedQuizId}`}>
                    <Swords className="h-4 w-4 text-amber-300" />
                    Take {lesson.gameName} Quiz
                  </Link>
                </Button>
              )}
              <Button asChild variant="outline" size="sm">
                <Link href="/quests">
                  <Target className="h-4 w-4 text-emerald-300" />
                  View Quests
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/mentor">
                  <Bot className="h-4 w-4 text-[#22D3EE]" />
                  Ask XPLO
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
