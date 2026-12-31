import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "@/app/api/ask/route";
import {
  checkSlidingWindowRateLimit,
  MAX_QUESTION_LENGTH,
  RATE_LIMIT_MAX_REQUESTS,
  resetRateLimiterForTests,
  validateAskInput,
} from "@/lib/ask-engine";

function makeRequest(body: unknown, ip = "203.0.113.10"): NextRequest {
  return new NextRequest("http://localhost:3000/api/ask", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": ip,
    },
    body: JSON.stringify(body),
  });
}

describe("/api/ask validation, rate limiting, and grounded fallback", () => {
  const originalKey = process.env.GEMINI_API_KEY;

  afterEach(() => {
    resetRateLimiterForTests();
    vi.restoreAllMocks();
    if (originalKey === undefined) {
      delete process.env.GEMINI_API_KEY;
    } else {
      process.env.GEMINI_API_KEY = originalKey;
    }
  });

  it("rejects empty qa questions and questions longer than 500 chars", () => {
    const emptyQa = validateAskInput({ question: "   ", mode: "qa" });
    expect(emptyQa.ok).toBe(false);

    const tooLong = validateAskInput({
      question: "a".repeat(MAX_QUESTION_LENGTH + 1),
      mode: "qa",
    });
    expect(tooLong.ok).toBe(false);

    const emptyBrief = validateAskInput({ question: "", mode: "brief_2027" });
    expect(emptyBrief.ok).toBe(true);
  });

  it("enforces a per-IP sliding-window rate limit", () => {
    const baseNow = 1_700_000_000_000;
    for (let i = 0; i < RATE_LIMIT_MAX_REQUESTS; i++) {
      expect(checkSlidingWindowRateLimit("10.0.0.1", baseNow + i).allowed).toBe(
        true
      );
    }
    const blocked = checkSlidingWindowRateLimit("10.0.0.1", baseNow + 100);
    expect(blocked.allowed).toBe(false);

    // Different IP stays unaffected
    expect(checkSlidingWindowRateLimit("10.0.0.2", baseNow + 100).allowed).toBe(
      true
    );

    // Window expires after 60s
    expect(
      checkSlidingWindowRateLimit("10.0.0.1", baseNow + 60_001).allowed
    ).toBe(true);
  });

  it("returns grounded-fallback response citing canonical numbers when GEMINI_API_KEY is unset", async () => {
    delete process.env.GEMINI_API_KEY;
    const response = await POST(
      makeRequest({
        question: "What are Kavach AI's Python FPR and OSS fixes?",
        mode: "qa",
      })
    );
    expect(response.status).toBe(200);
    const data = (await response.json()) as {
      source: string;
      answer: string;
      model: string;
    };
    expect(data.source).toBe("grounded-fallback");
    expect(data.answer).toContain("0.83%");
    expect(data.answer).toContain("adamrefaey/asynctasq#2");
    expect(data.answer).toContain("browser-use/browser-use#6561");
  });

  it("supports brief_2027 mode with honest ledger metrics", async () => {
    delete process.env.GEMINI_API_KEY;
    const response = await POST(
      makeRequest({ question: "", mode: "brief_2027" }, "203.0.113.11")
    );
    expect(response.status).toBe(200);
    const data = (await response.json()) as {
      source: string;
      answer: string;
    };
    expect(data.source).toBe("grounded-fallback");
    expect(data.answer).toContain("50–100");
    expect(data.answer).toContain("$39/mo");
  });

  it("falls back gracefully if Gemini upstream returns an error", async () => {
    process.env.GEMINI_API_KEY = "test-placeholder-key";
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("quota exceeded", { status: 429 })
    );
    const response = await POST(
      makeRequest({
        question: "Explain CareBounty leakage audit",
        mode: "qa",
      }, "203.0.113.12")
    );
    expect(response.status).toBe(200);
    const data = (await response.json()) as {
      source: string;
      answer: string;
      notice?: string;
    };
    expect(data.source).toBe("grounded-fallback");
    expect(data.answer).toContain("+0.0224");
    expect(data.notice).toContain("429");
  });

  it("returns HTTP 400 when question exceeds 500 characters", async () => {
    const response = await POST(
      makeRequest(
        { question: "x".repeat(501), mode: "qa" },
        "203.0.113.13"
      )
    );
    expect(response.status).toBe(400);
  });

  it("returns HTTP 429 after exceeding 15 requests per minute from the same IP", async () => {
    delete process.env.GEMINI_API_KEY;
    for (let i = 0; i < RATE_LIMIT_MAX_REQUESTS; i++) {
      const okRes = await POST(
        makeRequest({ question: "Kavach?", mode: "qa" }, "198.51.100.77")
      );
      expect(okRes.status).toBe(200);
    }
    const limitedRes = await POST(
      makeRequest({ question: "One too many", mode: "qa" }, "198.51.100.77")
    );
    expect(limitedRes.status).toBe(429);
    expect(limitedRes.headers.get("retry-after")).toBeTruthy();
  });
});
