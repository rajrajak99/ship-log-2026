import { ARCHIVE_DATA } from "@/data/archive";
import { canonicalSerialize } from "@/lib/capsule";

export type AskMode = "qa" | "brief_2027";
export type AskSource = "gemini-live" | "grounded-fallback";

export interface AskResponsePayload {
  answer: string;
  source: AskSource;
  model: string;
  mode: AskMode;
  notice?: string;
}

export const MAX_QUESTION_LENGTH = 500;
export const RATE_LIMIT_WINDOW_MS = 60_000;
export const RATE_LIMIT_MAX_REQUESTS = 15;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAtMs: number;
}

const requestWindows = new Map<string, number[]>();

export function checkSlidingWindowRateLimit(
  ip: string,
  nowMs: number = Date.now(),
  maxRequests: number = RATE_LIMIT_MAX_REQUESTS,
  windowMs: number = RATE_LIMIT_WINDOW_MS
): RateLimitResult {
  const cutoff = nowMs - windowMs;
  const existing = requestWindows.get(ip) ?? [];
  const active = existing.filter((ts) => ts > cutoff);

  if (active.length >= maxRequests) {
    requestWindows.set(ip, active);
    const oldest = active[0] ?? nowMs;
    return {
      allowed: false,
      remaining: 0,
      resetAtMs: oldest + windowMs,
    };
  }

  active.push(nowMs);
  requestWindows.set(ip, active);

  // Opportunistic cleanup so long-lived runtimes do not leak map entries.
  if (requestWindows.size > 512) {
    for (const [key, timestamps] of requestWindows.entries()) {
      const fresh = timestamps.filter((ts) => ts > cutoff);
      if (fresh.length === 0) {
        requestWindows.delete(key);
      } else {
        requestWindows.set(key, fresh);
      }
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - active.length),
    resetAtMs: (active[0] ?? nowMs) + windowMs,
  };
}

export function resetRateLimiterForTests(): void {
  requestWindows.clear();
}

export function validateAskInput(body: unknown): {
  ok: true;
  question: string;
  mode: AskMode;
} | {
  ok: false;
  error: string;
  status: number;
} {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Request body must be a JSON object.", status: 400 };
  }

  const raw = body as { question?: unknown; mode?: unknown };
  const mode: AskMode = raw.mode === "brief_2027" ? "brief_2027" : "qa";
  const rawQuestion = typeof raw.question === "string" ? raw.question.trim() : "";

  if (rawQuestion.length > MAX_QUESTION_LENGTH) {
    return {
      ok: false,
      error: `Question exceeds ${MAX_QUESTION_LENGTH} characters (${rawQuestion.length} provided).`,
      status: 400,
    };
  }

  if (mode === "qa" && rawQuestion.length === 0) {
    return {
      ok: false,
      error: "Please enter a question about Raja's 2026 archive.",
      status: 400,
    };
  }

  const question =
    rawQuestion.length > 0
      ? rawQuestion
      : "Synthesize a crisp, evidence-backed 2027 Focus Brief from this 2026 archive.";

  return { ok: true, question, mode };
}

export function buildGeminiSystemInstruction(): string {
  const serializedArchive = canonicalSerialize(ARCHIVE_DATA);
  return [
    "You are the grounded archive analyst for '2026: The Ship Log' by Raja Rajak (@rajrajak99, India).",
    "Answer strictly from the canonical ARCHIVE_DATA JSON below. Cite exact numbers, repo references, versions, and dates.",
    "Never invent metrics, users, revenue, PR links, or benchmark results not present in ARCHIVE_DATA.",
    "Keep the honest tone of the archive: celebrate verified engineering proof, and state hard truths directly (including 0 paid users on Dec 31, 2026, PAWS declining testing, Algora having no fresh bot issues since Jan 2025, Santa 2026 pausing with 0 verified private wins, and CareBounty's -5.67 pp sterilized survivorship bias).",
    "Format responses cleanly in concise Markdown bullet points or short paragraphs under 220 words unless asked for more detail.",
    "CANONICAL_ARCHIVE_DATA:",
    serializedArchive,
  ].join("\n\n");
}

