import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateKit, LlmError } from "@/lib/llm";

export const runtime = "nodejs";

const InputSchema = z.object({
  input: z
    .string()
    .trim()
    .min(20, "Tell us a bit more about your product (at least 20 characters).")
    .max(4000, "That's a lot — please keep it under 4000 characters."),
});

// Lightweight in-memory rate limit. Per-instance only (fine for a demo); resets
// on cold start. Prevents a single client from hammering the free LLM quota.
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 8;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
}

function clientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  return fwd?.split(",")[0]?.trim() || "local";
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = InputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input." },
      { status: 400 },
    );
  }

  if (rateLimited(clientIp(req))) {
    return NextResponse.json(
      { error: "Too many requests — give it a minute and try again." },
      { status: 429 },
    );
  }

  try {
    const kit = await generateKit(parsed.data.input);
    return NextResponse.json({ kit });
  } catch (err) {
    if (err instanceof LlmError) {
      const status = err.status === 500 ? 500 : 502;
      const message =
        status === 500
          ? "PitchKit isn't configured yet (missing API key)."
          : "Couldn't generate a kit right now — please try again.";
      console.error("[generate] LLM error:", err.message);
      return NextResponse.json({ error: message }, { status });
    }
    console.error("[generate] Unexpected error:", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
