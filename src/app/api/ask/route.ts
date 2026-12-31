import { NextRequest, NextResponse } from "next/server";
import {
  checkSlidingWindowRateLimit,
  generateArchiveAnswer,
  RATE_LIMIT_MAX_REQUESTS,
  validateAskInput,
} from "@/lib/ask-engine";

function extractClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const firstHop = forwarded.split(",")[0]?.trim();
    if (firstHop) return firstHop;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "local-client";
}

export async function POST(request: NextRequest) {
  const clientIp = extractClientIp(request);
  const rate = checkSlidingWindowRateLimit(clientIp);

  if (!rate.allowed) {
    const retryAfterSec = Math.max(
      1,
      Math.ceil((rate.resetAtMs - Date.now()) / 1000)
    );
    return NextResponse.json(
      {
        error: `Rate limit reached (${RATE_LIMIT_MAX_REQUESTS} requests per minute). Please wait ${retryAfterSec}s before asking again.`,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(retryAfterSec),
          "X-RateLimit-Limit": String(RATE_LIMIT_MAX_REQUESTS),
          "X-RateLimit-Remaining": "0",
        },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const validation = validateAskInput(body);
  if (!validation.ok) {
    return NextResponse.json(
      { error: validation.error },
      { status: validation.status }
    );
  }

  const result = await generateArchiveAnswer(
    validation.question,
    validation.mode
  );

  return NextResponse.json(result, {
    status: 200,
    headers: {
      "X-RateLimit-Limit": String(RATE_LIMIT_MAX_REQUESTS),
      "X-RateLimit-Remaining": String(rate.remaining),
      "Cache-Control": "no-store",
    },
  });
}
