import { NextRequest, NextResponse } from "next/server";
import { buildTimeCapsuleManifest } from "@/lib/capsule";
import { verifySolanaDevnetMemo } from "@/lib/solana";

export async function GET() {
  const manifest = buildTimeCapsuleManifest();
  const configuredTx = process.env.NEXT_PUBLIC_SOLANA_MEMO_TX?.trim() || null;

  return NextResponse.json(
    {
      ...manifest,
      configuredTx,
    },
    { status: 200 }
  );
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const signature =
    body && typeof body === "object" && "signature" in body
      ? String((body as { signature?: unknown }).signature ?? "").trim()
      : "";

  if (!signature) {
    return NextResponse.json(
      { error: "Please enter a Solana Devnet transaction signature to verify." },
      { status: 400 }
    );
  }

  const verification = await verifySolanaDevnetMemo(signature);
  return NextResponse.json(verification, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}
