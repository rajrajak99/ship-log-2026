import {
  buildTimeCapsuleManifest,
  SOLANA_DEVNET_RPC_URL,
  SOLANA_MEMO_PROGRAM_ID,
  SOLANA_MEMO_V1_PROGRAM_ID,
} from "@/lib/capsule";

const BASE58_SIG_REGEX = /^[1-9A-HJ-NP-Za-km-z]{64,96}$/;

export interface SolanaVerificationResult {
  verified: boolean;
  matchType: "exact-payload" | "sha256-present" | "memo-mismatch" | "no-memo" | "not-found" | "invalid-signature" | "rpc-error";
  signature: string;
  slot: number | null;
  blockTime: number | null;
  memoProgramFound: boolean;
  extractedMemo: string | null;
  expectedPayload: string;
  expectedSha256: string;
  explorerUrl: string;
  rpcStatus: "ok" | "error";
  message: string;
}

interface ParsedInstruction {
  programId?: string;
  program?: string;
  parsed?: unknown;
}

interface SolanaTxResponse {
  result?: {
    slot?: number;
    blockTime?: number | null;
    meta?: {
      err?: unknown;
      logMessages?: string[];
      innerInstructions?: Array<{
        instructions?: ParsedInstruction[];
      }>;
    };
    transaction?: {
      message?: {
        instructions?: ParsedInstruction[];
      };
    };
  } | null;
  error?: {
    code?: number;
    message?: string;
  };
}

function isMemoProgram(ix: ParsedInstruction): boolean {
  return (
    ix.program === "spl-memo" ||
    ix.programId === SOLANA_MEMO_PROGRAM_ID ||
    ix.programId === SOLANA_MEMO_V1_PROGRAM_ID
  );
}

function extractMemosFromTx(result: NonNullable<SolanaTxResponse["result"]>): {
  memoProgramFound: boolean;
  memos: string[];
} {
  const memos: string[] = [];
  let memoProgramFound = false;

  const inspectList = (instructions?: ParsedInstruction[]) => {
    if (!Array.isArray(instructions)) return;
    for (const ix of instructions) {
      if (isMemoProgram(ix)) {
        memoProgramFound = true;
        if (typeof ix.parsed === "string" && ix.parsed.trim().length > 0) {
          memos.push(ix.parsed.trim());
        }
      }
    }
  };

  inspectList(result.transaction?.message?.instructions);
  for (const inner of result.meta?.innerInstructions ?? []) {
    inspectList(inner.instructions);
  }

  // Fallback parser for standard spl-memo log lines when instruction data wasn't parsed as string.
  if (memos.length === 0 && Array.isArray(result.meta?.logMessages)) {
    for (const line of result.meta.logMessages) {
      if (
        line.includes(SOLANA_MEMO_PROGRAM_ID) ||
        line.includes(SOLANA_MEMO_V1_PROGRAM_ID)
      ) {
        memoProgramFound = true;
      }
      const match = line.match(/Program log: Memo \(len \d+\): "([\s\S]*)"$/);
      if (match?.[1]) {
        memos.push(match[1]);
      }
    }
  }

  return { memoProgramFound, memos };
}

