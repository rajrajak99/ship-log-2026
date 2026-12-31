"use client";

import React, { useRef, useState } from "react";
import {
  ArrowUpRight,
  BarChart3,
  Clock,
  Lock,
  Sparkles,
  AlertTriangle,
  Fingerprint,
} from "lucide-react";
import { ARCHIVE_DATA } from "@/data/archive";
import type { TimeCapsuleManifest } from "@/lib/capsule";
import { TimelineTab } from "@/components/TimelineTab";
import { BenchmarksTab } from "@/components/BenchmarksTab";
import { AskTab } from "@/components/AskTab";
import { CapsuleGitHubTab } from "@/components/CapsuleGitHubTab";

type TabId = "timeline" | "benchmarks" | "ask" | "capsule";

const TABS: Array<{
  id: TabId;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: "timeline",
    label: "Archive Timeline & Hard Truths",
    shortLabel: "Timeline",
    icon: Clock,
  },
  {
    id: "benchmarks",
    label: "Benchmarks & Telemetry",
    shortLabel: "Benchmarks",
    icon: BarChart3,
  },
  {
    id: "ask",
    label: "Ask My 2026 (Gemini Live)",
    shortLabel: "Ask Gemini",
    icon: Sparkles,
  },
  {
    id: "capsule",
    label: "Time Capsule & GitHub Sync",
    shortLabel: "Time Capsule",
    icon: Lock,
  },
];

interface ShipLogAppProps {
  manifest: TimeCapsuleManifest;
  configuredTx: string | null;
}