function findMilestone(id: string) {
  return ARCHIVE_DATA.milestones.find((m) => m.id === id)!;
}

/**
 * Deterministic grounded synthesizer used whenever GEMINI_API_KEY is absent
 * or an upstream Gemini call fails/rate-limits. Reads strictly from ARCHIVE_DATA.
 */
export function buildGroundedFallbackAnswer(
  question: string,
  mode: AskMode
): string {
  const kavach = findMilestone("kavach-ai");
  const carebounty = findMilestone("carebounty-ai");
  const ple = findMilestone("kaggle-ple");
  const santa = findMilestone("kaggle-santa");
  const gtm = findMilestone("distribution-gtm");
  const q = question.toLowerCase();

  if (mode === "brief_2027" || (q.includes("2027") && (q.includes("brief") || q.includes("focus") || q.includes("plan")))) {
    return [
      `### 2027 Focus Brief — Grounded in 2026 Archive`,
      ``,
      `**Starting Ledger:** ${ARCHIVE_DATA.honestLedger.banner}`,
      ``,
      `- **1. Convert technical proof into revenue (${ARCHIVE_DATA.honestLedger.targetPaidUsers2027} paid users):** Kavach AI already has BenchProctor \`v2026.12.01\` Python holdout FPR \`0.83%\` (\`144/144\` CWE precision), JS/TS \`v1.6.0\` \`0.00%\` FPR (\`0/1,440\`) / \`100%\` TPR (\`60/60\`), PyPI \`v1.6.1\`, and \`214\` passing tests. Focus outreach on **${ARCHIVE_DATA.honestLedger.targetSegment}** with **${ARCHIVE_DATA.honestLedger.pricingPivot}**.`,
      `- **2. Compound zero-pitch OSS trust:** Build on credited fixes (\`adamrefaey/asynctasq#2\`, \`browser-use/browser-use#6561\`, \`profxadke/infosecNews#1\`) and follow through on open CLI hardening PRs (\`ChatLab/ChatLab#548\`, \`OpenDCAI/DataFlow#623\`).`,
      `- **3. Monetize verification discipline:** Package \`kavach-ple-verifier-v1\` patterns (\`383/383\` XLSX formula guard, \`21/21\` 3D IFC layout PASS, \`44/44\` tests in \`0.311s\`) and run direct paid engagements via the launched Upwork AI/Security/CI profile.`,
      `- **4. Enforce hard ROI stops:** Repeat Santa 2026's Dec 29 pause rule (\`18\` paradigms, \`0\` strict verified private wins) and skip low-signal channels (Algora: no fresh bot issues since Jan 2025; shelter cold outreach unless workload is removed on day one).`,
    ].join("\n");
  }

  if (q.includes("kavach") || q.includes("fpr") || q.includes("security") || q.includes("oss") || q.includes("cwe") || q.includes("pr")) {
    return [
      `### ${kavach.title}`,
      ``,
      `- **Python Holdout (BenchProctor \`v2026.12.01\`, 2,160 unseen cases):** \`0.83%\` flat FPR (\`0.6%\` FastAPI/Flask), \`1.000\` CWE naming precision (\`144/144\`).`,
      `- **Overall 19-Folder Holdout (6,240 unseen cases):** \`1.89%\` flat FPR, \`1.000\` CWE precision (\`212/212\`).`,
      `- **JS/TS \`v1.6.0\`:** \`0.00%\` FPR (\`0/1,440\`) and \`100%\` TPR (\`60/60\`).`,
      `- **Release & AI Judge:** PyPI \`v1.6.1\`, \`214\` passing \`pytest\` tests, opt-in Stage 2 AI Triage Judge powered by Gemini (\`gemini-3.5-flash-lite\`).`,
      `- **Real OSS Fixes:** \`adamrefaey/asynctasq#2\` (\`CWE-89\`, credited in v2.0.0), \`browser-use/browser-use#6561\` (\`CWE-404\`/\`CWE-775\`), \`profxadke/infosecNews#1\` (\`CWE-89\`). Open zero-pitch CLI hardening PRs: \`ChatLab/ChatLab#548\` and \`OpenDCAI/DataFlow#623\`.`,
      `- **Commercial truth:** \`${ARCHIVE_DATA.honestLedger.paidUsers2026}\` paid users on Dec 31, 2026; pivoted to ${ARCHIVE_DATA.honestLedger.targetSegment} at ${ARCHIVE_DATA.honestLedger.pricingPivot}.`,
    ].join("\n");
  }

  if (q.includes("carebounty") || q.includes("onnx") || q.includes("pet") || q.includes("leakage") || q.includes("auc") || q.includes("paws") || q.includes("steril")) {
    return [
      `### ${carebounty.title}`,
      ``,
      `- **Leakage Audit:** On \`n=14,993\` listings (\`5,595\` RescuerIDs), exposed \`+0.0224\` naive StratifiedKFold leakage inflation (\`0.7746\` naive vs \`0.7522\` GroupKFold).`,
      `- **Multimodal LightGBM:** \`0.7686\` long-stay AUC, \`0.4035\` QWK, \`0.5584\` PR-AUC, \`0.0052\` isotonic ECE.`,
      `- **Edge Runtime:** \`mobilenetv3_fp16.onnx\` (\`4.885 MB\`, cosine \`0.99998\` vs FP32) running in-browser in \`28–62ms\` at \`$0\` cloud API cost.`,
      `- **Safety & Honesty:** Bio Quality Gate hit \`95.5%\` genuine pass (\`191/200\`) and \`0/6\` red-team pass. Causal uplift flagged reverse-causality survivorship bias (\`-5.67 pp\` sterilized).`,
      `- **Field Check:** PAWS animal shelter politely declined testing due to daily workload.`,
    ].join("\n");
  }

  if (q.includes("ple") || q.includes("ifc") || q.includes("xlsx") || q.includes("harness") || q.includes("verifier")) {
    return [
      `### ${ple.title}`,
      ``,
      `- **Harness:** \`kavach-ple-verifier-v1\` with v10 Stage 2 safety guards.`,
      `- **XLSX Formula Guard:** Error-token hard-fail caught \`383/383\` uncached formulas, paired with a step-budget soft-landing nudge and pure-stdlib placeholder scanner.`,
      `- **Verification Numbers:** \`44/44\` unit tests passing (\`0.311s\`), 29-task dev sweep \`26/29 PASS\`, teammate Dec 26 3D IFC data-center layout verified at \`21/21 PASS\` with \`0\` clashes.`,
      `- **Cross-Family Pilot:** Live pilot executed with \`gemini-3.5-flash-lite\`.`,
    ].join("\n");
  }

  if (q.includes("santa") || q.includes("pause") || q.includes("truth") || q.includes("fail") || q.includes("paid") || q.includes("revenue") || q.includes("algora") || q.includes("gtm")) {
    return [
      `### Hard Truths & Reality Checks from 2026`,
      ``,
      `- **Revenue Ledger:** \`${ARCHIVE_DATA.honestLedger.banner}\` Target for 2027: \`${ARCHIVE_DATA.honestLedger.targetPaidUsers2027}\` paid users via ${ARCHIVE_DATA.honestLedger.pricingPivot}.`,
      `- **Santa 2026 Pause:** Live LB locked at \`${santa.metrics[0].value}\` (${santa.metrics[0].detail}) after \`5\` autonomous 6-hour research cycles testing \`18\` C++/CUDA/CP-SAT paradigms with \`0\` strict verified private wins. Paused Dec 29 to protect quota and ROI.`,
      `- **CareBounty Field Truth:** PAWS animal shelter politely declined testing due to daily workload; causal audit flagged \`-5.67 pp\` sterilized reverse-causality survivorship bias.`,
      `- **Channel Audit:** Ruled out Algora GitHub bounties after verifying no fresh bot issues since Jan 2025; launched an Upwork AI/Security/CI profile instead.`,
    ].join("\n");
  }

  return [
    `### 2026 Ship Log Snapshot (${ARCHIVE_DATA.builder.displayHandle})`,
    ``,
    `- **Honest Ledger:** ${ARCHIVE_DATA.honestLedger.banner}`,
    `- **Kavach AI:** BenchProctor \`v2026.12.01\` Python holdout \`0.83%\` FPR (\`144/144\` CWE), 19-folder \`1.89%\` FPR (\`212/212\` CWE), JS/TS \`v1.6.0\` \`0.00%\` FPR / \`100%\` TPR, \`214\` tests, PyPI \`v1.6.1\`, \`3\` credited OSS fixes.`,
    `- **CareBounty AI:** \`0.7686\` long-stay AUC, \`+0.0224\` leakage inflation exposed, \`mobilenetv3_fp16.onnx\` (\`4.885 MB\`) running in \`28–62ms\` at \`$0\` API cost, \`95.5%\` Bio Quality Gate genuine pass.`,
    `- **Google PLE v10:** \`383/383\` XLSX formula guard, \`44/44\` tests (\`0.311s\`), \`26/29\` dev sweep PASS, \`21/21\` 3D IFC layout PASS (\`0\` clashes).`,
    `- **Santa 2026 & GTM:** Locked \`123,654\` vs \`123,588\` frontier (\`18\` paradigms, \`0\` verified private wins, paused Dec 29). ${gtm.metrics[1].value} flat org pivot ready for ${ARCHIVE_DATA.honestLedger.targetPaidUsers2027} paid users in 2027.`,
    `- *Tip:* Ask specifically about **Kavach benchmarks**, **CareBounty leakage**, **Google PLE v10**, **Santa 2026**, or click **Synthesize 2027 Focus Brief**.`,
  ].join("\n");
}

