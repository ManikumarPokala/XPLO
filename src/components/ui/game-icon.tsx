import { Sparkles } from "lucide-react";
import {
  GiCastle,
  GiConsoleController,
  GiCrosshair,
  GiCubes,
  GiJetpack,
  GiParachute,
  GiRocket,
  GiSwordClash,
  GiTargetArrows,
} from "react-icons/gi";
import { cn } from "@/lib/utils/cn";

const GAME_ICON_CONFIG: Record<
  string,
  {
    icon: React.ComponentType<{ className?: string }>;
    tint: string;
    bg: string;
  }
> = {
  valorant: {
    icon: GiCrosshair,
    tint: "text-rose-300",
    bg: "bg-rose-500/12 border-rose-500/25",
  },
  bgmi: {
    icon: GiParachute,
    tint: "text-amber-300",
    bg: "bg-amber-500/12 border-amber-500/25",
  },
  fortnite: {
    icon: GiCastle,
    tint: "text-sky-300",
    bg: "bg-sky-500/12 border-sky-500/25",
  },
  minecraft: {
    icon: GiCubes,
    tint: "text-emerald-300",
    bg: "bg-emerald-500/12 border-emerald-500/25",
  },
  "counter-strike-2": {
    icon: GiTargetArrows,
    tint: "text-orange-300",
    bg: "bg-orange-500/12 border-orange-500/25",
  },
  "league-of-legends": {
    icon: GiSwordClash,
    tint: "text-indigo-300",
    bg: "bg-indigo-500/12 border-indigo-500/25",
  },
  "apex-legends": {
    icon: GiJetpack,
    tint: "text-red-300",
    bg: "bg-red-500/12 border-red-500/25",
  },
  "rocket-league": {
    icon: GiRocket,
    tint: "text-cyan-300",
    bg: "bg-cyan-500/12 border-cyan-500/25",
  },
};

export function GameIcon({
  slug,
  framed = false,
  className,
}: {
  slug: string;
  framed?: boolean;
  className?: string;
}) {
  const normalized = slug.toLowerCase().trim().replace(/\s+/g, "-");
  const cfg = GAME_ICON_CONFIG[normalized] ?? {
    icon: GiConsoleController,
    tint: "text-purple-300",
    bg: "bg-purple-500/12 border-purple-500/25",
  };
  const Icon = cfg.icon;

  if (!framed) {
    return <Icon className={cn("h-4 w-4", cfg.tint, className)} />;
  }

  return (
    <span
      className={cn(
        "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border",
        cfg.bg,
        className
      )}
    >
      <Icon className={cn("h-5 w-5", cfg.tint)} />
    </span>
  );
}

export function XploBrandMark({
  size = "md",
  showSubtitle = false,
}: {
  size?: "sm" | "md";
  showSubtitle?: boolean;
}) {
  return (
    <div className="flex items-center gap-2.5 shrink-0">
      <span
        className={cn(
          "relative flex items-center justify-center rounded-xl bg-gradient-to-br from-[#7C3AED] via-[#6D28D9] to-[#06B6D4] text-white shadow-[0_0_20px_rgba(124,58,237,0.35)] ring-1 ring-white/20",
          size === "sm" ? "h-8 w-8" : "h-9 w-9"
        )}
      >
        <Sparkles className={size === "sm" ? "h-4 w-4" : "h-4.5 w-4.5"} />
      </span>
      <div className="flex flex-col leading-none">
        <span className="text-base font-bold tracking-tight text-white">
          XPLO
        </span>
        {showSubtitle && (
          <span className="text-[11px] font-medium text-slate-400">
            AI Gaming Mentor
          </span>
        )}
      </div>
    </div>
  );
}
