import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bot,
  CalendarCheck2,
  Compass,
  Flag,
  LineChart,
  ShieldCheck,
  Sparkles,
  Swords,
  Target,
  TrendingUp,
  Trophy,
} from "lucide-react";
import { GiConsoleController } from "react-icons/gi";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { XploMascot } from "@/components/mascot/XploMascot";
import { XploBrandMark } from "@/components/ui/game-icon";

const BENEFITS = [
  {
    title: "Learn",
    description:
      "Master game mechanics, maps, roles, and core strategies with structured lessons tailored to your level.",
    icon: BookOpen,
    iconBg: "bg-purple-500/15 border-purple-500/30 text-purple-300",
  },
  {
    title: "Improve",
    description:
      "Turn knowledge into action with daily quests, practice routines, and personalized coaching from XPLO.",
    icon: TrendingUp,
    iconBg: "bg-cyan-500/15 border-cyan-500/30 text-[#22D3EE]",
  },
  {
    title: "Track Progress",
    description:
      "Measure your growth with five-question knowledge quizzes, completed milestones, and clear insights.",
    icon: LineChart,
    iconBg: "bg-emerald-500/15 border-emerald-500/30 text-emerald-300",
  },
];

const JOURNEY_STEPS = [
  { step: "01", label: "Define Goals & Games", icon: Flag },
  { step: "02", label: "Meet XPLO Mentor", icon: Bot },
  { step: "03", label: "Get 7-Day Roadmap", icon: CalendarCheck2 },
  { step: "04", label: "Learn, Quiz & Level Up", icon: Trophy },
];