interface GeminiCandidateResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
}

const GEMINI_MODELS = ["gemini-2.5-flash", "gemini-3.5-flash-lite"] as const;

export async function generateArchiveAnswer(
  question: string,
  mode: AskMode
): Promise<AskResponsePayload> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    return {
      answer: buildGroundedFallbackAnswer(question, mode),
      source: "grounded-fallback",
      model: "deterministic-archive-v1",
      mode,
      notice:
        "GEMINI_API_KEY is not configured in this environment — serving deterministic answer grounded directly in src/data/archive.ts.",
    };
  }

  const systemInstruction = buildGeminiSystemInstruction();
  let lastError = "Unknown upstream error";

  for (const model of GEMINI_MODELS) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify({
            system_instruction: {
              parts: [{ text: systemInstruction }],
            },
            contents: [
              {
                role: "user",
                parts: [{ text: question }],
              },
            ],
            generationConfig: {
              temperature: mode === "brief_2027" ? 0.3 : 0.2,
              maxOutputTokens: 600,
            },
          }),
          signal: AbortSignal.timeout(12_000),
        }
      );

      if (!response.ok) {
        lastError = `HTTP ${response.status} from ${model}`;
        continue;
      }

      const data = (await response.json()) as GeminiCandidateResponse;
      const text = data.candidates?.[0]?.content?.parts
        ?.map((part) => part.text ?? "")
        .join("")
        .trim();

      if (text) {
        return {
          answer: text,
          source: "gemini-live",
          model,
          mode,
        };
      }

      lastError = `Empty response body from ${model}`;
    } catch (error) {
      lastError =
        error instanceof Error ? error.message : `Request failed for ${model}`;
    }
  }

  return {
    answer: buildGroundedFallbackAnswer(question, mode),
    source: "grounded-fallback",
    model: "deterministic-archive-v1",
    mode,
    notice: `Gemini live fallback triggered (${lastError}) — serving verified local synthesis from src/data/archive.ts.`,
  };
}
