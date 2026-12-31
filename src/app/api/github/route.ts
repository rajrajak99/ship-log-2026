import { NextRequest, NextResponse } from "next/server";
import { ARCHIVE_DATA, GitHubRepoSnapshot } from "@/data/archive";

interface GitHubApiRepo {
  name?: string;
  description?: string | null;
  language?: string | null;
  stargazers_count?: number;
  updated_at?: string;
  html_url?: string;
}

export async function GET(request: NextRequest) {
  const bypassCache = request.nextUrl.searchParams.get("refresh") === "1";
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "ship-log-2026",
  };

  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(
      `https://api.github.com/users/${ARCHIVE_DATA.builder.handle}/repos?sort=updated&per_page=8`,
      {
        headers,
        signal: AbortSignal.timeout(8_000),
        ...(bypassCache ? { cache: "no-store" } : { next: { revalidate: 3600 } }),
      }
    );

    if (!response.ok) {
      throw new Error(`GitHub API HTTP ${response.status}`);
    }

    const raw = (await response.json()) as GitHubApiRepo[];
    if (!Array.isArray(raw) || raw.length === 0) {
      throw new Error("GitHub API returned empty repository list");
    }

    const repos: GitHubRepoSnapshot[] = raw
      .filter((repo) => typeof repo.name === "string" && typeof repo.html_url === "string")
      .slice(0, 8)
      .map((repo) => ({
        name: repo.name!,
        description: repo.description ?? null,
        language: repo.language ?? null,
        stargazers_count:
          typeof repo.stargazers_count === "number" ? repo.stargazers_count : 0,
        updated_at: repo.updated_at ?? new Date().toISOString(),
        html_url: repo.html_url!,
      }));

    if (repos.length === 0) {
      throw new Error("No valid repositories returned from GitHub API");
    }

    return NextResponse.json(
      {
        source: "github-live",
        fetchedAt: new Date().toISOString(),
        repos,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        source: "verified-snapshot",
        fetchedAt: new Date().toISOString(),
        notice:
          error instanceof Error
            ? `Live GitHub feed unavailable (${error.message}); displaying verified 2026 snapshot.`
            : "Live GitHub feed unavailable; displaying verified 2026 snapshot.",
        repos: ARCHIVE_DATA.verifiedRepoSnapshot,
      },
      { status: 200 }
    );
  }
}
