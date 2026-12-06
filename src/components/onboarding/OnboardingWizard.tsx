"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  Briefcase,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Crown,
  Flame,
  Hourglass,
  Loader2,
  Search,
  Sparkles,
  Sprout,
  Target,
  Timer,
  TrendingUp,
  Trophy,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { XploMascot } from "@/components/mascot/XploMascot";
import { GameIcon, XploBrandMark } from "@/components/ui/game-icon";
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

interface OnboardingWizardProps {
  initialPlayer: PlayerRecord | null;
}

const TOTAL_STEPS = 4;

const STEP_LABELS = ["Goals", "Games", "Experience", "Schedule"];

const GOAL_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "Learn a new game": Compass,
  "Improve my gaming skills": TrendingUp,
  "Understand strategies and tactics": Brain,
  "Prepare for competitive gaming": Trophy,
  "Explore esports and gaming careers": Briefcase,
};

const LEVEL_ICONS: Record<ExperienceLevel, React.ComponentType<{ className?: string }>> = {
  Beginner: Sprout,
  Intermediate: Flame,
  Advanced: Crown,
};

const TIME_ICONS: Record<DailyLearningTime, React.ComponentType<{ className?: string }>> = {
  "15 minutes": Timer,
  "30 minutes": Clock,
  "1 hour": Hourglass,
  "2+ hours": Zap,
};

