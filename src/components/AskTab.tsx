"use client";

import React, { useState } from "react";
import { Sparkles, Send, Loader2, Compass, ShieldAlert, Cpu } from "lucide-react";
import { MarkdownLite } from "@/components/MarkdownLite";

type SourceKind = "gemini-live" | "grounded-fallback";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  source?: SourceKind;
  model?: string;
  notice?: string;
  mode?: "qa" | "brief_2027";
}

const SUGGESTED_PROMPTS = [
  "What are Kavach AI's verified holdout FPR and credited OSS fixes?",
  "Explain the +0.0224 CareBounty leakage audit and ONNX runtime.",
  "How did Google PLE harness v10 verify XLSX and 3D IFC?",
  "Why did Santa 2026 pause and what are the honest GTM truths?",
];

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Ask anything about Raja Rajak's 2026 archive. This server route grounds Gemini (`gemini-2.5-flash` with fallback to `gemini-3.5-flash-lite`) strictly on `src/data/archive.ts` — and switches seamlessly to a deterministic grounded synthesizer if no `GEMINI_API_KEY` is configured.",
  source: "grounded-fallback",
  model: "ready",
};

export function AskTab() {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastRuntime, setLastRuntime] = useState<{
    source: SourceKind;
    model: string;
  } | null>(null);

  async function submitPrompt(question: string, mode: "qa" | "brief_2027") {
    const trimmed = question.trim();
    if (mode === "qa" && !trimmed) return;
    if (loading) return;

    setError(null);
    setLoading(true);

    const userText =
      mode === "brief_2027"
        ? "Synthesize 2027 Focus Brief from canonical 2026 archive metrics."
        : trimmed;

    setMessages((prev) => [
      ...prev,
      {
        id: `u-${Date.now()}`,
        role: "user",
        content: userText,
        mode,
      },
    ]);
    if (mode === "qa") setInput("");

    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: mode === "brief_2027" ? "" : trimmed,
          mode,
        }),
      });

      const data = (await response.json()) as {
        answer?: string;
        source?: SourceKind;
        model?: string;
        notice?: string;
        error?: string;
      };

      if (!response.ok) {
        setError(data.error ?? "Unable to get a response right now.");
        setLoading(false);
        return;
      }

      const source = data.source ?? "grounded-fallback";
      const model = data.model ?? "deterministic-archive-v1";
      setLastRuntime({ source, model });

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: data.answer ?? "No answer returned.",
          source,
          model,
          notice: data.notice,
          mode,
        },
      ]);
    } catch {
      setError("Network error contacting /api/ask. Please retry.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="surface-card rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-400/14">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="text-base font-semibold tracking-tight text-slate-50 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-sky-400" aria-hidden="true" />
                Ask My 2026 (Gemini Live)
              </h3>
              <span
                id="ask-runtime-badge"
                className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[11px] ${
                  lastRuntime?.source === "gemini-live"
                    ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                    : "border-amber-400/30 bg-amber-400/10 text-amber-300"
                }`}
              >
                <Cpu className="h-3 w-3" aria-hidden="true" />
                {lastRuntime?.source === "gemini-live"
                  ? `Gemini Live · ${lastRuntime.model}`
                  : lastRuntime
                  ? `Grounded Fallback · ${lastRuntime.model}`
                  : "Gemini Live / Auto Fallback"}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Server-side key only · 15 req/min/IP sliding window · Strict canonical grounding
            </p>
          </div>

          <button
            id="synthesize-2027-btn"
            type="button"
            disabled={loading}
            onClick={() => submitPrompt("", "brief_2027")}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-500 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-sky-400 hover:to-indigo-400 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-sky-400 shrink-0"
          >
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            Synthesize 2027 Focus Brief
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {SUGGESTED_PROMPTS.map((prompt, index) => (
            <button
              key={prompt}
              id={`suggested-prompt-${index}`}
              type="button"
              disabled={loading}
              onClick={() => submitPrompt(prompt, "qa")}
              className="text-left rounded-lg bg-[#11182B] border border-slate-400/14 px-3.5 py-2.5 text-xs text-slate-200 transition hover:border-sky-400/45 hover:text-sky-100 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-sky-400"
            >
              {prompt}
            </button>
          ))}
        </div>

        <div
          className="space-y-4 rounded-xl bg-[#05070E]/75 border border-slate-400/12 p-4 sm:p-5 max-h-[420px] overflow-y-auto"
          aria-live="polite"
        >
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${
                message.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[92%] sm:max-w-[85%] rounded-xl px-4 py-3.5 ${
                  message.role === "user"
                    ? "bg-gradient-to-r from-sky-500/20 to-indigo-500/25 border border-sky-400/30 text-slate-100 text-sm"
                    : "bg-[#0B101D] border border-slate-400/16 text-slate-200"
                }`}
              >
                {message.role === "user" ? (
                  <p>{message.content}</p>
                ) : (
                  <div className="space-y-2.5">
                    <MarkdownLite content={message.content} />
                    {message.model && message.model !== "ready" && (
                      <div className="pt-2 border-t border-slate-400/12 flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-400">
                        <span
                          className={
                            message.source === "gemini-live"
                              ? "text-emerald-300"
                              : "text-amber-300"
                          }
                        >
                          {message.source === "gemini-live"
                            ? "● Gemini Live"
                            : "● Grounded Fallback"}
                        </span>
                        <span>· {message.model}</span>
                      </div>
                    )}
                    {message.notice && (
                      <p className="text-[11px] text-amber-300/90 leading-relaxed">
                        {message.notice}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 rounded-xl bg-[#0B101D] border border-slate-400/16 px-4 py-3 text-xs text-slate-300">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-400" />
                Querying canonical 2026 archive...
              </div>
            </div>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-amber-400/30 bg-amber-400/10 px-3.5 py-2.5 text-xs text-amber-200"
          >
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-amber-300" />
            <span>{error}</span>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitPrompt(input, "qa");
          }}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <div className="relative flex-1">
            <input
              id="ask-question-input"
              type="text"
              maxLength={500}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about benchmarks, CWE fixes, leakage audits, or 2027 pivots..."
              aria-label="Ask a question about Raja's 2026 archive"
              className="w-full rounded-lg bg-[#11182B] border border-slate-400/18 px-3.5 pr-16 py-2.5 text-sm text-slate-100 placeholder:text-slate-400 focus:border-sky-400/60 focus:outline-none focus:ring-1 focus:ring-sky-400/40"
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] text-slate-400 tabular-nums">
              {input.length}/500
            </span>
          </div>
          <button
            id="ask-submit-btn"
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-white disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-sky-400"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            Ask Archive
          </button>
        </form>
      </div>
    </div>
  );
}
