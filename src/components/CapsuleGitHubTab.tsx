"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  RefreshCw,
  ShieldCheck,
  AlertTriangle,
  Star,
  Terminal,
  Loader2,
  Link2,
} from "lucide-react";
import { ARCHIVE_DATA, GitHubRepoSnapshot } from "@/data/archive";
import type { TimeCapsuleManifest } from "@/lib/capsule";
import type { SolanaVerificationResult } from "@/lib/solana";

interface CapsuleGitHubTabProps {
  manifest: TimeCapsuleManifest;
  configuredTx: string | null;
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export function CapsuleGitHubTab({
  manifest,
  configuredTx,
}: CapsuleGitHubTabProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [snippetTab, setSnippetTab] = useState<"cli" | "web3">("cli");

  const [signature, setSignature] = useState(configuredTx ?? "");
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [verification, setVerification] =
    useState<SolanaVerificationResult | null>(null);

  const [repos, setRepos] = useState<GitHubRepoSnapshot[]>([
    ...ARCHIVE_DATA.verifiedRepoSnapshot,
  ]);
  const [repoSource, setRepoSource] = useState<
    "github-live" | "verified-snapshot"
  >("verified-snapshot");
  const [repoFetchedAt, setRepoFetchedAt] = useState<string | null>(null);
  const [repoLoading, setRepoLoading] = useState(false);
  const [repoNotice, setRepoNotice] = useState<string | null>(null);

  async function copyText(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setCopiedKey(null);
    }
  }

  function downloadManifest() {
    const blob = new Blob([JSON.stringify(manifest, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "raja-2026-archive-manifest.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  async function verifySignature(txSig: string) {
    const trimmed = txSig.trim();
    if (!trimmed) {
      setVerifyError("Paste a Solana Devnet transaction signature to verify.");
      return;
    }
    setVerifyError(null);
    setVerifying(true);
    setVerification(null);

    try {
      const response = await fetch("/api/solana", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ signature: trimmed }),
      });
      const data = (await response.json()) as SolanaVerificationResult & {
        error?: string;
      };
      if (!response.ok) {
        setVerifyError(data.error ?? "Verification failed.");
      } else {
        setVerification(data);
      }
    } catch {
      setVerifyError("Network error contacting /api/solana.");
    } finally {
      setVerifying(false);
    }
  }