export function OnboardingWizard({ initialPlayer }: OnboardingWizardProps) {
  const router = useRouter();

  const [step, setStep] = useState<number>(1);
  const [learningGoals, setLearningGoals] = useState<string[]>(
    initialPlayer?.learningGoals ?? []
  );
  const [gameSlugs, setGameSlugs] = useState<string[]>(
    initialPlayer?.games.map((g) => g.slug) ?? []
  );
  const [gameSearch, setGameSearch] = useState("");
  const [name, setName] = useState<string>(initialPlayer?.name ?? "");
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>(
    initialPlayer?.experienceLevel ?? "Beginner"
  );
  const [playingExperience, setPlayingExperience] = useState<PlayingExperience>(
    initialPlayer?.playingExperience ?? "Under 6 months"
  );
  const [dailyLearningTime, setDailyLearningTime] = useState<DailyLearningTime>(
    initialPlayer?.dailyLearningTime ?? "30 minutes"
  );
  const [interests, setInterests] = useState<string[]>(
    initialPlayer?.interests ?? []
  );

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const availableInterests = useMemo(
    () => getInterestsForGames(gameSlugs),
    [gameSlugs]
  );

  const primaryGames = useMemo(() => SEED_GAMES.filter((g) => g.isPrimary), []);
  const otherGames = useMemo(() => {
    const q = gameSearch.trim().toLowerCase();
    const extras = SEED_GAMES.filter((g) => !g.isPrimary);
    if (!q) return extras;
    return extras.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        g.genre.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q)
    );
  }, [gameSearch]);

  const toggleItem = (list: string[], setList: (v: string[]) => void, value: string) => {
    setError(null);
    setList(list.includes(value) ? list.filter((i) => i !== value) : [...list, value]);
  };

  const handleNext = () => {
    setError(null);
    if (step === 1 && learningGoals.length === 0) {
      setError("Please select at least one gaming goal to continue.");
      return;
    }
    if (step === 2) {
      if (gameSlugs.length === 0) {
        setError("Please choose at least one game.");
        return;
      }
      const nextAvailable = getInterestsForGames(gameSlugs);
      const retained = interests.filter((i) => nextAvailable.includes(i));
      if (retained.length === 0) {
        setInterests(nextAvailable.slice(0, 2));
      } else {
        setInterests(retained);
      }
    }
    if (step === 3 && name.trim().length < 2) {
      setError("Enter a demo player name (at least 2 characters).");
      return;
    }
    setStep((s) => Math.min(TOTAL_STEPS, s + 1));
  };

  const handleBack = () => {
    setError(null);
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSubmit = async () => {
    setError(null);
    if (name.trim().length < 2) {
      setError("Please enter a player name (at least 2 characters).");
      return;
    }
    if (interests.length === 0) {
      setError("Select at least one area of interest.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/player", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          learningGoals,
          gameSlugs,
          experienceLevel,
          playingExperience,
          dailyLearningTime,
          interests,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to save your profile.");
        setSubmitting(false);
        return;
      }
      router.push("/welcome");
      router.refresh();
    } catch {
      setError("Network error while creating your demo profile.");
      setSubmitting(false);
    }
  };

  const progressPct = Math.round((step / TOTAL_STEPS) * 100);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-white/8 bg-[#0B0D14]/88 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link href="/">
            <XploBrandMark size="sm" />
          </Link>
          <Badge variant="outline" className="text-xs">
            <Sparkles className="h-3 w-3 text-[#22D3EE]" />
            Demo Setup • Step {step} of {TOTAL_STEPS}
          </Badge>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6">
        {/* Stepper Pills + Progress */}
        <div className="mb-6 space-y-3">
          <div className="grid grid-cols-4 gap-2">
            {STEP_LABELS.map((label, idx) => {
              const num = idx + 1;
              const isDone = num < step;
              const isCurrent = num === step;
              return (
                <div
                  key={label}
                  className={cn(
                    "flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors",
                    isCurrent
                      ? "border-[#8B5CF6]/60 bg-[#7C3AED]/15 text-white"
                      : isDone
                      ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-200"
                      : "border-white/8 bg-[#121622]/70 text-slate-500"
                  )}
                >
                  {isDone ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  ) : (
                    <span className="tabular-nums font-semibold">{num}.</span>
                  )}
                  <span className="truncate">{label}</span>
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Onboarding Progress</span>
            <span className="tabular-nums">{progressPct}%</span>
          </div>
          <Progress value={progressPct} />
        </div>

        <Card className="border-white/10">
          <CardHeader className="flex flex-col sm:flex-row sm:items-center gap-5 pb-4">
            <XploMascot
              state={step === 1 ? "waving" : step === 2 ? "controller" : "encouraging"}
              size="medium"
            />
            <div className="space-y-1.5">
              <Badge variant="cyan">
                {step === 1 && "Step 1 • Gaming Goals"}
                {step === 2 && "Step 2 • Game Selection"}
                {step === 3 && "Step 3 • Player Experience"}
                {step === 4 && "Step 4 • Time & Focus Areas"}
              </Badge>
              <CardTitle className="text-2xl text-white">
                {step === 1 && "What would you like to achieve?"}
                {step === 2 && "Which games are you passionate about?"}
                {step === 3 && "Tell XPLO about your experience"}
                {step === 4 && "Tune your daily schedule & focus"}
              </CardTitle>
              <CardDescription>
                {step === 1 && "Pick one or more goals so XPLO shapes your learning path."}
                {step === 2 && "Select your favorite games—or search for additional titles."}
                {step === 3 && "Your demo profile keeps everything saved without requiring a password."}
                {step === 4 && "Choose your daily time budget and the skills you want to build first."}
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Step 1: Goals */}
            {step === 1 && (
              <div className="grid gap-3 sm:grid-cols-2">
                {GAMING_GOALS.map((goal) => {
                  const selected = learningGoals.includes(goal);
                  const GoalIcon = GOAL_ICONS[goal] ?? Target;
                  return (
                    <button
                      key={goal}
                      type="button"
                      onClick={() => toggleItem(learningGoals, setLearningGoals, goal)}
                      className={cn(
                        "flex items-center justify-between gap-3 rounded-xl border p-4 text-left transition-all cursor-pointer",
                        selected
                          ? "border-[#8B5CF6] bg-[#7C3AED]/15 text-white shadow-[0_0_18px_rgba(124,58,237,0.18)]"
                          : "border-white/10 bg-[#0D101A] text-slate-300 hover:border-white/25 hover:bg-white/5"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border",
                            selected
                              ? "border-[#22D3EE]/40 bg-[#22D3EE]/15 text-[#22D3EE]"
                              : "border-white/10 bg-white/5 text-slate-400"
                          )}
                        >
                          <GoalIcon className="h-4 w-4" />
                        </span>
                        <span className="text-sm font-medium">{goal}</span>
                      </div>
                      <span
                        className={cn(
                          "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                          selected
                            ? "border-[#22D3EE] bg-[#22D3EE] text-[#081018]"
                            : "border-white/20"
                        )}
                      >
                        {selected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Step 2: Game Selection */}
            {step === 2 && (
              <div className="space-y-6">
                <div className="grid gap-3 sm:grid-cols-2">
                  {primaryGames.map((game) => {
                    const selected = gameSlugs.includes(game.slug);
                    return (
                      <button
                        key={game.slug}
                        type="button"
                        onClick={() => toggleItem(gameSlugs, setGameSlugs, game.slug)}
                        className={cn(
                          "flex flex-col gap-2.5 rounded-2xl border p-4 text-left transition-all cursor-pointer",
                          selected
                            ? "border-[#22D3EE] bg-[#22D3EE]/10 text-white shadow-[0_0_20px_rgba(34,211,238,0.12)]"
                            : "border-white/10 bg-[#0D101A] text-slate-300 hover:border-white/25"
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <GameIcon slug={game.slug} framed />
                            <div>
                              <div className="font-semibold text-white">{game.name}</div>
                              <div className="text-[11px] text-slate-400">{game.genre}</div>
                            </div>
                          </div>
                          <span
                            className={cn(
                              "flex h-5 w-5 items-center justify-center rounded-full border",
                              selected
                                ? "border-[#22D3EE] bg-[#22D3EE] text-[#081018]"
                                : "border-white/20"
                            )}
                          >
                            {selected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          {game.description}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Searchable Other Games */}
                <div className="rounded-2xl border border-white/8 bg-[#0D101A]/75 p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <span className="text-sm font-medium text-slate-200">
                      Other games (search catalog)
                    </span>
                    <div className="relative w-full sm:w-64">
                      <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                      <Input
                        value={gameSearch}
                        onChange={(e) => setGameSearch(e.target.value)}
                        placeholder="Search CS2, LoL, Apex..."
                        className="pl-9 h-9 text-xs"
                        aria-label="Search additional games"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {otherGames.length === 0 ? (
                      <p className="text-xs text-slate-500">
                        No matching games in catalog. Try clearing your search.
                      </p>
                    ) : (
                      otherGames.map((g) => {
                        const selected = gameSlugs.includes(g.slug);
                        return (
                          <button
                            key={g.slug}
                            type="button"
                            onClick={() => toggleItem(gameSlugs, setGameSlugs, g.slug)}
                            className={cn(
                              "inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                              selected
                                ? "border-[#8B5CF6] bg-[#7C3AED]/20 text-white"
                                : "border-white/10 bg-[#121622] text-slate-300 hover:border-white/25"
                            )}
                          >
                            <GameIcon slug={g.slug} className="h-3.5 w-3.5" />
                            {g.name}
                            {selected && <Check className="h-3 w-3 text-[#22D3EE]" />}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Player Name, Level & Playing Experience */}
            {step === 3 && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <label
                    htmlFor="player-name"
                    className="block text-sm font-medium text-slate-200"
                  >
                    Demo Player Name / Gamertag
                  </label>
                  <Input
                    id="player-name"
                    value={name}
                    onChange={(e) => {
                      setError(null);
                      setName(e.target.value);
                    }}
                    placeholder="e.g. Alex, Nova, Shadow99"
                    maxLength={40}
                  />
                  <p className="text-xs text-slate-500">
                    Demo Mode: creates a persistent demo session profile without requiring a password.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <div className="text-sm font-medium text-slate-200">
                    Current Experience Level
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {EXPERIENCE_LEVELS.map((level) => {
                      const active = experienceLevel === level;
                      const LevelIcon = LEVEL_ICONS[level];
                      return (
                        <button
                          key={level}
                          type="button"
                          onClick={() => setExperienceLevel(level)}
                          className={cn(
                            "rounded-xl border p-4 text-left transition-all cursor-pointer",
                            active
                              ? "border-[#8B5CF6] bg-[#7C3AED]/18 text-white"
                              : "border-white/10 bg-[#0D101A] text-slate-300 hover:border-white/25"
                          )}
                        >
                          <div className="flex items-center gap-2 text-sm font-semibold">
                            <LevelIcon
                              className={cn(
                                "h-4 w-4",
                                active ? "text-[#22D3EE]" : "text-slate-400"
                              )}
                            />
                            {level}
                          </div>
                          <div className="mt-1.5 text-xs text-slate-400">
                            {level === "Beginner" && "Building core habits & basics"}
                            {level === "Intermediate" && "Refining mechanics & game sense"}
                            {level === "Advanced" && "Sharpening high-level consistency"}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="text-sm font-medium text-slate-200">
                    How long have you been playing?
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    {PLAYING_EXPERIENCES.map((exp) => {
                      const active = playingExperience === exp;
                      return (
                        <button
                          key={exp}
                          type="button"
                          onClick={() => setPlayingExperience(exp)}
                          className={cn(
                            "rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer",
                            active
                              ? "border-[#22D3EE] bg-[#22D3EE]/15 text-white"
                              : "border-white/10 bg-[#0D101A] text-slate-300 hover:border-white/25"
                          )}
                        >
                          {exp}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Daily Learning Time & Dynamic Interests */}
            {step === 4 && (
              <div className="space-y-6">
                <div className="space-y-2.5">
                  <div className="text-sm font-medium text-slate-200">
                    Daily Learning Time
                  </div>
                  <div className="grid gap-3 sm:grid-cols-4">
                    {DAILY_LEARNING_TIMES.map((time) => {
                      const active = dailyLearningTime === time;
                      const TimeIcon = TIME_ICONS[time];
                      return (
                        <button
                          key={time}
                          type="button"
                          onClick={() => setDailyLearningTime(time)}
                          className={cn(
                            "flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-medium transition-all cursor-pointer",
                            active
                              ? "border-[#8B5CF6] bg-[#7C3AED]/18 text-white"
                              : "border-white/10 bg-[#0D101A] text-slate-300 hover:border-white/25"
                          )}
                        >
                          <TimeIcon className="h-4 w-4 text-[#22D3EE]" />
                          {time}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="text-sm font-medium text-slate-200">
                    Areas of Interest (tailored to your selected games)
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    {availableInterests.map((item) => {
                      const selected = interests.includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => toggleItem(interests, setInterests, item)}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-all cursor-pointer",
                            selected
                              ? "border-[#22D3EE] bg-[#22D3EE]/15 text-white"
                              : "border-white/10 bg-[#0D101A] text-slate-300 hover:border-white/25"
                          )}
                        >
                          {selected && <Check className="h-3.5 w-3.5 text-[#22D3EE]" />}
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
              >
                {error}
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-white/8">
              <Button
                type="button"
                variant="outline"
                onClick={handleBack}
                disabled={step === 1 || submitting}
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>

              {step < TOTAL_STEPS ? (
                <Button type="button" onClick={handleNext}>
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="cyan"
                  onClick={handleSubmit}
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving Profile...
                    </>
                  ) : (
                    <>
                      Create Demo Profile
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
