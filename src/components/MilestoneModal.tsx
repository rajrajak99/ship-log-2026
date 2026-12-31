"use client";

import React, { useEffect, useRef } from "react";
import { ArrowUpRight, CheckCircle2, AlertTriangle, X, ShieldCheck } from "lucide-react";
import type { ArchiveMilestone } from "@/data/archive";

interface MilestoneModalProps {
  milestone: ArchiveMilestone | null;
  onClose: () => void;
}

const TONE_CLASS: Record<string, string> = {
  verified: "text-emerald-300 border-emerald-400/20 bg-emerald-400/10",
  accent: "text-sky-300 border-sky-400/20 bg-sky-400/10",
  truth: "text-amber-300 border-amber-400/20 bg-amber-400/10",
  neutral: "text-slate-200 border-slate-400/20 bg-slate-400/10",
};

export function MilestoneModal({ milestone, onClose }: MilestoneModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!milestone) return;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [milestone, onClose]);

  if (!milestone) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-end bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="milestone-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="relative h-full w-full max-w-2xl overflow-y-auto bg-[#0B101D] border-l border-slate-400/15 p-6 sm:p-8 shadow-2xl">
        <div className="flex items-start justify-between gap-4 pb-6 border-b border-slate-400/15">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-wider ${
                  milestone.status === "paused" || milestone.status === "pivot"
                    ? "border-amber-400/25 bg-amber-400/10 text-amber-300"
                    : "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
                }`}
              >
                {milestone.status === "paused" || milestone.status === "pivot" ? (
                  <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                )}
                {milestone.statusLabel}
              </span>
              <span className="font-mono text-xs text-slate-400">
                {milestone.period}
              </span>
            </div>
            <h2
              id="milestone-modal-title"
              className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-50"
            >
              {milestone.title}
            </h2>
            <p className="text-sm text-slate-300">{milestone.subtitle}</p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close milestone details"
            className="shrink-0 rounded-lg border border-slate-400/20 bg-[#11182B] p-2 text-slate-300 transition hover:border-slate-300/40 hover:text-white focus:outline-none focus:ring-2 focus:ring-sky-400"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="py-6 space-y-7">
          <p className="text-sm sm:text-[15px] leading-relaxed text-slate-200">
            {milestone.summary}
          </p>

          <section aria-labelledby="modal-metrics-heading">
            <h3
              id="modal-metrics-heading"
              className="mb-3 font-mono text-xs uppercase tracking-wider text-slate-400"
            >
              Verified Metrics
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {milestone.metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-lg bg-[#11182B] border border-slate-400/14 p-3.5"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs text-slate-400">{metric.label}</span>
                    <span
                      className={`rounded border px-1.5 py-0.5 font-mono text-xs font-medium tabular-nums ${
                        TONE_CLASS[metric.tone ?? "neutral"]
                      }`}
                    >
                      {metric.value}
                    </span>
                  </div>
                  {metric.detail && (
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                      {metric.detail}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="modal-evidence-heading">
            <h3
              id="modal-evidence-heading"
              className="mb-3 font-mono text-xs uppercase tracking-wider text-slate-400"
            >
              Evidence & Execution Log
            </h3>
            <ul className="space-y-2.5">
              {milestone.highlights.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-200"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {milestone.ossFixes && milestone.ossFixes.length > 0 && (
            <section aria-labelledby="modal-oss-heading">
              <h3
                id="modal-oss-heading"
                className="mb-3 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-slate-400"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                Real OSS Security Fixes & Open PRs
              </h3>
              <div className="divide-y divide-slate-400/12 rounded-lg border border-slate-400/14 bg-[#11182B]">
                {milestone.ossFixes.map((fix) => (
                  <a
                    key={fix.ref}
                    href={fix.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 transition hover:bg-slate-800/40"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs sm:text-sm font-medium text-sky-300">
                          {fix.ref}
                        </span>
                        {fix.cwe && (
                          <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300 border border-slate-400/15">
                            {fix.cwe}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-300">{fix.note}</p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] text-emerald-300">
                      {fix.status}
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </a>
                ))}
              </div>
            </section>
          )}

          <section aria-labelledby="modal-lessons-heading">
            <h3
              id="modal-lessons-heading"
              className="mb-3 font-mono text-xs uppercase tracking-wider text-amber-300/90"
            >
              Engineering Lessons & Hard Truths
            </h3>
            <div className="space-y-2.5 border-l-2 border-amber-400/60 pl-4">
              {milestone.lessons.map((lesson, idx) => (
                <p key={idx} className="text-sm leading-relaxed text-slate-200">
                  {lesson}
                </p>
              ))}
            </div>
          </section>

          {milestone.links.length > 0 && (
            <section aria-labelledby="modal-links-heading">
              <h3
                id="modal-links-heading"
                className="mb-3 font-mono text-xs uppercase tracking-wider text-slate-400"
              >
                Verified Links
              </h3>
              <div className="flex flex-wrap gap-2.5">
                {milestone.links.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-400/20 bg-[#11182B] px-3.5 py-2 text-xs font-medium text-slate-100 transition hover:border-sky-400/50 hover:text-sky-200"
                  >
                    {link.label}
                    <ArrowUpRight className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