export function ShipLogApp({ manifest, configuredTx }: ShipLogAppProps) {
  const [activeTab, setActiveTab] = useState<TabId>("timeline");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function handleTabKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) {
    let nextIndex = index;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % TABS.length;
    else if (event.key === "ArrowLeft")
      nextIndex = (index - 1 + TABS.length) % TABS.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = TABS.length - 1;
    else return;

    event.preventDefault();
    const nextTab = TABS[nextIndex];
    setActiveTab(nextTab.id);
    tabRefs.current[nextIndex]?.focus();
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-slate-400/12 bg-[#05070E]/85 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="h-6 w-6 rounded-md bg-gradient-to-br from-sky-400 to-indigo-500 flex items-center justify-center font-mono text-[11px] font-bold text-slate-950 shrink-0"
              aria-hidden="true"
            >
              26
            </span>
            <span className="font-semibold text-sm tracking-tight text-slate-100 truncate">
              {ARCHIVE_DATA.archiveTitle}
            </span>
            <span className="hidden md:inline text-slate-500">/</span>
            <span className="hidden md:inline font-mono text-xs text-slate-400 truncate">
              {ARCHIVE_DATA.builder.displayHandle} · {ARCHIVE_DATA.builder.location}
            </span>
          </div>

          <nav
            aria-label="Builder profile links"
            className="flex items-center gap-3 sm:gap-4 shrink-0"
          >
            <a
              href={ARCHIVE_DATA.builder.links.github}
              target="_blank"
              rel="noreferrer"
              className="text-xs text-slate-300 hover:text-sky-300 transition inline-flex items-center gap-1"
            >
              GitHub
              <ArrowUpRight className="h-3 w-3 hidden sm:inline" aria-hidden="true" />
            </a>
            <a
              href={ARCHIVE_DATA.builder.links.dev}
              target="_blank"
              rel="noreferrer"
              className="text-xs text-slate-300 hover:text-sky-300 transition inline-flex items-center gap-1"
            >
              DEV
              <ArrowUpRight className="h-3 w-3 hidden sm:inline" aria-hidden="true" />
            </a>
            <a
              href={ARCHIVE_DATA.builder.links.linkedin}
              target="_blank"
              rel="noreferrer"
              className="text-xs text-slate-300 hover:text-sky-300 transition inline-flex items-center gap-1"
            >
              LinkedIn
              <ArrowUpRight className="h-3 w-3 hidden sm:inline" aria-hidden="true" />
            </a>
          </nav>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 sm:space-y-10">
        {/* Hero */}
        <section className="space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-4 max-w-3xl">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-slate-400">
                <span>{ARCHIVE_DATA.challenge}</span>
                <span className="hidden sm:inline" aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => setActiveTab("capsule")}
                  className="inline-flex items-center gap-1.5 text-sky-300 hover:text-sky-200 transition"
                >
                  <Fingerprint className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>SHA-256 {manifest.sha256.slice(0, 10)}…</span>
                </button>
              </div>

              <h1 className="text-3xl sm:text-5xl font-semibold tracking-[-0.03em] text-slate-50 leading-[1.08]">
                {ARCHIVE_DATA.archiveTitle}
              </h1>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                {ARCHIVE_DATA.builder.name} ({ARCHIVE_DATA.builder.displayHandle}) —{" "}
                {ARCHIVE_DATA.builder.role}. A single-source-of-truth engineering record
                with reproducible holdout benchmarks, honest failures, live Gemini Q&amp;A,
                and Solana Devnet Memo verification.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                id="hero-ask-gemini-btn"
                type="button"
                onClick={() => setActiveTab("ask")}
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-500 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm transition hover:from-sky-400 hover:to-indigo-400 focus:outline-none focus:ring-2 focus:ring-sky-400"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Ask My 2026
              </button>
              <button
                id="hero-verify-capsule-btn"
                type="button"
                onClick={() => setActiveTab("capsule")}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-400/22 bg-[#0B101D] px-4 py-2.5 text-xs sm:text-sm font-medium text-slate-100 transition hover:border-sky-400/45 focus:outline-none focus:ring-2 focus:ring-sky-400"
              >
                <Lock className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                Verify Time Capsule
              </button>
            </div>
          </div>

          {/* Honest Ledger Banner */}
          <div
            role="status"
            className="surface-card rounded-xl border-l-2 border-l-amber-400 px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start sm:items-center gap-2.5 min-w-0">
              <AlertTriangle
                className="h-4 w-4 text-amber-400 shrink-0 mt-0.5 sm:mt-0"
                aria-hidden="true"
              />
              <p className="text-xs sm:text-sm font-medium text-amber-200 leading-snug">
                {ARCHIVE_DATA.honestLedger.banner}
              </p>
            </div>
            <span className="inline-flex self-start sm:self-auto shrink-0 items-center rounded-md border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 font-mono text-[11px] font-medium text-amber-300 tabular-nums">
              0 Paid Users → {ARCHIVE_DATA.honestLedger.targetPaidUsers2027} in 2027
            </span>
          </div>

          {/* Verified KPI Strip */}
          <div
            className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
            aria-label="Verified 2026 headline metrics"
          >
            {ARCHIVE_DATA.heroKpis.map((kpi) => (
              <div
                key={kpi.label}
                className="surface-card rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-2"
              >
                <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  {kpi.label}
                </span>
                <span
                  className={`font-mono text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums ${
                    kpi.tone === "verified"
                      ? "text-emerald-300"
                      : "text-sky-300"
                  }`}
                >
                  {kpi.value}
                </span>
                <span className="text-xs text-slate-400 leading-snug">
                  {kpi.subtext}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Interactive Tab Rail */}
        <section className="space-y-6">
          <div className="border-b border-slate-400/14 overflow-x-auto no-scrollbar">
            <div
              role="tablist"
              aria-label="Archive sections"
              className="flex items-center gap-1 min-w-max"
            >
              {TABS.map((tab, index) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[index] = el;
                    }}
                    id={`tab-${tab.id}`}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    aria-controls={`panel-${tab.id}`}
                    tabIndex={active ? 0 : -1}
                    onClick={() => setActiveTab(tab.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, index)}
                    className={`relative inline-flex items-center gap-2 px-3.5 sm:px-4 py-3 text-xs sm:text-sm font-medium whitespace-nowrap transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-t-lg ${
                      active
                        ? "text-slate-50"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 ${
                        active ? "text-sky-400" : "text-slate-400"
                      }`}
                      aria-hidden="true"
                    />
                    <span className="hidden sm:inline">{tab.label}</span>
                    <span className="sm:hidden">{tab.shortLabel}</span>
                    {active && (
                      <span
                        className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-sky-400 to-indigo-500 rounded-full"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            id={`panel-${activeTab}`}
            role="tabpanel"
            aria-labelledby={`tab-${activeTab}`}
          >
            {activeTab === "timeline" && <TimelineTab />}
            {activeTab === "benchmarks" && <BenchmarksTab />}
            {activeTab === "ask" && <AskTab />}
            {activeTab === "capsule" && (
              <CapsuleGitHubTab
                manifest={manifest}
                configuredTx={configuredTx}
              />
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-400/12 mt-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-400">
          <p className="leading-relaxed">
            Canonical dataset: <code className="font-mono text-slate-300">src/data/archive.ts</code>{" "}
            · Sealed {ARCHIVE_DATA.sealedDate} · Zero hand-copied drift.
          </p>
          <p className="font-mono text-[11px] text-slate-400 tabular-nums">
            Target 2027: {ARCHIVE_DATA.honestLedger.targetPaidUsers2027} paid users ·{" "}
            {ARCHIVE_DATA.honestLedger.pricingPivot}
          </p>
        </div>
      </footer>
    </div>
  );
}
