import { describe, expect, it } from "vitest";
import { ARCHIVE_DATA } from "@/data/archive";
import {
  buildTimeCapsuleManifest,
  canonicalSerialize,
  computeArchiveSha256,
  SOLANA_MEMO_PROGRAM_ID,
} from "@/lib/capsule";
import { verifySolanaDevnetMemo } from "@/lib/solana";

describe("canonical SHA-256 time capsule", () => {
  it("produces an identical SHA-256 hash across repeated calls", () => {
    const hashA = computeArchiveSha256(ARCHIVE_DATA);
    const hashB = computeArchiveSha256(ARCHIVE_DATA);
    expect(hashA).toMatch(/^[a-f0-9]{64}$/);
    expect(hashA).toBe(hashB);
  });

  it("canonicalizes nested object keys deterministically regardless of insertion order", () => {
    const left = { z: 1, a: { d: 2, b: [3, { y: true, x: false }] } };
    const right = { a: { b: [3, { x: false, y: true }], d: 2 }, z: 1 };
    expect(canonicalSerialize(left)).toBe(canonicalSerialize(right));
    expect(computeArchiveSha256(left)).toBe(computeArchiveSha256(right));
  });

  it("formats the Solana Devnet memo payload canonically", () => {
    const manifest = buildTimeCapsuleManifest();
    expect(manifest.memoPayload).toBe(
      `2026-ARCHIVE|v1|rajrajak99|${manifest.sha256}`
    );
    expect(manifest.memoByteLength).toBe(
      Buffer.byteLength(manifest.memoPayload, "utf8")
    );
    expect(manifest.memoProgramId).toBe(SOLANA_MEMO_PROGRAM_ID);
    expect(manifest.cliSnippet).toContain(manifest.memoPayload);
  });

  it("rejects malformed Solana signatures before making RPC calls", async () => {
    const result = await verifySolanaDevnetMemo("not-a-valid-tx!");
    expect(result.verified).toBe(false);
    expect(result.matchType).toBe("invalid-signature");
  });
});
