"use client";

import { useState } from "react";
import { Sparkles, Wand2, AlertCircle, FileText, FolderGit2, PenLine } from "lucide-react";
import { Kit } from "@/lib/kit-schema";
import { SAMPLE_INPUT, SAMPLE_REPO } from "@/lib/sample";
import { KitView } from "@/components/KitView";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const MAX_CHARS = 4000;
const MIN_CHARS = 20;

type Mode = "text" | "repo";

export default function Home() {
  const [mode, setMode] = useState<Mode>("text");
  const [input, setInput] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [kit, setKit] = useState<Kit | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit =
    !loading &&
    (mode === "text" ? input.trim().length >= MIN_CHARS : repoUrl.trim().length > 3);

  async function generate() {
    setLoading(true);
    setError(null);
    setKit(null);
    try {
      const payload = mode === "text" ? { input } : { repoUrl };
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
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
            Paste a paragraph about your product — or just drop a GitHub repo.
            Get a complete launch kit: positioning, pricing, landing copy, a
            Product Hunt tagline, and a 60-second demo script.
          </p>
        </header>

        <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.03] p-4 shadow-2xl shadow-black/40">
          {/* Mode toggle */}
          <div
            role="tablist"
            aria-label="Input mode"
            className="mb-3 inline-flex rounded-lg border border-white/10 bg-black/30 p-1 text-sm"
          >
            <ModeTab
              active={mode === "text"}
              onClick={() => setMode("text")}
              icon={PenLine}
              label="Describe"
            />
            <ModeTab
              active={mode === "repo"}
              onClick={() => setMode("repo")}
              icon={FolderGit2}
              label="GitHub repo"
            />
          </div>

          {mode === "text" ? (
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
          ) : (
            <div>
              <label htmlFor="repo-input" className="sr-only">
                GitHub repository URL
              </label>
              <div className="relative">
                <FolderGit2
                  className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-600"
                  aria-hidden
                />
                <input
                  id="repo-input"
                  type="url"
                  inputMode="url"
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && canSubmit) generate();
                  }}
                  placeholder="https://github.com/owner/repo"
                  className="w-full rounded-xl border border-white/10 bg-black/40 py-3.5 pl-11 pr-4 text-zinc-100 outline-none transition-colors duration-200 placeholder:text-zinc-600 focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20"
                />
              </div>
              <p className="mt-2 pl-1 text-xs text-zinc-500">
                We read the repo&apos;s README + description. Public repos only.
              </p>
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  mode === "text" ? setInput(SAMPLE_INPUT) : setRepoUrl(SAMPLE_REPO)
                }
                className="cursor-pointer rounded-lg px-2 py-1 text-sm text-zinc-400 transition-colors duration-200 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/60"
              >
                Try a sample
              </button>
              {mode === "text" && (
                <span
                  className={`text-xs tabular-nums ${
                    input.trim().length > 0 && input.trim().length < MIN_CHARS
                      ? "text-amber-400/80"
                      : "text-zinc-600"
                  }`}
                >
                  {input.length}/{MAX_CHARS}
                </span>
              )}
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

function ModeTab({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof PenLine;
  label: string;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/60 ${
        active ? "bg-white/10 text-white" : "text-zinc-400 hover:text-white"
      }`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {label}
    </button>
  );
}
