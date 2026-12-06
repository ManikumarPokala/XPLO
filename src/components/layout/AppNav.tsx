"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bot,
  BookOpen,
  ChevronDown,
  Compass,
  LayoutDashboard,
  LineChart,
  RotateCcw,
  Settings,
  Sparkles,
  Swords,
  Target,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { XploBrandMark } from "@/components/ui/game-icon";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const MAIN_NAV: NavItem[] = [
  { label: "Home", href: "/dashboard", icon: LayoutDashboard },
  { label: "XPLO Mentor", href: "/mentor", icon: Bot },
  { label: "Academy", href: "/academy", icon: BookOpen },
  { label: "Quests", href: "/quests", icon: Target },
  { label: "Arena", href: "/arena", icon: Swords },
  { label: "Insights", href: "/insights", icon: LineChart },
  { label: "Discover", href: "/discover", icon: Compass },
];

export interface AppNavProps {
  playerName?: string | null;
  storageMode?: string;
}

export function AppNav({ playerName, storageMode }: AppNavProps) {
  const pathname = usePathname();

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/8 bg-[#0B0D14]/88 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href={playerName ? "/dashboard" : "/"} className="shrink-0">
            <XploBrandMark showSubtitle />
          </Link>

          <nav
            aria-label="Main navigation"
            className="hidden lg:flex items-center gap-1 rounded-2xl border border-white/6 bg-[#101420]/70 p-1"
          >
            {MAIN_NAV.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm font-medium transition-all",
                    isActive
                      ? "bg-[#7C3AED]/22 text-white shadow-[inset_0_0_0_1px_rgba(139,92,246,0.4)]"
                      : "text-slate-400 hover:bg-white/6 hover:text-slate-100"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 transition-colors",
                      isActive ? "text-[#22D3EE]" : "text-slate-400"
                    )}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <Badge variant="outline" className="hidden sm:inline-flex text-[11px]">
              <Sparkles className="h-3 w-3 text-[#22D3EE]" />
              Demo Mode
            </Badge>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#121622] px-3 py-1.5 text-sm font-medium text-slate-200 hover:border-[#8B5CF6]/50 hover:bg-[#171C2B] transition-colors cursor-pointer"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-[#7C3AED]/40 to-[#22D3EE]/30 text-xs font-bold text-white ring-1 ring-white/15">
                    {playerName ? playerName.slice(0, 1).toUpperCase() : "P"}
                  </span>
                  <span className="max-w-[110px] truncate">
                    {playerName || "Demo Player"}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>
                  <div>{playerName || "Demo Player"}</div>
                  <div className="text-[11px] font-normal text-slate-500">
                    Demo session {storageMode ? `• ${storageMode}` : ""}
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/discover">
                    <Compass className="h-4 w-4 text-[#22D3EE]" />
                    Discover Guides
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/profile">
                    <User className="h-4 w-4 text-purple-300" />
                    Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/settings">
                    <Settings className="h-4 w-4 text-slate-400" />
                    Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/onboarding">
                    <RotateCcw className="h-4 w-4 text-[#22D3EE]" />
                    Update Goals &amp; Games
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t border-white/10 bg-[#0B0D14]/95 px-1.5 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden"
      >
        {MAIN_NAV.slice(0, 6).map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-[11px] font-medium transition-colors",
                isActive
                  ? "bg-[#7C3AED]/18 text-[#22D3EE]"
                  : "text-slate-400 hover:text-slate-200"
              )}
            >
              <Icon className="h-4 w-4" />
              <span className="truncate max-w-[54px]">
                {item.label === "XPLO Mentor" ? "Mentor" : item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
