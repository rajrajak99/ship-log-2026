"use client";

import React, { useSyncExternalStore } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { CheckCircle2, AlertTriangle } from "lucide-react";
import { ARCHIVE_DATA } from "@/data/archive";

const emptySubscribe = () => () => {};
function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

interface CustomTooltipPayloadItem {
  payload?: Record<string, string | number>;
}

function FprTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: CustomTooltipPayloadItem[];
}) {
  if (!active || !payload?.length || !payload[0].payload) return null;
  const row = payload[0].payload;
  return (
    <div className="rounded-lg bg-[#11182B] border border-slate-400/25 px-3 py-2.5 shadow-xl text-xs space-y-1">
      <p className="font-semibold text-slate-100">{String(row.suite)}</p>
      <p className="font-mono text-emerald-300 tabular-nums">
        Flat FPR: {Number(row.fprPercent).toFixed(2)}%
      </p>
      <p className="font-mono text-sky-300 tabular-nums">
        CWE Precision: {Number(row.cwePrecision).toFixed(1)}%
      </p>
      <p className="text-slate-300 max-w-[220px]">{String(row.note)}</p>
    </div>
  );
}

function ValidationTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: CustomTooltipPayloadItem[];
}) {
  if (!active || !payload?.length || !payload[0].payload) return null;
  const row = payload[0].payload;
  return (
    <div className="rounded-lg bg-[#11182B] border border-slate-400/25 px-3 py-2.5 shadow-xl text-xs space-y-1">
      <p className="font-semibold text-slate-100">{String(row.metric)}</p>
      <p className="font-mono text-slate-100 tabular-nums">
        Score: {Number(row.score).toFixed(4)}
      </p>
      <p className="font-mono text-[11px] text-slate-400">{String(row.group)}</p>
      <p className="text-slate-300 max-w-[230px]">{String(row.note)}</p>
    </div>
  );
}

