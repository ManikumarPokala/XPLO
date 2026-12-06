"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Bot,
  Compass,
  Crosshair,
  ExternalLink,
  MessageSquarePlus,
  Send,
  ShieldCheck,
  Sparkles,
  Swords,
  Target,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/input";
import { XploMascot } from "@/components/mascot/XploMascot";
import type {
  ChatMessageRecord,
  ChatSessionRecord,
  PlayerRecord,
} from "@/types/xplo";
import { cn } from "@/lib/utils/cn";

interface MentorChatClientProps {
  player: PlayerRecord;
  initialSessions: ChatSessionRecord[];
  initialSessionId: string | null;
  initialMessages: ChatMessageRecord[];
  deepseekConfigured: boolean;
  tinyfishConfigured: boolean;
}

const QUICK_PROMPTS = [
  { label: "Explain crosshair placement", icon: Crosshair },
  { label: "Give me an aim practice routine", icon: Target },
  { label: "How should I prepare for ranked play?", icon: ShieldCheck },
  { label: "Recommend my next Academy lesson", icon: BookOpen },
];

function renderInlineMarkdown(line: string) {
  const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={idx} className="italic text-cyan-200">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function renderFormattedMessage(content: string) {
  return content.split("\n").map((line, i) => (
    <span key={i} className="block min-h-[1em]">
      {renderInlineMarkdown(line)}
    </span>
  ));
}

export function MentorChatClient({
  player,
  initialSessions,
  initialSessionId,
  initialMessages,
  deepseekConfigured,
  tinyfishConfigured,
}: MentorChatClientProps) {
  const [sessions, setSessions] = useState<ChatSessionRecord[]>(initialSessions);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(initialSessionId);
  const [messages, setMessages] = useState<ChatMessageRecord[]>(initialMessages);
  const [input, setInput] = useState("");
  const [useWebResearch, setUseWebResearch] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [followUps, setFollowUps] = useState<string[]>([]);
  const [recommendedAction, setRecommendedAction] = useState<{
    title: string;
    type: string;
    href?: string;
  } | null>(null);
  const [retrievedSources, setRetrievedSources] = useState<
    Array<{ title: string; sourceUrl: string; snippet: string }>
  >([]);
  const [notice, setNotice] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);
  const tempSeqRef = useRef(0);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const loadSession = async (sessionId: string) => {
    setError(null);
    setActiveSessionId(sessionId);
    const res = await fetch(`/api/ai/mentor?sessionId=${encodeURIComponent(sessionId)}`);
    if (res.ok) {
      const data = await res.json();
      setMessages(data.messages ?? []);
      setFollowUps([]);
      setRecommendedAction(null);
      setRetrievedSources([]);
    }
  };

  const handleNewChat = () => {
    setActiveSessionId(null);
    setMessages([]);
    setFollowUps([]);
    setRecommendedAction(null);
    setRetrievedSources([]);
    setError(null);
    setNotice(null);
  };

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setError(null);
    setNotice(null);
    setSending(true);

    tempSeqRef.current += 1;
    const optimisticUser: ChatMessageRecord = {
      id: `temp-${tempSeqRef.current}`,
      sessionId: activeSessionId ?? "new",
      role: "user",
      content: trimmed,
      createdAt: "",
    };
    setMessages((prev) => [...prev, optimisticUser]);
    setInput("");

    try {
      const res = await fetch("/api/ai/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: activeSessionId ?? undefined,
          message: trimmed,
          useWebResearch,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "XPLO could not reply right now.");
        setSending(false);
        return;
      }

      setActiveSessionId(data.sessionId);
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== optimisticUser.id),
        data.userMessage,
        data.assistantMessage,
      ]);
      setFollowUps(data.suggestedFollowUps ?? []);
      setRecommendedAction(data.recommendedAction ?? null);
      setRetrievedSources(data.researchSources ?? []);
      if (data.researchNotice) {
        setNotice(data.researchNotice);
      }

      // Refresh session list
      const listRes = await fetch("/api/ai/mentor");
      if (listRes.ok) {
        const listData = await listRes.json();
        setSessions(listData.sessions ?? []);
      }
    } catch {
      setError("Network error while contacting XPLO Mentor.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Sidebar: Session History & Player Context */}
      <aside className="lg:col-span-4 space-y-4">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <XploMascot
                  state={sending ? "thinking" : "waving"}
                  size="small"
                />
                <div>
                  <CardTitle className="text-base">XPLO AI Mentor</CardTitle>
                  <CardDescription className="text-xs">
                    {deepseekConfigured ? "DeepSeek Live" : "Demo Mock Mode"}
                  </CardDescription>
                </div>
              </div>
              <Button size="sm" variant="outline" onClick={handleNewChat}>
                <MessageSquarePlus className="h-4 w-4" />
                New
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 text-xs text-slate-400">
            <div className="rounded-xl border border-white/8 bg-[#0D101A] p-3 space-y-1.5">
              <div className="font-medium text-slate-200">Active Context</div>
              <div>
                Games:{" "}
                <span className="text-slate-200">
                  {player.games.map((g) => g.name).join(", ")}
                </span>
              </div>
              <div>
                Level: <span className="text-slate-200">{player.experienceLevel}</span> •{" "}
                {player.dailyLearningTime}/day
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="font-medium text-slate-300">Saved Conversations</div>
              {sessions.length === 0 ? (
                <p className="text-slate-500">No saved chats yet. Ask a question below.</p>
              ) : (
                <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
                  {sessions.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => loadSession(s.id)}
                      className={cn(
                        "w-full rounded-xl px-3 py-2 text-left text-xs transition-colors truncate cursor-pointer",
                        activeSessionId === s.id
                          ? "bg-[#7C3AED]/20 text-white border border-[#8B5CF6]/40"
                          : "bg-white/4 text-slate-300 hover:bg-white/8"
                      )}
                    >
                      {s.title}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {QUICK_PROMPTS.map(({ label, icon: Icon }) => (
              <button
                key={label}
                type="button"
                disabled={sending}
                onClick={() => sendMessage(label)}
                className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#0D101A] px-3 py-2 text-xs text-slate-200 hover:border-[#22D3EE]/50 hover:text-white transition-colors cursor-pointer text-left"
              >
                <Icon className="h-3.5 w-3.5 shrink-0 text-[#22D3EE]" />
                <span>{label}</span>
              </button>
            ))}
            <div className="flex flex-wrap gap-2 pt-1">
              <Link
                href="/arena"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#8B5CF6]/40 bg-[#7C3AED]/15 px-3 py-1.5 text-xs text-purple-200 hover:bg-[#7C3AED]/25"
              >
                <Swords className="h-3.5 w-3.5" />
                Test my knowledge
              </Link>
              <Link
                href="/discover"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#22D3EE]/35 bg-[#22D3EE]/10 px-3 py-1.5 text-xs text-cyan-200 hover:bg-[#22D3EE]/20"
              >
                <Compass className="h-3.5 w-3.5" />
                Find useful guides
              </Link>
            </div>
          </CardContent>
        </Card>
      </aside>

      {/* Main Chat Panel */}
      <section className="lg:col-span-8 flex flex-col">
        <Card className="flex flex-col min-h-[540px] max-h-[75vh]">
          <CardHeader className="border-b border-white/8 pb-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#22D3EE]" />
                <CardTitle className="text-base">Mentor Session</CardTitle>
              </div>
              {!deepseekConfigured && (
                <Badge variant="warning">
                  Mock Mode (add DEEPSEEK_API_KEY for live AI)
                </Badge>
              )}
            </div>
          </CardHeader>

          <CardContent className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {messages.length === 0 && !sending ? (
              <div className="flex flex-col items-center justify-center text-center py-10 space-y-4">
                <XploMascot state="waving" size="medium" />
                <div className="space-y-1.5 max-w-md">
                  <h2 className="text-lg font-semibold text-white">
                    Ask XPLO anything about{" "}
                    {player.games.map((g) => g.name).join(" or ")}
                  </h2>
                  <p className="text-sm text-slate-400">
                    Get explanations matched to your {player.experienceLevel} level,
                    practice drills, and recommended lessons.
                  </p>
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    "flex gap-3",
                    msg.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  {msg.role === "assistant" && (
                    <div className="shrink-0 mt-1">
                      <XploMascot state="idea" size="small" className="h-9 w-9" />
                    </div>
                  )}
                  <div
                    className={cn(
                      "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed space-y-1",
                      msg.role === "user"
                        ? "bg-[#7C3AED] text-white"
                        : "border border-white/10 bg-[#0D101A] text-slate-200"
                    )}
                  >
                    {msg.role === "assistant" && (
                      <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#22D3EE]">
                        <Bot className="h-3.5 w-3.5" />
                        XPLO Mentor
                      </div>
                    )}
                    {msg.role === "assistant"
                      ? renderFormattedMessage(msg.content)
                      : msg.content}
                  </div>
                </div>
              ))
            )}

            {/* Thinking mascot shown ONLY while request is processing */}
            {sending && (
              <div className="flex items-center gap-3">
                <XploMascot state="thinking" size="small" className="h-11 w-11" />
                <div className="rounded-2xl border border-[#22D3EE]/30 bg-[#0D101A] px-4 py-3 text-sm text-slate-300">
                  XPLO is thinking through your question...
                </div>
              </div>
            )}

            {/* Retrieved TinyFish sources if web research was toggled */}
            {retrievedSources.length > 0 && (
              <div className="rounded-xl border border-[#22D3EE]/25 bg-[#0D101A] p-3 space-y-2">
                <div className="text-xs font-semibold text-[#22D3EE]">
                  Sources checked via TinyFish
                </div>
                <div className="space-y-1.5">
                  {retrievedSources.map((src) => (
                    <a
                      key={src.sourceUrl}
                      href={src.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 text-xs text-slate-300 hover:text-white"
                    >
                      <span className="truncate">{src.title}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#22D3EE]" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {notice && (
              <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                {notice}
              </div>
            )}

            {recommendedAction?.href && (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#8B5CF6]/35 bg-[#7C3AED]/10 px-4 py-3">
                <div className="text-xs text-slate-200">
                  <span className="font-semibold text-purple-200">Next Step:</span>{" "}
                  {recommendedAction.title}
                </div>
                <Button asChild size="sm" variant="cyan">
                  <Link href={recommendedAction.href}>
                    Go <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            )}

            {followUps.length > 0 && !sending && (
              <div className="flex flex-wrap gap-2 pt-1">
                {followUps.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="rounded-full border border-white/12 bg-white/5 px-3 py-1 text-xs text-slate-300 hover:border-[#22D3EE]/50 hover:text-white cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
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

            <div ref={bottomRef} />
          </CardContent>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="border-t border-white/8 p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useWebResearch}
                  onChange={(e) => setUseWebResearch(e.target.checked)}
                  className="rounded border-white/20 accent-[#22D3EE]"
                />
                <Compass className="h-3.5 w-3.5 text-[#22D3EE]" />
                <span>
                  Include live TinyFish web research{" "}
                  {!tinyfishConfigured && "(requires TINYFISH_API_KEY)"}
                </span>
              </label>
            </div>

            <div className="flex gap-2.5">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage(input);
                  }
                }}
                placeholder={`Ask XPLO about ${player.games[0]?.name ?? "your game"}...`}
                className="min-h-[48px] max-h-32 resize-none"
                disabled={sending}
              />
              <Button
                type="submit"
                disabled={sending || !input.trim()}
                className="self-end h-12 px-5"
              >
                <Send className="h-4 w-4" />
                <span className="sr-only sm:not-sr-only">Send</span>
              </Button>
            </div>
          </form>
        </Card>
      </section>
    </div>
  );
}
