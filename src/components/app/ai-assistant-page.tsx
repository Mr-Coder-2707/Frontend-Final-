"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BarChart3,
  BookOpenCheck,
  Building2,
  Calculator,
  FileBarChart2,
  History,
  Info,
  Landmark,
  Lightbulb,
  Loader2,
  MessageSquare,
  Paperclip,
  Plus,
  SendHorizonal,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { aiApi } from "@/lib/api/settings";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { AiMessage } from "@/lib/api/types";

/** Functional seeded prompts (not UI labels) — inline per language is intentional. */
const TOOLS = [
  {
    key: "calculate",
    icon: Calculator,
    seedEn: "Estimate my total emissions for the latest 12 months and break them down by scope.",
    seedAr: "قدّر إجمالي انبعاثاتي لآخر 12 شهرًا وقسّمها حسب النطاقات.",
  },
  {
    key: "analyze",
    icon: BarChart3,
    seedEn: "Analyze my emissions data and highlight the main hotspots and trends.",
    seedAr: "حلل بيانات انبعاثاتي وأبرز المصادر الرئيسية والاتجاهات العامة.",
  },
  {
    key: "compare",
    icon: Building2,
    seedEn: "Compare my performance across the available periods and explain how my carbon intensity moved.",
    seedAr: "قارن أدائي عبر الفترات المتاحة واشرح كيف تغيرت شدتي الكربونية.",
  },
  {
    key: "reports",
    icon: FileBarChart2,
    seedEn: "Draft an outline for a carbon footprint report I can share with stakeholders.",
    seedAr: "اقترح مخططًا لتقرير البصمة الكربونية يمكنني مشاركته مع أصحاب المصلحة.",
  },
  {
    key: "regulations",
    icon: Landmark,
    seedEn: "Summarize the Egyptian environmental regulations relevant to my operations.",
    seedAr: "لخص اللوائح البيئية المصرية ذات الصلة بعمليات منشأتي.",
  },
  {
    key: "optimize",
    icon: Lightbulb,
    seedEn: "Suggest practical ways to reduce my energy consumption and CO₂ emissions.",
    seedAr: "اقترح طرقًا عملية لخفض استهلاك الطاقة وانبعاثات CO₂ لديّ.",
  },
  {
    key: "practices",
    icon: BookOpenCheck,
    seedEn: "Share best practices for carbon management in the cement industry.",
    seedAr: "شاركني أفضل ممارسات إدارة الكربون في صناعة الأسمنت.",
  },
] as const;

