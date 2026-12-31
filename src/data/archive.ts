export type MilestoneCategory = "shipped" | "kaggle" | "security" | "truths";

export interface ArchiveLink {
  label: string;
  url: string;
}

export interface ArchiveMetric {
  label: string;
  value: string;
  tone?: "verified" | "accent" | "truth" | "neutral";
  detail?: string;
}

export interface OssReference {
  ref: string;
  cwe?: string;
  status: string;
  url: string;
  note: string;
}

export interface ArchiveMilestone {
  id: string;
  title: string;
  subtitle: string;
  period: string;
  categories: MilestoneCategory[];
  status: "shipped" | "verified" | "paused" | "pivot";
  statusLabel: string;
  summary: string;
  metrics: ArchiveMetric[];
  highlights: string[];
  ossFixes?: OssReference[];
  lessons: string[];
  links: ArchiveLink[];
}

export interface GitHubRepoSnapshot {
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  updated_at: string;
  html_url: string;
}

export interface VerificationTableRow {
  system: string;
  datasetOrSuite: string;
  metric: string;
  verifiedValue: string;
  context: string;
  status: "verified" | "truth";
}

export const ARCHIVE_DATA = {
  schemaVersion: "v1",
  archiveYear: 2026,
  archiveTitle: "2026: The Ship Log",
  challenge: "DEV New Year Challenge: Build Your 2026 Archive",
  sealedDate: "2026-12-31",
  builder: {
    name: "Raja Rajak",
    handle: "rajrajak99",
    displayHandle: "@rajrajak99",
    location: "India",
    role: "Self-taught Software Developer & AI Security Builder, Founder of Kavach AI",
    links: {
      github: "https://github.com/rajrajak99",
      dev: "https://dev.to/raja_rajak",
      linkedin: "https://www.linkedin.com/in/raja-rajak-54332b425/",
    },
  },
  honestLedger: {
    banner: "0 Paid Users on Dec 31, 2026 — Proof built, distribution next.",
    paidUsers2026: 0,
    targetPaidUsers2027: "50–100",
    pricingPivot: "$39/mo flat org, unlimited seats, 14-day free private-repo trial",
    targetSegment: "5–30 dev SaaS/AI startups",
  },
  heroKpis: [
    {
      label: "Python FPR",
      value: "0.83%",
      subtext: "BenchProctor v2026.12.01 · 2,160 cases",
      tone: "verified" as const,
    },
    {
      label: "ONNX AUC",
      value: "0.7686",
      subtext: "Long-stay LightGBM · 28–62ms browser",
      tone: "accent" as const,
    },
    {
      label: "PLE PASS",
      value: "21/21",
      subtext: "3D IFC data-center layout · 0 clashes",
      tone: "verified" as const,
    },
    {
      label: "OSS Fixes",
      value: "3",
      subtext: "Credited fixes · 2 open CLI hardening PRs",
      tone: "accent" as const,
    },
  ],
  milestones: [
    {
      id: "kavach-ai",
      title: "Kavach AI — Open-Source Pre-Merge Security Scanner",
      subtitle: "Sub-millisecond AST security gate + opt-in Gemini Stage 2 Triage Judge",
      period: "Shipped · PyPI v1.6.1",
      categories: ["shipped", "security"],
      status: "shipped",
      statusLabel: "Shipped · PyPI v1.6.1",
      summary:
        "Built a deterministic pre-merge AST security scanner with verified false-positive discipline across Python and JS/TS codebases, paired with an opt-in Stage 2 AI Triage Judge powered by Gemini (gemini-3.5-flash-lite).",
      metrics: [
        {
          label: "Python Holdout FPR",
          value: "0.83%",
          tone: "verified",
          detail: "BenchProctor v2026.12.01 · 2,160 unseen cases (0.6% FastAPI/Flask)",
        },
        {
          label: "Python CWE Precision",
          value: "1.000",
          tone: "verified",
          detail: "144/144 exact CWE naming precision",
        },
        {
          label: "19-Folder Holdout FPR",
          value: "1.89%",
          tone: "verified",
          detail: "6,240 unseen cases · 1.000 CWE precision (212/212)",
        },
        {
          label: "JS/TS v1.6.0",
          value: "0.00% FPR",
          tone: "verified",
          detail: "0/1,440 false positives · 100% TPR (60/60)",
        },
        {
          label: "Unit Suite",
          value: "214",
          tone: "accent",
          detail: "Passing pytest tests · PyPI v1.6.1",
        },
        {
          label: "Stage 2 Judge",
          value: "Gemini",
          tone: "accent",
          detail: "Opt-in AI Triage Judge powered by gemini-3.5-flash-lite",
        },
      ],
      highlights: [
        "BenchProctor v2026.12.01 Python holdout (2,160 unseen cases): 0.83% flat FPR (0.6% FastAPI/Flask), 1.000 CWE naming precision (144/144).",
        "Overall 19-folder holdout (6,240 unseen cases): 1.89% flat FPR, 1.000 CWE precision (212/212).",
        "JS/TS v1.6.0 achieved 0.00% FPR (0/1,440) and 100% TPR (60/60).",
        "Shipped PyPI v1.6.1 with 214 passing pytest tests and opt-in Stage 2 AI Triage Judge using gemini-3.5-flash-lite.",
      ],
      ossFixes: [
        {
          ref: "adamrefaey/asynctasq#2",
          cwe: "CWE-89",
          status: "Credited in v2.0.0",
          url: "https://github.com/adamrefaey/asynctasq/pull/2",
          note: "Real OSS SQL injection fix credited in upstream v2.0.0 release.",
        },
        {
          ref: "browser-use/browser-use#6561",
          cwe: "CWE-404 / CWE-775",
          status: "Credited Fix",
          url: "https://github.com/browser-use/browser-use/pull/6561",
          note: "Resource cleanup / shutdown handling fix.",
        },
        {
          ref: "profxadke/infosecNews#1",
          cwe: "CWE-89",
          status: "Credited Fix",
          url: "https://github.com/profxadke/infosecNews/pull/1",
          note: "SQL injection remediation in production feed code.",
        },
        {
          ref: "ChatLab/ChatLab#548",
          cwe: "CLI Hardening",
          status: "Open PR (Zero-Pitch)",
          url: "https://github.com/ChatLab/ChatLab/pull/548",
          note: "Open zero-pitch CLI hardening pull request.",
        },
        {
          ref: "OpenDCAI/DataFlow#623",
          cwe: "CLI Hardening",
          status: "Open PR (Zero-Pitch)",
          url: "https://github.com/OpenDCAI/DataFlow/pull/623",
          note: "Open zero-pitch CLI hardening pull request.",
        },
      ],
      lessons: [
        "Holdout evaluation on unseen repos keeps security claims honest—synthetic benchmark tuning alone overstates precision.",
        "Zero-pitch upstream PRs prove real-world signal faster than cold marketing messages.",
        "Technical verification alone does not generate revenue; distribution and trial onboarding are the 2027 bottleneck.",
      ],
      links: [
        { label: "GitHub", url: "https://github.com/rajrajak99/kavach-ai" },
        { label: "Web App", url: "https://kavach-security.vercel.app" },
        { label: "Streamlit Demo", url: "https://kavach-ai.streamlit.app" },
      ],
    },
    {
      id: "carebounty-ai",
      title: "CareBounty AI — Browser-Native Multimodal Pet Adoption Triage",
      subtitle: "On-device MobileNetV3 FP16 ONNX + leakage-free LightGBM",
      period: "Shipped · Edge ML",
      categories: ["shipped", "kaggle"],
      status: "shipped",
      statusLabel: "Shipped · $0 Cloud API",
      summary:
        "Built a zero-cloud-cost browser-native triage engine trained on 14,993 PetFinder listings, exposing GroupKFold leakage inflation and reverse-causality survivorship bias instead of hiding behind optimistic validation scores.",
      metrics: [
        {
          label: "Dataset Scale",
          value: "14,993",
          tone: "neutral",
          detail: "5,595 unique RescuerIDs",
        },
        {
          label: "Leakage Exposed",
          value: "+0.0224",
          tone: "truth",
          detail: "Naive StratifiedKFold 0.7746 vs GroupKFold 0.7522",
        },
        {
          label: "Long-Stay AUC",
          value: "0.7686",
          tone: "verified",
          detail: "Multimodal LightGBM · 0.4035 QWK · 0.5584 PR-AUC",
        },
        {
          label: "Calibration ECE",
          value: "0.0052",
          tone: "verified",
          detail: "Isotonic calibration ECE",
        },
        {
          label: "ONNX Runtime",
          value: "28–62ms",
          tone: "accent",
          detail: "mobilenetv3_fp16.onnx · 4.885 MB · cosine 0.99998 vs FP32 · $0 API cost",
        },
        {
          label: "Bio Quality Gate",
          value: "95.5%",
          tone: "verified",
          detail: "191/200 genuine pass · 0/6 red-team pass",
        },
      ],
      highlights: [
        "Audited n=14,993 listings (5,595 RescuerIDs) and exposed +0.0224 naive StratifiedKFold leakage inflation (0.7746 vs 0.7522 GroupKFold).",
        "Multimodal LightGBM delivered 0.7686 long-stay AUC, 0.4035 QWK, 0.5584 PR-AUC, and 0.0052 isotonic ECE.",
        "Exported mobilenetv3_fp16.onnx (4.885 MB, cosine 0.99998 vs FP32) running in-browser in 28–62ms at $0 cloud API cost.",
        "Bio Quality Gate achieved 95.5% genuine pass (191/200) and 0/6 red-team pass.",
        "Honest causal uplift analysis flagged reverse-causality survivorship bias (-5.67 pp sterilized).",
      ],
      lessons: [
        "Rescuer-grouped CV prevented a silent +0.0224 validation mirage before deployment.",
        "Causal uplift sanity checks catch inverted observational stories like -5.67 pp sterilized survivorship bias.",
        "Client-side ONNX eliminates inference bills, but shelters need zero-friction workflow integration to adopt new tools.",
      ],
      links: [
        { label: "GitHub", url: "https://github.com/rajrajak99/carebounty-ai" },
        { label: "Live App", url: "https://carebounty-ai.pages.dev" },
        { label: "Demo Video", url: "https://youtu.be/mj3zfp8aNgQ" },
        {
          label: "Kaggle Notebook",
          url: "https://www.kaggle.com/code/rajrajak99/carebounty-ai-train-export",
        },
      ],
    },
    {
      id: "kaggle-ple",
      title: "Kaggle Google PLE — Agent Verification Harness v10",
      subtitle: "kavach-ple-verifier-v1 with Stage 2 safety guards",
      period: "Verified · Dec 26, 2026",
      categories: ["kaggle", "security"],
      status: "verified",
      statusLabel: "Verified · 21/21 IFC PASS",
      summary:
        "Engineered a pure-stdlib agent verification harness with deterministic Stage 2 safety guards covering XLSX uncached formulas, step-budget soft-landing nudges, placeholder detection, and 3D IFC layout verification.",
      metrics: [
        {
          label: "XLSX Guard",
          value: "383/383",
          tone: "verified",
          detail: "Uncached formula error-tokens hard-failed",
        },
        {
          label: "Unit Tests",
          value: "44/44",
          tone: "verified",
          detail: "Passing in 0.311s",
        },
        {
          label: "29-Task Dev Sweep",
          value: "26/29",
          tone: "accent",
          detail: "PASS across multi-step verification tasks",
        },
        {
          label: "3D IFC Verification",
          value: "21/21",
          tone: "verified",
          detail: "Teammate Dec 26 data-center layout · 0 clashes",
        },
      ],
      highlights: [
        "kavach-ple-verifier-v1 with v10 Stage 2 safety guards: XLSX formula error-token hard-fail catching 383/383 uncached formulas.",
        "Added step-budget soft-landing nudge and pure-stdlib placeholder scanner to eliminate silent half-finished deliverables.",
        "44/44 unit tests passing in 0.311s; 29-task dev sweep scored 26/29 PASS.",
        "Verified teammate Dec 26 3D IFC data-center layout at 21/21 PASS with 0 clashes.",
        "Completed live cross-family pilot with gemini-3.5-flash-lite.",
      ],
      lessons: [
        "Strict deterministic artifact verifiers turn flaky agent trajectories into auditable pass/fail gates.",
        "Soft-landing step-budget nudges recover usable outputs instead of letting agents run out of steps silently.",
      ],
      links: [
        { label: "GitHub", url: "https://github.com/rajrajak99/ple-submission" },
      ],
    },
    {
      id: "kaggle-santa",
      title: "Kaggle Santa 2026 — 18 Paradigms & Knowing When to Pause",
      subtitle: "Autonomous C++/CUDA/CP-SAT research loops under strict ROI discipline",
      period: "Paused · Dec 29, 2026",
      categories: ["kaggle", "truths"],
      status: "paused",
      statusLabel: "Paused · ROI Guard",
      summary:
        "Ran 5 autonomous 6-hour research cycles exploring 18 C++, CUDA, and CP-SAT optimization paradigms. When zero strict verified private wins emerged against the public frontier, paused deliberately on Dec 29 to preserve compute quota.",
      metrics: [
        {
          label: "Live LB Score",
          value: "123,654",
          tone: "truth",
          detail: "vs 123,588 public frontier (gap: 66)",
        },
        {
          label: "Research Cycles",
          value: "5 × 6h",
          tone: "neutral",
          detail: "Autonomous optimization cycles",
        },
        {
          label: "Paradigms Tested",
          value: "18",
          tone: "accent",
          detail: "C++, CUDA, and CP-SAT approaches",
        },
        {
          label: "Verified Private Wins",
          value: "0",
          tone: "truth",
          detail: "Paused Dec 29 to protect quota & ROI",
        },
      ],
      highlights: [
        "Live leaderboard locked at 123,654 vs 123,588 public frontier.",
        "Executed 5 autonomous 6-hour research cycles testing 18 C++/CUDA/CP-SAT paradigms.",
        "Logged 0 strict verified private wins rather than over-claiming noise.",
        "Paused on Dec 29, 2026 to protect quota and reallocate focus toward shipping distribution.",
      ],
      lessons: [
        "Killing low-ROI experiments cleanly is an engineering feature, not a failure.",
        "Strict private verification gates stop sunk-cost compute drift when gains vanish.",
      ],
      links: [],
    },
    {
      id: "distribution-gtm",
      title: "Distribution & GTM Reality Checks",
      subtitle: "Trading vanity metrics for buyer feedback and sharp positioning",
      period: "Ongoing · 2027 Pivot",
      categories: ["shipped", "truths"],
      status: "pivot",
      statusLabel: "Pivot · 2027 Focus",
      summary:
        "Documented the hardest truth of 2026: great benchmarks did not produce paying customers on their own. Captured direct rejections, ruled out dead bounty channels, and sharpened Kavach AI's commercial wedge for 2027.",
      metrics: [
        {
          label: "Paid Users (Dec 31)",
          value: "0",
          tone: "truth",
          detail: "Target: 50–100 paid users in 2027",
        },
        {
          label: "Kavach AI Pricing",
          value: "$39/mo",
          tone: "accent",
          detail: "Flat org · unlimited seats · 14-day free private-repo trial",
        },
        {
          label: "Target Segment",
          value: "5–30 devs",
          tone: "neutral",
          detail: "SaaS & AI startups needing low-noise PR security",
        },
        {
          label: "Algora Channel",
          value: "Ruled Out",
          tone: "truth",
          detail: "No fresh bot issues verified since Jan 2025",
        },
      ],
      highlights: [
        "0 paid users today on Kavach AI; explicit 2027 target is 50–100 paid users.",
        "PAWS animal shelter politely declined testing CareBounty AI due to daily workload.",
        "Ruled out Algora GitHub bounties after verifying no fresh bot issues since Jan 2025.",
        "Pivoted Kavach AI toward 5–30 dev SaaS/AI startups ($39/mo flat org, unlimited seats, 14-day free private-repo trial).",
        "Launched an Upwork AI/Security/CI profile to build direct paid customer contact.",
      ],
      lessons: [
        "Time-constrained end users (like animal shelters) rarely adopt a new app unless it removes work on day one.",
        "Validate bounty or marketplace liquidity before investing weeks—Algora had no fresh bot issues since Jan 2025.",
        "Flat org pricing ($39/mo, unlimited seats) reduces procurement friction for small AI/SaaS teams.",
      ],
      links: [
        { label: "Kavach AI", url: "https://kavach-security.vercel.app" },
        { label: "DEV Profile", url: "https://dev.to/raja_rajak" },
        {
          label: "LinkedIn",
          url: "https://www.linkedin.com/in/raja-rajak-54332b425/",
        },
      ],
    },
  ] as ArchiveMilestone[],
  charts: {
    kavachFprComparison: [
      {
        suite: "JS/TS v1.6.0",
        fprPercent: 0.0,
        cases: 1440,
        cwePrecision: 100.0,
        note: "0/1,440 FP · 60/60 TPR (100%)",
      },
      {
        suite: "FastAPI / Flask",
        fprPercent: 0.6,
        cases: 2160,
        cwePrecision: 100.0,
        note: "Subset of BenchProctor Python holdout",
      },
      {
        suite: "Python Holdout",
        fprPercent: 0.83,
        cases: 2160,
        cwePrecision: 100.0,
        note: "BenchProctor v2026.12.01 · 144/144 CWE",
      },
      {
        suite: "19-Folder All",
        fprPercent: 1.89,
        cases: 6240,
        cwePrecision: 100.0,
        note: "Overall holdout · 212/212 CWE",
      },
    ],
    validationHonesty: [
      {
        metric: "Naive StratifiedKFold",
        score: 0.7746,
        group: "Leakage Audit",
        fill: "#FBBF24",
        note: "Inflated by +0.0224 due to shared RescuerIDs",
      },
      {
        metric: "GroupKFold Baseline",
        score: 0.7522,
        group: "Leakage Audit",
        fill: "#38BDF8",
        note: "Honest rescuer-grouped baseline",
      },
      {
        metric: "Multimodal LightGBM",
        score: 0.7686,
        group: "Shipped Model",
        fill: "#34D399",
        note: "Long-stay AUC (PR-AUC 0.5584 · ECE 0.0052)",
      },
      {
        metric: "Bio Gate Genuine",
        score: 0.955,
        group: "Safety Gate",
        fill: "#6366F1",
        note: "191/200 genuine pass · 0/6 red-team pass",
      },
    ],
    pleBreakdown: [
      { suite: "XLSX Error-Token", pass: 383, total: 383, pct: 100 },
      { suite: "Unit Tests", pass: 44, total: 44, pct: 100 },
      { suite: "3D IFC Layout", pass: 21, total: 21, pct: 100 },
      { suite: "29-Task Sweep", pass: 26, total: 29, pct: 89.7 },
    ],
  },
  verificationTable: [
    {
      system: "Kavach AI (Python)",
      datasetOrSuite: "BenchProctor v2026.12.01 (2,160 unseen)",
      metric: "Flat FPR / CWE Precision",
      verifiedValue: "0.83% / 1.000 (144/144)",
      context: "0.6% FPR on FastAPI/Flask subset",
      status: "verified",
    },
    {
      system: "Kavach AI (Overall)",
      datasetOrSuite: "19-folder holdout (6,240 unseen)",
      metric: "Flat FPR / CWE Precision",
      verifiedValue: "1.89% / 1.000 (212/212)",
      context: "PyPI v1.6.1 · 214 pytest passing",
      status: "verified",
    },
    {
      system: "Kavach AI (JS/TS)",
      datasetOrSuite: "v1.6.0 benchmark (1,440 clean / 60 vuln)",
      metric: "FPR / TPR",
      verifiedValue: "0.00% (0/1,440) / 100% (60/60)",
      context: "Stage 2 judge: gemini-3.5-flash-lite",
      status: "verified",
    },
    {
      system: "CareBounty AI",
      datasetOrSuite: "PetFinder.my (n=14,993 · 5,595 RescuerIDs)",
      metric: "Long-Stay AUC / QWK / PR-AUC / ECE",
      verifiedValue: "0.7686 / 0.4035 / 0.5584 / 0.0052",
      context: "+0.0224 naive StratifiedKFold leakage exposed",
      status: "verified",
    },
    {
      system: "CareBounty Edge ONNX",
      datasetOrSuite: "mobilenetv3_fp16.onnx (4.885 MB)",
      metric: "Browser Latency / FP32 Cosine",
      verifiedValue: "28–62ms / 0.99998",
      context: "$0 cloud API · Bio Gate 191/200 & 0/6 red-team",
      status: "verified",
    },
    {
      system: "CareBounty Causal Audit",
      datasetOrSuite: "Observational sterilization uplift",
      metric: "Survivorship Bias Signal",
      verifiedValue: "-5.67 pp sterilized",
      context: "Flagged reverse-causality honestly",
      status: "truth",
    },
    {
      system: "Google PLE Harness v10",
      datasetOrSuite: "kavach-ple-verifier-v1",
      metric: "XLSX / Unit / Sweep / 3D IFC",
      verifiedValue: "383/383 · 44/44 · 26/29 · 21/21",
      context: "0.311s unit tests · 0 IFC clashes (Dec 26)",
      status: "verified",
    },
    {
      system: "Kaggle Santa 2026",
      datasetOrSuite: "5 × 6h cycles · 18 paradigms",
      metric: "Live LB vs Frontier",
      verifiedValue: "123,654 vs 123,588",
      context: "0 verified private wins · paused Dec 29",
      status: "truth",
    },
    {
      system: "Commercial Ledger",
      datasetOrSuite: "Dec 31, 2026 reality check",
      metric: "Paid Users (Now → 2027 Goal)",
      verifiedValue: "0 → 50–100",
      context: "$39/mo flat org · PAWS declined · Algora inactive",
      status: "truth",
    },
  ] as VerificationTableRow[],
  verifiedRepoSnapshot: [
    {
      name: "kavach-ai",
      description:
        "Autonomous sub-16ms AST security gate with verified false-positive discipline & Stage 2 AI triage for PRs",
      language: "Python",
      stargazers_count: 7,
      updated_at: "2026-12-29T16:40:30Z",
      html_url: "https://github.com/rajrajak99/kavach-ai",
    },
    {
      name: "carebounty-ai",
      description:
        "Zero-cost client-side ML fundraising engine & embeddable widget for PetFinder.my",
      language: "Python",
      stargazers_count: 1,
      updated_at: "2026-12-29T13:35:16Z",
      html_url: "https://github.com/rajrajak99/carebounty-ai",
    },
    {
      name: "DataFlow",
      description:
        "[SIGMOD'27] Easy Data Preparation with latest LLMs-based Operators and Pipelines.",
      language: null,
      stargazers_count: 0,
      updated_at: "2026-12-23T11:08:40Z",
      html_url: "https://github.com/rajrajak99/DataFlow",
    },
    {
      name: "ChatLab",
      description: "Local-first chat history analyzer with AI.",
      language: null,
      stargazers_count: 0,
      updated_at: "2026-12-23T11:04:36Z",
      html_url: "https://github.com/rajrajak99/ChatLab",
    },
    {
      name: "agno",
      description: "The self-managing agent platform",
      language: null,
      stargazers_count: 1,
      updated_at: "2026-12-18T14:35:00Z",
      html_url: "https://github.com/rajrajak99/agno",
    },
    {
      name: "browser-use",
      description:
        "Open-source Python library for AI browser agents, plus Browser Use Cloud: stealth browsers and a hosted agent API.",
      language: null,
      stargazers_count: 1,
      updated_at: "2026-12-18T14:34:58Z",
      html_url: "https://github.com/rajrajak99/browser-use",
    },
    {
      name: "Observer",
      description:
        "The micro-agent framework that monitors anything for you. Running on local models. Open Source.",
      language: null,
      stargazers_count: 1,
      updated_at: "2026-12-18T14:34:56Z",
      html_url: "https://github.com/rajrajak99/Observer",
    },
    {
      name: "fastapi-ecommerce",
      description:
        "FastAPI e-commerce backend: Stripe payments and subscriptions, PostgreSQL, ARQ workers, outbox pattern, and OpenTelemetry/Prometheus observability.",
      language: "Python",
      stargazers_count: 1,
      updated_at: "2026-12-03T16:19:36Z",
      html_url: "https://github.com/rajrajak99/fastapi-ecommerce",
    },
  ] as GitHubRepoSnapshot[],
} as const;

export type ArchiveData = typeof ARCHIVE_DATA;
