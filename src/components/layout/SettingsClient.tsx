"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Database, KeyRound, Lock, RotateCcw, Server, ShieldAlert, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface SettingsClientProps {
  hasPlayer: boolean;
  playerName?: string;
  storageMode: string;
  databaseConfigured: boolean;
  deepseekConfigured: boolean;
  tinyfishConfigured: boolean;
}

export function SettingsClient({
  hasPlayer,
  playerName,
  storageMode,
  databaseConfigured,
  deepseekConfigured,
  tinyfishConfigured,
}: SettingsClientProps) {
  const router = useRouter();
  const [resetting, setResetting] = useState(false);

  const handleReset = async () => {
    setResetting(true);
    try {
      await fetch("/api/player", { method: "DELETE" });
      router.push("/onboarding");
      router.refresh();
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-1">
        <Badge variant="outline">
          <SlidersHorizontal className="h-3 w-3 text-[#22D3EE]" />
          Settings &amp; Environment Status
        </Badge>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">
          Session &amp; Provider Configuration
        </h1>
        <p className="text-sm text-slate-400">
          Demo-player session details and server-side integration status. Secret keys
          are never exposed to the browser.
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-[#22D3EE]" />
            <CardTitle>Demo Session Notice</CardTitle>
          </div>
          <CardDescription>
            XPLO MVP uses a cookie-backed demo session ({hasPlayer ? `active as ${playerName}` : "no active player"}) instead of production authentication.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-3">
          {hasPlayer ? (
            <>
              <Button asChild variant="secondary" size="sm">
                <Link href="/profile">Edit Profile</Link>
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleReset}
                disabled={resetting}
              >
                <RotateCcw className="h-4 w-4" />
                {resetting ? "Resetting..." : "Reset Demo Session"}
              </Button>
            </>
          ) : (
            <Button asChild size="sm">
              <Link href="/onboarding">Start Demo Session</Link>
            </Button>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Server className="h-5 w-5 text-purple-300" />
            <CardTitle>Server Integrations</CardTitle>
          </div>
          <CardDescription className="flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5 text-slate-400" />
            Active storage: {storageMode}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex items-center justify-between rounded-xl border border-white/8 bg-[#0D101A] px-4 py-3">
            <span className="flex items-center gap-2 text-slate-200">
              <Database className="h-4 w-4 text-slate-400" />
              Neon PostgreSQL (`DATABASE_URL`)
            </span>
            <Badge variant={databaseConfigured ? "success" : "warning"}>
              {databaseConfigured ? (
                <>
                  <CheckCircle2 className="h-3 w-3" /> Configured
                </>
              ) : (
                "Local Dev Store"
              )}
            </Badge>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-white/8 bg-[#0D101A] px-4 py-3">
            <span className="flex items-center gap-2 text-slate-200">
              <KeyRound className="h-4 w-4 text-slate-400" />
              DeepSeek AI (`DEEPSEEK_API_KEY`)
            </span>
            <Badge variant={deepseekConfigured ? "success" : "warning"}>
              {deepseekConfigured ? "Configured" : "Demo Mock Fallback"}
            </Badge>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-white/8 bg-[#0D101A] px-4 py-3">
            <span className="flex items-center gap-2 text-slate-200">
              <KeyRound className="h-4 w-4 text-slate-400" />
              TinyFish Research (`TINYFISH_API_KEY`)
            </span>
            <Badge variant={tinyfishConfigured ? "success" : "warning"}>
              {tinyfishConfigured ? "Configured" : "Not Configured"}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