export function AiAssistantPage() {
  const { t, lang, dir, formatDate } = useI18n();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [input, setInput] = useState("");
  const [historySearch, setHistorySearch] = useState("");
  const [sheet, setSheet] = useState<"history" | "tools" | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const conversationsQ = useQuery({
    queryKey: ["ai-conversations"],
    queryFn: aiApi.conversations,
  });

  const conversations = filterConversations(conversationsQ.data?.conversations ?? [], historySearch);

  const chatMut = useMutation({
    mutationFn: aiApi.chat,
    onSuccess: (data) => {
      setActiveId(data.conversationId);
      setMessages((prev) => [
        ...prev,
        { id: `assistant-${Date.now()}`, role: "assistant", content: data.reply, createdAt: new Date().toISOString() },
      ]);
      void queryClient.invalidateQueries({ queryKey: ["ai-conversations"] });
    },
    onError: () => {
      setMessages((prev) => prev.filter((m) => !m.id.startsWith("optimistic-")));
      toast({ title: t("common.error"), variant: "destructive" });
    },
  });

  // Keep the chat pinned to the latest message
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, chatMut.isPending]);

  function sendMessage(raw: string) {
    const message = raw.trim();
    if (!message || chatMut.isPending) return;
    const tempId = `optimistic-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      { id: tempId, role: "user", content: message, createdAt: new Date().toISOString() },
    ]);
    setInput("");
    if (taRef.current) taRef.current.style.height = "auto";
    chatMut.mutate({ conversationId: activeId ?? undefined, message });
  }

  async function openConversation(id: string) {
    try {
      const res = await aiApi.conversation(id);
      setActiveId(id);
      setMessages(res.conversation.messages);
      setSheet(null);
    } catch {
      toast({ title: t("common.error"), variant: "destructive" });
    }
  }

  function newChat() {
    setActiveId(null);
    setMessages([]);
    setSheet(null);
    taRef.current?.focus();
  }

  function autoGrow() {
    const el = taRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
  }

  async function handleAttach(file: File | undefined) {
    if (!file) return;
    try {
      const text = await file.text();
      let rows = 0;
      if (file.name.toLowerCase().endsWith(".json")) {
        const data: unknown = JSON.parse(text);
        if (!Array.isArray(data)) throw new Error("BAD_FILE");
        rows = data.length;
      } else {
        const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
        if (!lines.length || !lines[0].toLowerCase().includes("month")) throw new Error("BAD_FILE");
        rows = Math.max(0, lines.length - 1);
      }
      if (rows <= 0) throw new Error("BAD_FILE");
      sendMessage(t("ai.chat.fileAttached", { name: file.name, rows }));
    } catch {
      toast({ title: t("ai.chat.fileError"), variant: "destructive" });
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  // History opens from the start edge, tools from the end edge (mirrors the desktop grid)
  const startSide = dir === "rtl" ? "right" : "left";
  const endSide = dir === "rtl" ? "left" : "right";

  return (
    <main className="min-w-0 px-4 lg:px-8">
      <div className="grid h-[calc(100svh-7rem)] min-h-[560px] gap-4 lg:grid-cols-[260px_1fr_260px]">
        {/* ------------------------------------------------ History (desktop) */}
        <aside className="hidden min-h-0 flex-col rounded-xl border bg-card p-3 lg:flex" aria-label={t("ai.history.title")}>
          <Button className="w-full" onClick={newChat}>
            <Plus aria-hidden="true" />
            {t("ai.history.newChat")}
          </Button>
          <div className="mt-3">
            <Input
              value={historySearch}
              onChange={(e) => setHistorySearch(e.target.value)}
              placeholder={t("ai.history.search")}
              aria-label={t("ai.history.search")}
            />
          </div>
          <div className="mt-2 min-h-0 flex-1 overflow-y-auto scroll-slim" role="list">
            {conversations.length === 0 ? (
              <p className="px-1 py-4 text-xs text-muted-foreground">{t("ai.history.empty")}</p>
            ) : (
              <ul className="divide-y divide-border/70">
                {conversations.map((c) => (
                  <li key={c.id} role="listitem">
                    <button
                      type="button"
                      onClick={() => void openConversation(c.id)}
                      aria-current={activeId === c.id}
                      className={cn(
                        "flex w-full items-center gap-2 px-2 py-2.5 text-start transition-colors hover:bg-accent/50",
                        activeId === c.id && "bg-accent/50",
                      )}
                    >
                      <MessageSquare className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                      <span className="min-w-0 flex-1 truncate text-sm">{c.title}</span>
                      <span className="shrink-0 text-[11px] text-muted-foreground">{formatDate(c.updatedAt)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>

        {/* ------------------------------------------------ Chat */}
        <section className="flex min-h-0 min-w-0 flex-col overflow-hidden rounded-xl border bg-card" aria-label={t("ai.title")}>
          <div className="flex items-center gap-2 px-3 py-2.5">
            <h2 className="display min-w-0 flex-1 truncate text-base font-semibold tracking-tight">{t("ai.title")}</h2>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label={t("ai.history.title")}
              onClick={() => setSheet("history")}
            >
              <History aria-hidden="true" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label={t("ai.tools.title")}
              onClick={() => setSheet("tools")}
            >
              <Wrench aria-hidden="true" />
            </Button>
          </div>

          <p className="flex items-start gap-2 border-b bg-muted/60 px-4 py-2 text-xs text-muted-foreground">
            <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            <span>{t("ai.chat.demoNotice")}</span>
          </p>

          <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto scroll-slim p-4">
            {messages.length === 0 && !chatMut.isPending ? (
              <div className="mx-auto flex h-full max-w-md flex-col items-center justify-center gap-4 text-center">
                <Image
                  src="/mascot-avatar.png"
                  alt="CARBONA"
                  width={80}
                  height={80}
                  className="size-20 rounded-full bg-accent p-1"
                />
                <div>
                  <h3 className="display text-xl font-semibold tracking-tight">{t("ai.chat.welcomeTitle")}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{t("ai.chat.welcomeText")}</p>
                </div>
                <div className="grid w-full gap-2 sm:grid-cols-2">
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <Button
                      key={i}
                      variant="outline"
                      className="justify-start text-sm"
                      onClick={() => sendMessage(t(`ai.chat.tasks.${i}`))}
                    >
                      {t(`ai.chat.tasks.${i}`)}
                    </Button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mx-auto max-w-2xl space-y-4">
                {messages.map((m) =>
                  m.role === "user" ? (
                    <div key={m.id} className="flex justify-end">
                      <div className="max-w-[80%] whitespace-pre-wrap rounded-2xl rounded-ee-sm bg-forest-800 px-4 py-2.5 text-sm text-cream">
                        {m.content}
                      </div>
                    </div>
                  ) : (
                    <div key={m.id} className="flex items-start gap-2.5">
                      <Image
                        src="/mascot-avatar.png"
                        alt=""
                        width={32}
                        height={32}
                        className="mt-0.5 size-8 shrink-0 rounded-full bg-accent p-0.5"
                      />
                      <div className="max-w-[80%] whitespace-pre-wrap rounded-2xl rounded-es-sm border bg-card px-4 py-2.5 text-sm">
                        {m.content}
                      </div>
                    </div>
                  ),
                )}
                {chatMut.isPending && (
                  <div className="flex items-start gap-2.5">
                    <Image
                      src="/mascot-avatar.png"
                      alt=""
                      width={32}
                      height={32}
                      className="mt-0.5 size-8 shrink-0 rounded-full bg-accent p-0.5"
                    />
                    <div className="flex items-center gap-2 rounded-2xl rounded-es-sm border bg-card px-4 py-2.5 text-sm text-muted-foreground">
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      {t("ai.chat.thinking")}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <form
            className="border-t p-3"
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
          >
            <div className="flex items-end gap-2">
              <input
                ref={fileRef}
                type="file"
                accept=".csv,.json"
                className="hidden"
                aria-hidden="true"
                tabIndex={-1}
                onChange={(e) => void handleAttach(e.target.files?.[0])}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={t("ai.chat.attach")}
                onClick={() => fileRef.current?.click()}
              >
                <Paperclip aria-hidden="true" />
              </Button>
              <Textarea
                ref={taRef}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  autoGrow();
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    sendMessage(input);
                  }
                }}
                placeholder={t("ai.chat.placeholder")}
                aria-label={t("ai.chat.placeholder")}
                rows={1}
                className="max-h-32 min-h-9 flex-1 resize-none overflow-y-auto scroll-slim py-2"
              />
              <Button
                type="submit"
                size="icon"
                aria-label={t("ai.chat.send")}
                disabled={input.trim() === "" || chatMut.isPending}
              >
                <SendHorizonal aria-hidden="true" className="rtl-flip" />
              </Button>
            </div>
            <p className="mt-2 text-[11px] text-muted-foreground">{t("ai.chat.hint")}</p>
          </form>
        </section>

        {/* ------------------------------------------------ Tools (desktop) */}
        <aside
          className="hidden min-h-0 flex-col overflow-hidden rounded-xl border bg-card p-3 lg:flex"
          aria-label={t("ai.tools.title")}
        >
          <h3 className="px-1 pb-2 text-sm font-semibold">{t("ai.tools.title")}</h3>
          <div className="min-h-0 flex-1 space-y-2 overflow-y-auto scroll-slim">
            {TOOLS.map((tool) => (
              <button
                key={tool.key}
                type="button"
                onClick={() => {
                  setInput(lang === "ar" ? tool.seedAr : tool.seedEn);
                  taRef.current?.focus();
                }}
                className="flex w-full items-start gap-2.5 rounded-lg border p-2.5 text-start transition-colors hover:border-forest-700/50 hover:bg-accent/40"
              >
                <tool.icon className="mt-0.5 size-4 shrink-0 text-forest-700 dark:text-emerald-300" aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block text-sm font-medium">{t(`ai.tools.${tool.key}`)}</span>
                  <span className="block text-xs leading-relaxed text-muted-foreground">
                    {t(`ai.tools.${tool.key}Desc`)}
                  </span>
                </span>
              </button>
            ))}
          </div>
          <div className="flex justify-center pt-3">
            <Image src="/mascot-avatar.png" alt="" width={48} height={48} className="size-12 rounded-full bg-accent p-1" />
          </div>
        </aside>
      </div>

      {/* ------------------------------------------------ Mobile sheets */}
      <Sheet open={sheet === "history"} onOpenChange={(o) => setSheet(o ? "history" : null)}>
        <SheetContent side={startSide} className="w-80 p-3">
          <SheetHeader className="p-1 pe-8">
            <SheetTitle>{t("ai.history.title")}</SheetTitle>
          </SheetHeader>
          <div className="flex h-[calc(100%-3.5rem)] flex-col">
            <Button
              className="w-full"
              onClick={() => {
                newChat();
              }}
            >
              <Plus aria-hidden="true" />
              {t("ai.history.newChat")}
            </Button>
            <div className="mt-3">
              <Input
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder={t("ai.history.search")}
                aria-label={t("ai.history.search")}
              />
            </div>
            <div className="mt-2 min-h-0 flex-1 overflow-y-auto scroll-slim">
              {conversations.length === 0 ? (
                <p className="px-1 py-4 text-xs text-muted-foreground">{t("ai.history.empty")}</p>
              ) : (
                <ul className="divide-y divide-border/70">
                  {conversations.map((c) => (
                    <li key={c.id}>
                      <button
                        type="button"
                        onClick={() => void openConversation(c.id)}
                        className={cn(
                          "flex w-full items-center gap-2 px-2 py-2.5 text-start transition-colors hover:bg-accent/50",
                          activeId === c.id && "bg-accent/50",
                        )}
                      >
                        <MessageSquare className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                        <span className="min-w-0 flex-1 truncate text-sm">{c.title}</span>
                        <span className="shrink-0 text-[11px] text-muted-foreground">{formatDate(c.updatedAt)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={sheet === "tools"} onOpenChange={(o) => setSheet(o ? "tools" : null)}>
        <SheetContent side={endSide} className="w-80 p-3">
          <SheetHeader className="p-1 pe-8">
            <SheetTitle>{t("ai.tools.title")}</SheetTitle>
          </SheetHeader>
          <div className="h-[calc(100%-3.5rem)] space-y-2 overflow-y-auto scroll-slim">
            {TOOLS.map((tool) => (
              <button
                key={tool.key}
                type="button"
                onClick={() => {
                  setInput(lang === "ar" ? tool.seedAr : tool.seedEn);
                  setSheet(null);
                  taRef.current?.focus();
                }}
                className="flex w-full items-start gap-2.5 rounded-lg border p-2.5 text-start transition-colors hover:border-forest-700/50 hover:bg-accent/40"
              >
                <tool.icon className="mt-0.5 size-4 shrink-0 text-forest-700 dark:text-emerald-300" aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block text-sm font-medium">{t(`ai.tools.${tool.key}`)}</span>
                  <span className="block text-xs leading-relaxed text-muted-foreground">
                    {t(`ai.tools.${tool.key}Desc`)}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </SheetContent>
      </Sheet>
    </main>
  );
}

/** Conversation history text filter. */
function filterConversations(
  list: { id: string; title: string; updatedAt: string }[],
  search: string,
): { id: string; title: string; updatedAt: string }[] {
  const q = search.trim().toLowerCase();
  if (!q) return list;
  return list.filter((c) => c.title.toLowerCase().includes(q));
}
