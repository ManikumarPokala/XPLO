"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Save, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { XploMascot } from "@/components/mascot/XploMascot";
import { GameIcon } from "@/components/ui/game-icon";
import {
  DAILY_LEARNING_TIMES,
  EXPERIENCE_LEVELS,
  GAMING_GOALS,
  PLAYING_EXPERIENCES,
} from "@/lib/validations/xplo";
import { getInterestsForGames, SEED_GAMES } from "@/lib/db/seed-data";
import type {
  DailyLearningTime,
  ExperienceLevel,
  PlayerRecord,
  PlayingExperience,
} from "@/types/xplo";
import { cn } from "@/lib/utils/cn";

export function ProfileClient({ player }: { player: PlayerRecord }) {
  const router = useRouter();
  const [name, setName] = useState(player.name);
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>(
    player.experienceLevel
  );
  const [playingExperience, setPlayingExperience] = useState<PlayingExperience>(
    player.playingExperience
  );
  const [dailyLearningTime, setDailyLearningTime] = useState<DailyLearningTime>(
    player.dailyLearningTime
  );
  const [learningGoals, setLearningGoals] = useState<string[]>(player.learningGoals);
  const [gameSlugs, setGameSlugs] = useState<string[]>(
    player.games.map((g) => g.slug)
  );
  const [interests, setInterests] = useState<string[]>(player.interests);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const availableInterests = getInterestsForGames(gameSlugs);

  const toggle = (list: string[], setter: (v: string[]) => void, value: string) => {
    setMessage(null);
    setError(null);
    setter(list.includes(value) ? list.filter((i) => i !== value) : [...list, value]);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (name.trim().length < 2) {
      setError("Player name must be at least 2 characters.");
      return;
    }
    if (gameSlugs.length === 0) {
      setError("Select at least one game.");
      return;
    }
    if (learningGoals.length === 0) {
      setError("Select at least one gaming goal.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/player", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          experienceLevel,
          playingExperience,
          dailyLearningTime,
          learningGoals,
          gameSlugs,
          interests: interests.length > 0 ? interests : availableInterests.slice(0, 2),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to save profile.");
        return;
      }
      setMessage("Profile saved! XPLO will use your updated preferences.");
      router.refresh();
    } catch {
      setError("Network error while updating profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="mx-auto max-w-4xl space-y-6">
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <Badge variant="cyan">
              <UserCheck className="h-3 w-3" />
              Demo Player Profile
            </Badge>
            <CardTitle className="text-2xl">Your Gaming Preferences</CardTitle>
            <CardDescription>
              Update your games, experience level, or daily study schedule at any time.
            </CardDescription>
          </div>
          <XploMascot state="controller" size="small" />
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="profile-name" className="text-sm font-medium text-slate-200">
                Player Name
              </label>
              <Input
                id="profile-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={40}
              />
            </div>

            <div className="space-y-2">
              <div className="text-sm font-medium text-slate-200">Daily Learning Time</div>
              <div className="flex flex-wrap gap-2">
                {DAILY_LEARNING_TIMES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setDailyLearningTime(t)}
                    className={cn(
                      "rounded-xl border px-3 py-1.5 text-xs font-medium cursor-pointer",
                      dailyLearningTime === t
                        ? "border-[#22D3EE] bg-[#22D3EE]/15 text-white"
                        : "border-white/10 bg-[#0D101A] text-slate-300"
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <div className="text-sm font-medium text-slate-200">Experience Level</div>
              <div className="flex flex-wrap gap-2">
                {EXPERIENCE_LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setExperienceLevel(lvl)}
                    className={cn(
                      "rounded-xl border px-3 py-1.5 text-xs font-medium cursor-pointer",
                      experienceLevel === lvl
                        ? "border-[#8B5CF6] bg-[#7C3AED]/20 text-white"
                        : "border-white/10 bg-[#0D101A] text-slate-300"
                    )}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-medium text-slate-200">Playing Experience</div>
              <div className="flex flex-wrap gap-2">
                {PLAYING_EXPERIENCES.map((exp) => (
                  <button
                    key={exp}
                    type="button"
                    onClick={() => setPlayingExperience(exp)}
                    className={cn(
                      "rounded-xl border px-3 py-1.5 text-xs font-medium cursor-pointer",
                      playingExperience === exp
                        ? "border-[#22D3EE] bg-[#22D3EE]/15 text-white"
                        : "border-white/10 bg-[#0D101A] text-slate-300"
                    )}
                  >
                    {exp}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-sm font-medium text-slate-200">Selected Games</div>
            <div className="flex flex-wrap gap-2">
              {SEED_GAMES.map((g) => {
                const selected = gameSlugs.includes(g.slug);
                return (
                  <button
                    key={g.slug}
                    type="button"
                    onClick={() => toggle(gameSlugs, setGameSlugs, g.slug)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium cursor-pointer",
                      selected
                        ? "border-[#22D3EE] bg-[#22D3EE]/15 text-white"
                        : "border-white/10 bg-[#0D101A] text-slate-300"
                    )}
                  >
                    <GameIcon slug={g.slug} className="h-3.5 w-3.5" />
                    {g.name}
                    {selected && <Check className="h-3 w-3 text-[#22D3EE]" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-sm font-medium text-slate-200">Gaming Goals</div>
            <div className="flex flex-wrap gap-2">
              {GAMING_GOALS.map((goal) => {
                const selected = learningGoals.includes(goal);
                return (
                  <button
                    key={goal}
                    type="button"
                    onClick={() => toggle(learningGoals, setLearningGoals, goal)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium cursor-pointer",
                      selected
                        ? "border-[#8B5CF6] bg-[#7C3AED]/20 text-white"
                        : "border-white/10 bg-[#0D101A] text-slate-300"
                    )}
                  >
                    {selected && <Check className="h-3 w-3 text-[#22D3EE]" />}
                    {goal}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-sm font-medium text-slate-200">Areas of Interest</div>
            <div className="flex flex-wrap gap-2">
              {availableInterests.map((item) => {
                const selected = interests.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggle(interests, setInterests, item)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium cursor-pointer",
                      selected
                        ? "border-[#22D3EE] bg-[#22D3EE]/15 text-white"
                        : "border-white/10 bg-[#0D101A] text-slate-300"
                    )}
                  >
                    {selected && <Check className="h-3 w-3 text-[#22D3EE]" />}
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
            >
              {error}
            </div>
          )}

          {message && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
              {message}
            </div>
          )}

          <div className="flex justify-end">
            <Button type="submit" variant="cyan" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