export function BenchmarksTab() {
  const isClient = useIsClient();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="surface-card rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold tracking-tight text-slate-50">
                Kavach AI Holdout False Positive Rate
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Lower is better (%) across unseen BenchProctor v2026.12.01 &amp; JS/TS suites
              </p>
            </div>
            <span className="shrink-0 rounded-md border border-emerald-400/25 bg-emerald-400/10 px-2 py-0.5 font-mono text-[11px] text-emerald-300">
              1.000 CWE
            </span>
          </div>

          <div className="h-72 w-full min-w-0">
            {isClient ? (
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <BarChart
                  data={[...ARCHIVE_DATA.charts.kavachFprComparison]}
                  margin={{ top: 12, right: 12, left: -12, bottom: 8 }}
                >
                  <CartesianGrid
                    stroke="rgba(148,163,184,0.12)"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="suite"
                    tick={{ fill: "#94A3B8", fontSize: 11 }}
                    axisLine={{ stroke: "rgba(148,163,184,0.18)" }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 2.5]}
                    ticks={[0, 0.5, 1.0, 1.5, 2.0, 2.5]}
                    tickFormatter={(v) => `${Number(v).toFixed(1)}%`}
                    tick={{ fill: "#94A3B8", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    content={<FprTooltip />}
                    cursor={{ fill: "rgba(56,189,248,0.06)" }}
                  />
                  <Bar
                    dataKey="fprPercent"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={56}
                    fill="#34D399"
                    animationDuration={400}
                  >
                    {ARCHIVE_DATA.charts.kavachFprComparison.map((entry) => (
                      <Cell
                        key={entry.suite}
                        fill={
                          entry.fprPercent === 0
                            ? "#38BDF8"
                            : entry.fprPercent < 1
                            ? "#34D399"
                            : "#6366F1"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full rounded-lg bg-[#11182B]/60 animate-pulse" />
            )}
          </div>
          <p className="text-xs text-slate-400 font-mono">
            JS/TS v1.6.0: 0/1,440 FP (100% TPR) · Python: 2,160 cases · 19-folder: 6,240 cases
          </p>
        </section>

        <section className="surface-card rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold tracking-tight text-slate-50">
                CareBounty Validation Honesty &amp; Safety Gate
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Exposing +0.0224 StratifiedKFold leakage vs shipped LightGBM &amp; Bio Gate
              </p>
            </div>
            <span className="shrink-0 rounded-md border border-amber-400/25 bg-amber-400/10 px-2 py-0.5 font-mono text-[11px] text-amber-300">
              +0.0224 Gap
            </span>
          </div>

          <div className="h-72 w-full min-w-0">
            {isClient ? (
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <BarChart
                  data={[...ARCHIVE_DATA.charts.validationHonesty]}
                  margin={{ top: 12, right: 12, left: -12, bottom: 8 }}
                >
                  <CartesianGrid
                    stroke="rgba(148,163,184,0.12)"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="metric"
                    tick={{ fill: "#94A3B8", fontSize: 10 }}
                    axisLine={{ stroke: "rgba(148,163,184,0.18)" }}
                    tickLine={false}
                    interval={0}
                    tickFormatter={(val: string) =>
                      val.length > 14 ? `${val.slice(0, 14)}…` : val
                    }
                  />
                  <YAxis
                    domain={[0.6, 1.0]}
                    ticks={[0.6, 0.7, 0.8, 0.9, 1.0]}
                    tickFormatter={(v) => Number(v).toFixed(2)}
                    tick={{ fill: "#94A3B8", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    content={<ValidationTooltip />}
                    cursor={{ fill: "rgba(99,102,241,0.06)" }}
                  />
                  <Bar
                    dataKey="score"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={56}
                    animationDuration={400}
                  >
                    {ARCHIVE_DATA.charts.validationHonesty.map((entry) => (
                      <Cell key={entry.metric} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full rounded-lg bg-[#11182B]/60 animate-pulse" />
            )}
          </div>
          <p className="text-xs text-slate-400 font-mono">
            mobilenetv3_fp16.onnx: 4.885 MB · cosine 0.99998 · 28–62ms · $0 cloud API
          </p>
        </section>
      </div>

      <section className="surface-card rounded-xl overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 sm:px-6 py-4 border-b border-slate-400/14">
          <div>
            <h3 className="text-base font-semibold tracking-tight text-slate-50">
              Source-of-Truth Verification Table
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Generated directly from <code className="font-mono text-sky-300">src/data/archive.ts</code> — zero hand-copied prose drift.
            </p>
          </div>
          <span className="font-mono text-[11px] text-slate-400">
            {ARCHIVE_DATA.verificationTable.length} canonical records
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left border-collapse">
            <thead>
              <tr className="bg-[#11182B]/80 border-b border-slate-400/14 text-[11px] font-mono uppercase tracking-wider text-slate-400">
                <th className="py-3 px-5 font-medium">System</th>
                <th className="py-3 px-4 font-medium">Dataset / Suite</th>
                <th className="py-3 px-4 font-medium">Metric</th>
                <th className="py-3 px-4 font-medium">Verified Value</th>
                <th className="py-3 px-5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-400/12 text-sm">
              {ARCHIVE_DATA.verificationTable.map((row) => (
                <tr
                  key={`${row.system}-${row.metric}`}
                  className="hover:bg-[#11182B]/45 transition-colors"
                >
                  <td className="py-3.5 px-5 font-medium text-slate-100 whitespace-nowrap">
                    {row.system}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-300">
                    <div>{row.datasetOrSuite}</div>
                    <div className="mt-0.5 text-[11px] text-slate-400">
                      {row.context}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-300">
                    {row.metric}
                  </td>
                  <td
                    className={`py-3.5 px-4 font-mono text-xs font-medium tabular-nums ${
                      row.status === "verified"
                        ? "text-emerald-300"
                        : "text-amber-300"
                    }`}
                  >
                    {row.verifiedValue}
                  </td>
                  <td className="py-3.5 px-5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                        row.status === "verified"
                          ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
                          : "border-amber-400/25 bg-amber-400/10 text-amber-300"
                      }`}
                    >
                      {row.status === "verified" ? (
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                      )}
                      {row.status === "verified" ? "Verified" : "Hard Truth"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
