"use client";

import React, { useMemo, useState } from "react";
import { ArrowRight, Search, CheckCircle2, AlertTriangle, X } from "lucide-react";
import { ARCHIVE_DATA, ArchiveMilestone, MilestoneCategory } from "@/data/archive";
import { MilestoneModal } from "@/components/MilestoneModal";

type FilterValue = "all" | MilestoneCategory;

const FILTERS: Array<{ id: FilterValue; label: string }> = [
  { id: "all", label: "All" },
  { id: "shipped", label: "Shipped" },
  { id: "kaggle", label: "Kaggle & ML" },
  { id: "security", label: "OSS Security" },
  { id: "truths", label: "Hard Truths" },
];

const METRIC_TONE: Record<string, string> = {
  verified: "text-emerald-300",
  accent: "text-sky-300",
  truth: "text-amber-300",
  neutral: "text-slate-100",
};

export function TimelineTab() {
  const [filter, setFilter] = useState<FilterValue>("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<ArchiveMilestone | null>(null);

  const filteredMilestones = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ARCHIVE_DATA.milestones.filter((m) => {
      const matchesFilter = filter === "all" || m.categories.includes(filter);
      if (!matchesFilter) return false;
      if (!q) return true;
      const haystack = [
        m.title,
        m.subtitle,
        m.summary,
        m.statusLabel,
        ...m.highlights,
        ...m.lessons,
        ...m.metrics.map((x) => `${x.label} ${x.value} ${x.detail ?? ""}`),
        ...(m.ossFixes ?? []).map((f) => `${f.ref} ${f.cwe ?? ""} ${f.status} ${f.note}`),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [filter, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filter milestones by category"
        >
          {FILTERS.map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                id={`filter-${item.id}`}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(item.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-sky-400 ${
                  active
                    ? "bg-gradient-to-r from-sky-500/20 to-indigo-500/25 text-sky-200 border border-sky-400/40"
                    : "bg-[#0B101D] text-slate-300 border border-slate-400/15 hover:border-slate-300/30 hover:text-slate-100"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-80">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="archive-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search CWE, ONNX, IFC, Santa..."
            aria-label="Search 2026 archive milestones"
            className="w-full rounded-lg bg-[#0B101D] border border-slate-400/16 pl-9 pr-8 py-2 text-sm text-slate-100 placeholder:text-slate-400 focus:border-sky-400/60 focus:outline-none focus:ring-1 focus:ring-sky-400/40"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {filteredMilestones.length === 0 ? (
        <div className="surface-card rounded-xl p-10 text-center space-y-2">
          <p className="text-sm font-medium text-slate-200">
            No milestones match &ldquo;{query}&rdquo; in this category.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter("all");
              setQuery("");
            }}
            className="text-xs font-medium text-sky-300 hover:text-sky-200 underline underline-offset-4"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredMilestones.map((milestone, idx) => {
            const isTruthState =
              milestone.status === "paused" || milestone.status === "pivot";
            return (
              <article
                key={milestone.id}
                className={`group surface-card rounded-xl p-5 sm:p-6 flex flex-col justify-between transition hover:border-slate-300/28 ${
                  idx === 0 && filteredMilestones.length % 2 === 1
                    ? "lg:col-span-2"
                    : ""
                }`}
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider ${
                        isTruthState
                          ? "border-amber-400/25 bg-amber-400/10 text-amber-300"
                          : "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
                      }`}
                    >
                      {isTruthState ? (
                        <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      )}
                      {milestone.statusLabel}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">
                      {milestone.period}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold tracking-tight text-slate-50 group-hover:text-sky-200 transition-colors">
                      {milestone.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-400">
                      {milestone.subtitle}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-slate-300">
                      {milestone.summary}
                    </p>
                  </div>

                  <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3 pt-3 border-t border-slate-400/12">
                    {milestone.metrics.slice(0, 3).map((metric) => (
                      <div key={metric.label} className="min-w-0">
                        <dt className="text-[11px] text-slate-400 truncate">
                          {metric.label}
                        </dt>
                        <dd
                          className={`mt-0.5 font-mono text-sm font-semibold tabular-nums ${
                            METRIC_TONE[metric.tone ?? "neutral"]
                          }`}
                        >
                          {metric.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-400/12 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    {milestone.categories.map((cat) => (
                      <span
                        key={cat}
                        className="rounded bg-[#11182B] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-300 border border-slate-400/12"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>
                  <button
                    id={`open-milestone-${milestone.id}`}
                    type="button"
                    onClick={() => setSelected(milestone)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-300 hover:text-sky-200 focus:outline-none focus:ring-2 focus:ring-sky-400 rounded px-1 py-0.5"
                  >
                    Inspect metrics &amp; lessons
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <MilestoneModal milestone={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
