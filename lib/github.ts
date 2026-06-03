/**
 * Turn a public GitHub repo URL into a product-description blob that we can feed
 * to the LLM. Runs server-side only (keeps any token secret, avoids CORS).
 *
 * Handles the messy real-world cases explicitly: malformed URLs, non-GitHub
 * hosts, missing repos, no README, private repos, and GitHub rate limits.
 */

export class GithubError extends Error {
  constructor(
    message: string,
    readonly status: number = 400,
  ) {
    super(message);
    this.name = "GithubError";
  }
}

const README_CHAR_CAP = 6000;

/** Parse owner/repo from common GitHub URL shapes. Returns null if not GitHub. */
export function parseRepo(input: string): { owner: string; repo: string } | null {
  const raw = input.trim();
  // Accept "owner/repo" shorthand too.
  const shorthand = raw.match(/^([\w.-]+)\/([\w.-]+)$/);
  if (shorthand) {
    return { owner: shorthand[1], repo: shorthand[2].replace(/\.git$/, "") };
  }

  let url: URL;
  try {
    url = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
  } catch {
    return null;
  }
  if (!/^(www\.)?github\.com$/i.test(url.hostname)) return null;

  const parts = url.pathname.split("/").filter(Boolean);
  if (parts.length < 2) return null;
  return { owner: parts[0], repo: parts[1].replace(/\.git$/, "") };
}

function ghHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "PitchKit",
  };
  const token = process.env.GITHUB_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

function rateLimitMessage(res: Response): string | null {
  if (res.status === 403 && res.headers.get("x-ratelimit-remaining") === "0") {
    return "GitHub rate limit reached — try again in a bit, or paste the description manually.";
  }
  return null;
}

/**
 * Fetch repo metadata + README and assemble a single description string.
 * Throws GithubError with a friendly message on any failure.
 */
export async function fetchRepoContext(input: string): Promise<string> {
  const parsed = parseRepo(input);
  if (!parsed) {
    throw new GithubError(
      "That doesn't look like a GitHub repo URL (e.g. https://github.com/owner/repo).",
    );
  }
  const { owner, repo } = parsed;
  const base = `https://api.github.com/repos/${owner}/${repo}`;

  // 1) Repo metadata (description, language, topics)
  const metaRes = await fetch(base, { headers: ghHeaders() });
  const rl = rateLimitMessage(metaRes);
  if (rl) throw new GithubError(rl, 429);
  if (metaRes.status === 404) {
    throw new GithubError("Repo not found, or it's private. Make sure it's a public repo.", 404);
  }
  if (!metaRes.ok) {
    throw new GithubError(`Couldn't reach GitHub (${metaRes.status}).`, 502);
  }
  const meta = await metaRes.json();
  if (meta.private) {
    throw new GithubError("That repo is private — PitchKit can only read public repos.", 403);
  }

  // 2) README (default-branch aware; the /readme endpoint finds it by any name)
  let readme = "";
  const readmeRes = await fetch(`${base}/readme`, { headers: ghHeaders() });
  if (readmeRes.ok) {
    const data = await readmeRes.json();
    if (data.content) {
      readme = Buffer.from(data.content, "base64").toString("utf8");
    }
  }

  const description: string = meta.description ?? "";
  const topics: string[] = Array.isArray(meta.topics) ? meta.topics : [];
  const language: string = meta.language ?? "";

  if (!description && !readme && topics.length === 0) {
    throw new GithubError(
      "This repo has no README or description to work from — paste a description manually instead.",
      422,
    );
  }

  return [
    `Project: ${owner}/${repo}`,
    description && `Description: ${description}`,
    language && `Primary language: ${language}`,
    topics.length > 0 && `Topics: ${topics.join(", ")}`,
    readme && `\nREADME:\n${readme.slice(0, README_CHAR_CAP)}`,
  ]
    .filter(Boolean)
    .join("\n");
}