const MODULES = [
  {
    name: "XPLO AI Mentor",
    href: "/mentor",
    description: "Ask questions, get level-matched coaching, and receive tailored practice drills.",
    icon: Bot,
    iconBox: "bg-cyan-500/12 border-cyan-500/25 text-[#22D3EE]",
  },
  {
    name: "XPLO Academy",
    href: "/academy",
    description: "Curated lessons across Valorant, BGMI, Fortnite, and Minecraft.",
    icon: BookOpen,
    iconBox: "bg-purple-500/12 border-purple-500/25 text-purple-300",
  },
  {
    name: "XPLO Quests",
    href: "/quests",
    description: "Actionable daily objectives from your seven-day starter learning roadmap.",
    icon: Target,
    iconBox: "bg-emerald-500/12 border-emerald-500/25 text-emerald-300",
  },
  {
    name: "XPLO Arena",
    href: "/arena",
    description: "Five-question knowledge checks with instant feedback and explanations.",
    icon: Swords,
    iconBox: "bg-amber-500/12 border-amber-500/25 text-amber-300",
  },
  {
    name: "XPLO Insights",
    href: "/insights",
    description: "Clear summaries of completed lessons, quiz accuracy, and focus areas.",
    icon: LineChart,
    iconBox: "bg-sky-500/12 border-sky-500/25 text-sky-300",
  },
  {
    name: "XPLO Discover",
    href: "/discover",
    description: "Fresh external guides and gaming resources fetched with source links.",
    icon: Compass,
    iconBox: "bg-pink-500/12 border-pink-500/25 text-pink-300",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Landing Header */}
      <header className="sticky top-0 z-40 border-b border-white/8 bg-[#0B0D14]/88 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link href="/">
            <XploBrandMark />
          </Link>

          <nav aria-label="Landing navigation" className="hidden md:flex items-center gap-6 text-sm text-slate-300">
            <a href="#benefits" className="hover:text-white transition-colors">
              Why XPLO
            </a>
            <a href="#modules" className="hover:text-white transition-colors">
              Modules
            </a>
            <Link href="/dashboard" className="hover:text-white transition-colors">
              Demo Dashboard
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Button asChild size="sm" variant="outline" className="hidden sm:inline-flex">
              <Link href="/dashboard">Open Dashboard</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/onboarding">
                Start Your Journey
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="mx-auto max-w-7xl px-4 pt-10 pb-14 sm:px-6 lg:pt-18 lg:pb-20">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7 space-y-6">
              <Badge variant="cyan" className="px-3 py-1 text-xs">
                <Sparkles className="h-3.5 w-3.5" />
                AI-Powered Gaming Learning &amp; Development
              </Badge>

              <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.08]">
                Your Game. Your Journey.{" "}
                <span className="bg-gradient-to-r from-[#A78BFA] via-[#8B5CF6] to-[#22D3EE] bg-clip-text text-transparent">
                  Your Next Level.
                </span>
              </h1>

              <p className="max-w-2xl text-base sm:text-lg text-slate-300 leading-relaxed">
                Discover your potential, learn smarter and improve your gaming
                knowledge with your personal AI Gaming Mentor.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Button asChild size="lg">
                  <Link href="/onboarding">
                    Start Your Journey
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="secondary">
                  <a href="#modules">Explore XPLO</a>
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#22D3EE]" />
                  Instant demo-player session (no signup friction)
                </span>
                <span className="hidden sm:inline">•</span>
                <span className="inline-flex items-center gap-1.5">
                  <GiConsoleController className="h-4 w-4 text-purple-300" />
                  Valorant, BGMI, Fortnite, Minecraft &amp; more
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 flex justify-center">
              <div className="relative flex flex-col items-center justify-center rounded-3xl border border-white/10 bg-gradient-to-b from-[#171C2B]/85 to-[#10141F]/95 px-8 py-8 shadow-[0_24px_70px_rgba(124,58,237,0.18)]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-1 rounded-3xl bg-gradient-to-tr from-[#7C3AED]/15 via-transparent to-[#22D3EE]/15 blur-xl"
                />
                <XploMascot state="hero" size="large" animate priority className="relative z-10" />
                <div className="relative z-10 mt-4 flex items-center gap-2 rounded-full border border-white/10 bg-[#0B0D14]/90 px-4 py-1.5 text-xs text-slate-200">
                  <Bot className="h-3.5 w-3.5 text-[#22D3EE]" />
                  <span>
                    Meet <strong className="text-white">XPLO</strong> — Your AI Gaming Mentor
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Step Journey Strip */}
          <div className="mt-14 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {JOURNEY_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="flex items-center gap-3 rounded-2xl border border-white/8 bg-[#121622]/75 px-4 py-3.5"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#22D3EE]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Step {item.step}
                    </div>
                    <div className="truncate text-xs sm:text-sm font-medium text-slate-200">
                      {item.label}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Three Benefits */}
        <section id="benefits" className="border-t border-white/8 bg-[#0E111B]/70 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mb-10 max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Built for focused, step-by-step improvement
              </h2>
              <p className="mt-2 text-slate-400">
                Follow a clear path from onboarding to mastery without noise or clutter.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {BENEFITS.map((benefit) => {
                const Icon = benefit.icon;
                return (
                  <Card key={benefit.title} className="hover:border-[#8B5CF6]/40 transition-colors">
                    <CardHeader>
                      <div
                        className={`mb-2 flex h-11 w-11 items-center justify-center rounded-xl border ${benefit.iconBg}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <CardTitle>{benefit.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription>{benefit.description}</CardDescription>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Six Connected Modules */}
        <section id="modules" className="py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-10">
              <div>
                <Badge variant="default" className="mb-3">
                  Six Connected Modules
                </Badge>
                <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Everything you need to level up smarter
                </h2>
              </div>
              <Button asChild variant="cyan">
                <Link href="/onboarding">
                  Build My 7-Day Roadmap
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {MODULES.map((mod) => {
                const Icon = mod.icon;
                return (
                  <Link key={mod.name} href={mod.href} className="group">
                    <Card className="h-full hover:border-[#8B5CF6]/45 hover:bg-[#151A29] transition-all">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div
                              className={`flex h-10 w-10 items-center justify-center rounded-xl border ${mod.iconBox}`}
                            >
                              <Icon className="h-5 w-5" />
                            </div>
                            <CardTitle className="text-base">{mod.name}</CardTitle>
                          </div>
                          <ArrowUpRight className="h-4 w-4 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#22D3EE]" />
                        </div>
                      </CardHeader>
                      <CardContent>
                        <CardDescription>{mod.description}</CardDescription>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/8 py-8 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>XPLO MVP — Your journey. Your game. Your next level.</span>
          <span>Demo-player mode active • Powered by Next.js, DeepSeek &amp; TinyFish</span>
        </div>
      </footer>
    </div>
  );
}
