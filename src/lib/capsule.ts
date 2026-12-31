import { createHash } from "node:crypto";
import { ARCHIVE_DATA } from "@/data/archive";

export const SOLANA_MEMO_PROGRAM_ID =
  "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr";
export const SOLANA_MEMO_V1_PROGRAM_ID =
  "Memo1UhkJRfHyvLMcVucJwxXeuD728EqVDDwQDxFMNo";
export const SOLANA_DEVNET_RPC_URL = "https://api.devnet.solana.com";

/**
 * Recursively sorts object keys so canonical JSON serialization and its
 * resulting SHA-256 digest stay byte-for-byte identical across runtimes.
 */
export function canonicalSerialize(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalSerialize(item)).join(",")}]`;
  }
  const entries = Object.entries(value as Record<string, unknown>).sort(
    ([a], [b]) => a.localeCompare(b)
  );
  return `{${entries
    .map(([key, val]) => `${JSON.stringify(key)}:${canonicalSerialize(val)}`)
    .join(",")}}`;
}

export function computeArchiveSha256(data: unknown = ARCHIVE_DATA): string {
  const canonicalJson = canonicalSerialize(data);
  return createHash("sha256").update(canonicalJson, "utf8").digest("hex");
}

export interface TimeCapsuleManifest {
  schemaVersion: string;
  handle: string;
  archiveYear: number;
  sealedDate: string;
  sha256: string;
  memoPayload: string;
  memoByteLength: number;
  memoProgramId: string;
  devnetRpc: string;
  canonicalJsonBytes: number;
  estimatedFeeSol: string;
  cliSnippet: string;
  web3Snippet: string;
  archive: typeof ARCHIVE_DATA;
}

export function buildTimeCapsuleManifest(): TimeCapsuleManifest {
  const canonicalJson = canonicalSerialize(ARCHIVE_DATA);
  const sha256 = createHash("sha256").update(canonicalJson, "utf8").digest("hex");
  const memoPayload = `${ARCHIVE_DATA.archiveYear}-ARCHIVE|${ARCHIVE_DATA.schemaVersion}|${ARCHIVE_DATA.builder.handle}|${sha256}`;
  const memoByteLength = Buffer.byteLength(memoPayload, "utf8");
  const canonicalJsonBytes = Buffer.byteLength(canonicalJson, "utf8");

  const cliSnippet = `solana transfer --url devnet --allow-unfunded-recipient $(solana address) 0 --with-memo "${memoPayload}"`;

  const web3Snippet = `import { Connection, Keypair, Transaction, TransactionInstruction, PublicKey, sendAndConfirmTransaction } from "@solana/web3.js";

const connection = new Connection("${SOLANA_DEVNET_RPC_URL}", "confirmed");
const memoProgramId = new PublicKey("${SOLANA_MEMO_PROGRAM_ID}");
const memoPayload = "${memoPayload}";

// Requires @solana/web3.js@^1.98.0 and a Devnet-funded signer keypair (request test SOL at https://faucet.solana.com)
const tx = new Transaction().add(
  new TransactionInstruction({
    keys: [],
    programId: memoProgramId,
    data: Buffer.from(memoPayload, "utf8"),
  })
);
const sig = await sendAndConfirmTransaction(connection, tx, [payer]);
console.log("Anchored Devnet Memo TX:", sig);`;

  return {
    schemaVersion: ARCHIVE_DATA.schemaVersion,
    handle: ARCHIVE_DATA.builder.handle,
    archiveYear: ARCHIVE_DATA.archiveYear,
    sealedDate: ARCHIVE_DATA.sealedDate,
    sha256,
    memoPayload,
    memoByteLength,
    memoProgramId: SOLANA_MEMO_PROGRAM_ID,
    devnetRpc: SOLANA_DEVNET_RPC_URL,
    canonicalJsonBytes,
    estimatedFeeSol: "~0.000005 SOL",
    cliSnippet,
    web3Snippet,
    archive: ARCHIVE_DATA,
  };
}
