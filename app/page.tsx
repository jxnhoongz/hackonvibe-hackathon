"use client";

import { useState } from "react";
import { Sparkles, Wand2, AlertCircle, FileText } from "lucide-react";
import { Kit } from "@/lib/kit-schema";
import { SAMPLE_INPUT } from "@/lib/sample";
import { KitView } from "@/components/KitView";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const MAX_CHARS = 4000;
const MIN_CHARS = 20;

export default function Home() {
  const [input, setInput] = useState("");
  const [kit, setKit] = useState<Kit | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trimmed = input.trim().length;
  const canSubmit = !loading && trimmed >= MIN_CHARS;

  async function generate() {
    setLoading(true);
    setError(null);
    setKit(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }
      setKit(data.kit as Kit);
    } catch {
      setError("Network error — please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 pt-16 sm:pt-24">
        <header className="text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium text-zinc-300">
            <Sparkles className="h-3.5 w-3.5 text-violet-400" aria-hidden />
            AI launch-kit generator
          </div>
          <h1 className="text-balance text-5xl font-bold tracking-tight text-white sm:text-6xl">
            You built it.
            <br />
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-violet-400 bg-clip-text text-transparent">
              PitchKit
            </span>{" "}
            pitches it.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-pretty text-lg leading-relaxed text-zinc-400">
            Paste a paragraph about your product. Get a complete launch kit —
            positioning, pricing, landing copy, a Product Hunt tagline, and a
            60-second demo script.
          </p>
        </header>

        <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.03] p-4 shadow-2xl shadow-black/40">
          <div className="relative">
            <label htmlFor="product-input" className="sr-only">
              Describe your product
            </label>
            <FileText
              className="pointer-events-none absolute left-4 top-4 h-4 w-4 text-zinc-600"
              aria-hidden
            />
            <textarea
              id="product-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe your product: what it does, who it's for, the problem it solves…"
              rows={5}
              maxLength={MAX_CHARS}
              className="w-full resize-none rounded-xl border border-white/10 bg-black/40 py-3.5 pl-11 pr-4 text-zinc-100 outline-none transition-colors duration-200 placeholder:text-zinc-600 focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20"
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setInput(SAMPLE_INPUT)}
                className="cursor-pointer rounded-lg px-2 py-1 text-sm text-zinc-400 transition-colors duration-200 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/60"
              >
                Try a sample
              </button>
              <span
                className={`text-xs tabular-nums ${
                  trimmed > 0 && trimmed < MIN_CHARS
                    ? "text-amber-400/80"
                    : "text-zinc-600"
                }`}
              >
                {input.length}/{MAX_CHARS}
              </span>
            </div>
            <button
              type="button"
              onClick={generate}
              disabled={!canSubmit}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/25 transition-all duration-200 hover:shadow-violet-500/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#08080b] disabled:cursor-not-allowed disabled:from-zinc-700 disabled:to-zinc-700 disabled:opacity-60 disabled:shadow-none"
            >
              <Wand2 className="h-4 w-4" aria-hidden />
              {loading ? "Generating…" : "Generate launch kit"}
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden />
            <span>{error}</span>
          </div>
        )}

        {loading && (
          <div className="mt-10 space-y-4" aria-live="polite" aria-busy="true">
            <span className="sr-only">Generating your launch kit…</span>
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-24 animate-pulse rounded-xl border border-white/10 bg-white/[0.03]"
              />
            ))}
          </div>
        )}

        {kit && !loading && (
          <div className="mt-12">
            <KitView kit={kit} />
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
