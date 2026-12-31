# 2026: The Ship Log

Flagship submission for the **DEV New Year Challenge: Build Your 2026 Archive** by **Raja Rajak (`@rajrajak99`)**, targeting **Best use of Google AI** and **Best use of Solana**.

> **Honest Ledger (Dec 31, 2026):** `0 Paid Users on Dec 31, 2026 — Proof built, distribution next.`

![Desktop Hero](./docs/screenshots/desktop-hero.png)

## Architecture & Single Source of Truth

Every UI view, benchmark chart, verification table, SHA-256 time-capsule seal, and Gemini system prompt reads from a single canonical TypeScript module: [`src/data/archive.ts`](./src/data/archive.ts). Prose cannot drift from verified metrics.

```text
src/data/archive.ts   (Single Source of Truth)
  ├── UI Views        Hero KPI Strip · Honest Ledger · Timeline & Modal · Benchmarks & Table
  ├── /api/ask        Server-side rate-limited Gemini REST API + deterministic fallback
  ├── /api/github     Cached live @rajrajak99 repos (revalidate: 3600s) + verified snapshot
  └── /api/solana     Canonical SHA-256 manifest + live Solana Devnet Memo RPC verifier
```

### Target Prize Integrations

- **Best use of Google AI (`POST /api/ask`):**
  - Accepts `{ question, mode?: "qa" | "brief_2027" }`, validates length (`<= 500` chars), and enforces a per-IP sliding-window rate limiter (`15` req/min/IP, returning HTTP `429` with `Retry-After`).
  - Reads `GEMINI_API_KEY` server-side only (never exposed to the browser) via the `x-goog-api-key` header.
  - Calls Google Gemini REST API (`gemini-2.5-flash` with fallback to `gemini-3.5-flash-lite`) with the canonically serialized `ARCHIVE_DATA` injected as `system_instruction`.
  - **Zero-failure fallback:** If `GEMINI_API_KEY` is unset or upstream fails/rate-limits, returns a deterministic grounded answer sourced directly from `src/data/archive.ts` with `{ source: "grounded-fallback" }` so judges always get a working experience without supplying their own key.

- **Best use of Solana (`GET` / `POST /api/solana`):**
  - Computes the deterministic **SHA-256** digest of sorted-key canonical JSON for `ARCHIVE_DATA`:
    - Digest: `abb40c13dc7ff97625a844ca31dce98d030c6e20e848ad705491d91ac567cddc`
    - Memo payload (`91` UTF-8 bytes): `2026-ARCHIVE|v1|rajrajak99|abb40c13dc7ff97625a844ca31dce98d030c6e20e848ad705491d91ac567cddc`
    - Program ID: `MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr`
  - **Verify On-Chain Memo (Live Devnet RPC):** Paste any Solana Devnet transaction signature to call `getTransaction` (`jsonParsed`) against `https://api.devnet.solana.com` and verify whether the on-chain SPL Memo matches the canonical digest.
  - **Rehearsal & CLI Export (Zero Wallet Required):** Includes copyable 1-line `solana` CLI and `@solana/web3.js` snippets (`~0.000005 SOL` on Devnet), copy hash button, and `raja-2026-archive-manifest.json` download.

### Live GitHub Sync (`GET /api/github`)

- Fetches `https://api.github.com/users/rajrajak99/repos?sort=updated&per_page=8` with `next: { revalidate: 3600 }` (uses optional `GITHUB_TOKEN` when configured).
- Gracefully serves the verified 2026 repository snapshot with `source: "verified-snapshot"` on network or rate-limit errors.

## Screenshots

| Desktop Benchmarks & Telemetry (`1440×900`) | Mobile (`390×844`) |
| --- | --- |
| ![Desktop Benchmarks](./docs/screenshots/desktop-ai-benchmarks.png) | ![Mobile Top](./docs/screenshots/mobile-top.png) |

## Local Development

```bash
npm install
cp .env.example .env.local
# Optional: add GEMINI_API_KEY, GITHUB_TOKEN, NEXT_PUBLIC_SOLANA_MEMO_TX
npm run dev
```

Open `http://localhost:3000`.

### Environment Variables

See [`.env.example`](./.env.example):

| Variable | Required | Description |
| --- | --- | --- |
| `GEMINI_API_KEY` | Optional (Recommended) | Server-side key for live Gemini `gemini-2.5-flash` / `gemini-3.5-flash-lite` answers. Falls back deterministically if omitted. |
| `GITHUB_TOKEN` | Optional | Increases GitHub API rate limit for `GET /api/github`. |
| `NEXT_PUBLIC_SOLANA_MEMO_TX` | Optional | Anchored Solana Devnet transaction signature shown as a one-click **Inspect Anchored Memo** preset in the Time Capsule tab. |

## Verification

```bash
npx tsc --noEmit
npm run lint
npm test
npm run build
```

Vitest unit tests cover:
- [`tests/capsule.test.ts`](./tests/capsule.test.ts) — canonical key-order serialization, SHA-256 determinism, 91-byte memo format, and malformed signature rejection.
- [`tests/ask.test.ts`](./tests/ask.test.ts) — input validation (`<= 500` chars), per-IP sliding-window rate limiting (`429`), `brief_2027` synthesis, missing-key fallback, and upstream error fallback.

## Deploying to Vercel

1. Push this directory to a public GitHub repository (e.g., `https://github.com/rajrajak99/ship-log-2026`).
2. Import the repository in **Vercel** (framework preset: **Next.js** — zero custom build flags required).
3. Add `GEMINI_API_KEY` in **Project Settings → Environment Variables** (free-tier key from Google AI Studio).
4. *(Optional — Solana anchor)* Fund a Devnet wallet at `https://faucet.solana.com` (the public RPC `requestAirdrop` endpoint returns `410 Gone`), run the 1-line CLI snippet from the **Time Capsule** tab, copy the transaction signature, and save it as `NEXT_PUBLIC_SOLANA_MEMO_TX` in Vercel.
5. Redeploy.