export async function verifySolanaDevnetMemo(
  rawSignature: string
): Promise<SolanaVerificationResult> {
  const manifest = buildTimeCapsuleManifest();
  const signature = rawSignature.trim();
  const explorerUrl = `https://explorer.solana.com/tx/${encodeURIComponent(signature)}?cluster=devnet`;

  if (!BASE58_SIG_REGEX.test(signature)) {
    return {
      verified: false,
      matchType: "invalid-signature",
      signature,
      slot: null,
      blockTime: null,
      memoProgramFound: false,
      extractedMemo: null,
      expectedPayload: manifest.memoPayload,
      expectedSha256: manifest.sha256,
      explorerUrl,
      rpcStatus: "ok",
      message:
        "Please provide a valid base58 Solana transaction signature (64–96 characters).",
    };
  }

  try {
    const response = await fetch(SOLANA_DEVNET_RPC_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "getTransaction",
        params: [
          signature,
          {
            encoding: "jsonParsed",
            maxSupportedTransactionVersion: 0,
            commitment: "confirmed",
          },
        ],
      }),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });

    if (!response.ok) {
      return {
        verified: false,
        matchType: "rpc-error",
        signature,
        slot: null,
        blockTime: null,
        memoProgramFound: false,
        extractedMemo: null,
        expectedPayload: manifest.memoPayload,
        expectedSha256: manifest.sha256,
        explorerUrl,
        rpcStatus: "error",
        message: `Solana Devnet RPC returned HTTP ${response.status}. Try again shortly.`,
      };
    }

    const payload = (await response.json()) as SolanaTxResponse;
    if (payload.error) {
      return {
        verified: false,
        matchType: "rpc-error",
        signature,
        slot: null,
        blockTime: null,
        memoProgramFound: false,
        extractedMemo: null,
        expectedPayload: manifest.memoPayload,
        expectedSha256: manifest.sha256,
        explorerUrl,
        rpcStatus: "error",
        message: `Devnet RPC error: ${payload.error.message ?? "Unknown RPC error"}.`,
      };
    }

    if (!payload.result) {
      return {
        verified: false,
        matchType: "not-found",
        signature,
        slot: null,
        blockTime: null,
        memoProgramFound: false,
        extractedMemo: null,
        expectedPayload: manifest.memoPayload,
        expectedSha256: manifest.sha256,
        explorerUrl,
        rpcStatus: "ok",
        message:
          "Transaction not found on Solana Devnet (confirmed). Verify the signature and that it was submitted to Devnet.",
      };
    }

    const { memoProgramFound, memos } = extractMemosFromTx(payload.result);
    const exactMatch = memos.find((m) => m === manifest.memoPayload);
    const hashMatch = memos.find((m) => m.includes(manifest.sha256));
    const firstMemo = exactMatch ?? hashMatch ?? memos[0] ?? null;
    const slot = payload.result.slot ?? null;
    const blockTime = payload.result.blockTime ?? null;

    if (exactMatch) {
      return {
        verified: true,
        matchType: "exact-payload",
        signature,
        slot,
        blockTime,
        memoProgramFound: true,
        extractedMemo: exactMatch,
        expectedPayload: manifest.memoPayload,
        expectedSha256: manifest.sha256,
        explorerUrl,
        rpcStatus: "ok",
        message:
          "Verified on Solana Devnet! On-chain Memo payload matches the canonical 2026 archive digest byte-for-byte.",
      };
    }

    if (hashMatch) {
      return {
        verified: true,
        matchType: "sha256-present",
        signature,
        slot,
        blockTime,
        memoProgramFound: true,
        extractedMemo: hashMatch,
        expectedPayload: manifest.memoPayload,
        expectedSha256: manifest.sha256,
        explorerUrl,
        rpcStatus: "ok",
        message:
          "Archive SHA-256 digest found inside the Devnet Memo payload (prefix format differs from exact canonical memo).",
      };
    }

    if (memoProgramFound || firstMemo) {
      return {
        verified: false,
        matchType: "memo-mismatch",
        signature,
        slot,
        blockTime,
        memoProgramFound,
        extractedMemo: firstMemo,
        expectedPayload: manifest.memoPayload,
        expectedSha256: manifest.sha256,
        explorerUrl,
        rpcStatus: "ok",
        message:
          "A Devnet Memo instruction was found, but its payload does not match this archive's canonical SHA-256 digest.",
      };
    }

    return {
      verified: false,
      matchType: "no-memo",
      signature,
      slot,
      blockTime,
      memoProgramFound: false,
      extractedMemo: null,
      expectedPayload: manifest.memoPayload,
      expectedSha256: manifest.sha256,
      explorerUrl,
      rpcStatus: "ok",
      message:
        "Transaction exists on Solana Devnet, but it does not contain an SPL Memo program instruction.",
    };
  } catch (error) {
    return {
      verified: false,
      matchType: "rpc-error",
      signature,
      slot: null,
      blockTime: null,
      memoProgramFound: false,
      extractedMemo: null,
      expectedPayload: manifest.memoPayload,
      expectedSha256: manifest.sha256,
      explorerUrl,
      rpcStatus: "error",
      message: `Unable to reach Solana Devnet RPC: ${
        error instanceof Error ? error.message : "network error"
      }.`,
    };
  }
}