  const fetchRepos = useCallback(async (forceRefresh: boolean) => {
    setRepoLoading(true);
    setRepoNotice(null);
    try {
      const res = await fetch(
        forceRefresh ? "/api/github?refresh=1" : "/api/github"
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as {
        source: "github-live" | "verified-snapshot";
        fetchedAt: string;
        notice?: string;
        repos: GitHubRepoSnapshot[];
      };
      if (Array.isArray(data.repos) && data.repos.length > 0) {
        setRepos(data.repos);
        setRepoSource(data.source);
        setRepoFetchedAt(data.fetchedAt);
        setRepoNotice(data.notice ?? null);
      }
    } catch {
      setRepoSource("verified-snapshot");
      setRepoNotice(
        "Unable to contact /api/github — showing verified 2026 repository snapshot."
      );
    } finally {
      setRepoLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/github", { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return (await res.json()) as {
          source: "github-live" | "verified-snapshot";
          fetchedAt: string;
          notice?: string;
          repos: GitHubRepoSnapshot[];
        };
      })
      .then((data) => {
        if (controller.signal.aborted) return;
        if (Array.isArray(data.repos) && data.repos.length > 0) {
          setRepos(data.repos);
          setRepoSource(data.source);
          setRepoFetchedAt(data.fetchedAt);
          setRepoNotice(data.notice ?? null);
        }
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setRepoSource("verified-snapshot");
        setRepoNotice(
          "Unable to contact /api/github — showing verified 2026 repository snapshot."
        );
      });
    return () => controller.abort();
  }, []);

  return (
    <div className="space-y-6">
      <section className="surface-card rounded-xl p-5 sm:p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-5 border-b border-slate-400/14">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold tracking-tight text-slate-50 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                Cryptographic Time Capsule &amp; Solana Devnet Memo
              </h3>
              <span className="rounded-md border border-sky-400/25 bg-sky-400/10 px-2 py-0.5 font-mono text-[11px] text-sky-300">
                SHA-256 · {manifest.memoByteLength} bytes
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Computed deterministically from canonical sorted-key JSON of{" "}
              <code className="font-mono text-slate-200">src/data/archive.ts</code>{" "}
              ({manifest.canonicalJsonBytes.toLocaleString()} bytes). Any 1-bit edit changes the seal.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              id="copy-sha256-btn"
              type="button"
              onClick={() => copyText("sha256", manifest.sha256)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-400/20 bg-[#11182B] px-3 py-2 text-xs font-medium text-slate-100 transition hover:border-sky-400/50 focus:outline-none focus:ring-2 focus:ring-sky-400"
            >
              {copiedKey === "sha256" ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-sky-400" />
              )}
              {copiedKey === "sha256" ? "Copied Hash" : "Copy SHA-256 Hash"}
            </button>
            <button
              id="download-manifest-btn"
              type="button"
              onClick={downloadManifest}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-500 px-3.5 py-2 text-xs font-semibold text-white transition hover:from-sky-400 hover:to-indigo-400 focus:outline-none focus:ring-2 focus:ring-sky-400"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download Manifest JSON
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-lg bg-[#05070E] border border-slate-400/14 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                Canonical Memo Payload
              </span>
              <button
                type="button"
                onClick={() => copyText("memo", manifest.memoPayload)}
                className="inline-flex items-center gap-1 font-mono text-[11px] text-sky-300 hover:text-sky-200"
              >
                {copiedKey === "memo" ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-400" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" /> Copy
                  </>
                )}
              </button>
            </div>
            <p className="font-mono text-xs text-emerald-300 break-all leading-relaxed">
              {manifest.memoPayload}
            </p>
            <p className="font-mono text-[11px] text-slate-400 break-all">
              Program: {manifest.memoProgramId}
            </p>
          </div>

          <div className="rounded-lg bg-[#05070E] border border-slate-400/14 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Link2 className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                Verify On-Chain Memo (Live Devnet RPC)
              </span>
              {configuredTx && (
                <button
                  type="button"
                  onClick={() => {
                    setSignature(configuredTx);
                    void verifySignature(configuredTx);
                  }}
                  className="font-mono text-[11px] text-sky-300 hover:text-sky-200 underline underline-offset-2"
                >
                  Inspect Anchored Memo
                </button>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void verifySignature(signature);
              }}
              className="flex flex-col sm:flex-row gap-2"
            >
              <input
                id="solana-signature-input"
                type="text"
                value={signature}
                onChange={(e) => setSignature(e.target.value)}
                placeholder="Paste Solana Devnet TX signature..."
                aria-label="Solana Devnet transaction signature"
                className="flex-1 min-w-0 rounded-lg bg-[#11182B] border border-slate-400/18 px-3 py-2 font-mono text-xs text-slate-100 placeholder:text-slate-400 focus:border-sky-400/60 focus:outline-none focus:ring-1 focus:ring-sky-400/40"
              />
              <button
                id="solana-verify-btn"
                type="submit"
                disabled={verifying}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-white disabled:opacity-50"
              >
                {verifying ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ShieldCheck className="h-3.5 w-3.5" />
                )}
                Verify Devnet
              </button>
            </form>

            {verifyError && (
              <p className="text-xs text-amber-300">{verifyError}</p>
            )}

            {verification && (
              <div
                className={`rounded-lg border p-3 text-xs space-y-1.5 ${
                  verification.verified
                    ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-200"
                    : "border-amber-400/30 bg-amber-400/10 text-amber-200"
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-medium">
                  <span className="inline-flex items-center gap-1.5">
                    {verification.verified ? (
                      <Check className="h-3.5 w-3.5 text-emerald-300" />
                    ) : (
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-300" />
                    )}
                    {verification.matchType}
                  </span>
                  {verification.slot !== null && (
                    <span className="font-mono text-[11px] tabular-nums">
                      Slot {verification.slot.toLocaleString()}
                    </span>
                  )}
                </div>
                <p className="leading-relaxed">{verification.message}</p>
                {verification.extractedMemo && (
                  <p className="font-mono text-[11px] break-all text-slate-200">
                    On-chain memo: {verification.extractedMemo}
                  </p>
                )}
                <a
                  href={verification.explorerUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-[11px] underline underline-offset-2 hover:text-white"
                >
                  Open in Solana Devnet Explorer
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-lg bg-[#05070E] border border-slate-400/14 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#11182B]/70 border-b border-slate-400/14">
            <div className="flex items-center gap-2">
              <Terminal className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
              <span className="text-xs font-medium text-slate-200">
                Rehearsal &amp; CLI Export (Zero Wallet Required)
              </span>
              <span className="hidden sm:inline font-mono text-[11px] text-slate-400">
                Est. fee: {manifest.estimatedFeeSol}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSnippetTab("cli")}
                className={`rounded px-2.5 py-1 font-mono text-[11px] transition ${
                  snippetTab === "cli"
                    ? "bg-sky-500/20 text-sky-200 border border-sky-400/35"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Solana CLI
              </button>
              <button
                type="button"
                onClick={() => setSnippetTab("web3")}
                className={`rounded px-2.5 py-1 font-mono text-[11px] transition ${
                  snippetTab === "web3"
                    ? "bg-sky-500/20 text-sky-200 border border-sky-400/35"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                @solana/web3.js
              </button>
              <button
                type="button"
                onClick={() =>
                  copyText(
                    "snippet",
                    snippetTab === "cli"
                      ? manifest.cliSnippet
                      : manifest.web3Snippet
                  )
                }
                className="ml-1 inline-flex items-center gap-1 rounded border border-slate-400/20 bg-[#0B101D] px-2 py-1 font-mono text-[11px] text-slate-200 hover:border-sky-400/40"
              >
                {copiedKey === "snippet" ? (
                  <Check className="h-3 w-3 text-emerald-400" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                {copiedKey === "snippet" ? "Copied" : "Copy"}
              </button>
            </div>
          </div>
          <pre className="p-4 font-mono text-xs text-slate-200 overflow-x-auto leading-relaxed">
            <code>
              {snippetTab === "cli"
                ? manifest.cliSnippet
                : manifest.web3Snippet}
            </code>
          </pre>
        </div>
      </section>

      <section className="surface-card rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold tracking-tight text-slate-50">
                GitHub Sync — {ARCHIVE_DATA.builder.displayHandle}
              </h3>
              <span
                className={`rounded-md border px-2 py-0.5 font-mono text-[11px] ${
                  repoSource === "github-live"
                    ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
                    : "border-amber-400/25 bg-amber-400/10 text-amber-300"
                }`}
              >
                {repoSource === "github-live"
                  ? "GitHub Live"
                  : "Verified Snapshot"}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Latest 8 public repositories via <code className="font-mono text-slate-300">/api/github</code> (cached 1h)
              {repoFetchedAt ? ` · synced ${formatDate(repoFetchedAt)}` : ""}
            </p>
          </div>
          <button
            id="refresh-github-btn"
            type="button"
            disabled={repoLoading}
            onClick={() => void fetchRepos(true)}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-400/20 bg-[#11182B] px-3.5 py-2 text-xs font-medium text-slate-100 transition hover:border-sky-400/45 disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${repoLoading ? "animate-spin text-sky-400" : ""}`}
              aria-hidden="true"
            />
            Refresh Feed
          </button>
        </div>

        {repoNotice && (
          <p className="text-xs text-amber-300/90">{repoNotice}</p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {repos.map((repo) => (
            <a
              key={repo.html_url}
              href={repo.html_url}
              target="_blank"
              rel="noreferrer"
              className="group rounded-lg bg-[#11182B]/70 border border-slate-400/14 p-4 flex flex-col justify-between gap-3 transition hover:border-sky-400/40"
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono text-sm font-medium text-sky-300 group-hover:text-sky-200 break-all">
                    {repo.name}
                  </span>
                  <ExternalLink
                    className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-sky-300"
                    aria-hidden="true"
                  />
                </div>
                <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
                  {repo.description ?? "No description provided."}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-slate-400">
                <div className="flex items-center gap-3">
                  <span>{repo.language ?? "Multi / Config"}</span>
                  <span className="inline-flex items-center gap-1 tabular-nums text-slate-300">
                    <Star className="h-3 w-3 text-amber-300" aria-hidden="true" />
                    {repo.stargazers_count}
                  </span>
                </div>
                <span>Updated {formatDate(repo.updated_at)}</span>
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
