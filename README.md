# PitchKit

**You built it. PitchKit pitches it.**

Paste a paragraph about your product — **or drop a GitHub repo URL** — and get a
complete launch kit: one-liner, problem/solution, target persona, AI features,
pricing tiers, landing hero copy, a Product Hunt tagline, a 60-second demo
script, and a go-to-market plan.

Built for [HackOnVibe](https://dorahacks.io/hackathon/hackonvibe/detail).

## Quick start

```bash
cp .env.local.example .env.local   # then paste your free Gemini key
npm run dev                         # http://localhost:3000
```

Get a free Gemini API key at https://aistudio.google.com/apikey (no card required).

## How it works

```
app/page.tsx          → single-page UI: Describe / GitHub-repo tabs → kit cards
app/api/generate      → POST route: accepts text input OR repoUrl, rate-limits, calls the LLM
lib/llm.ts            → provider-agnostic client (Gemini); 429 backoff + model fallback
lib/github.ts         → validates a repo URL, fetches README + metadata as input
lib/kit-schema.ts     → Zod contract shared by prompt, API, and UI
lib/to-markdown.ts    → serialize a kit to Markdown for "Copy all" / export
```

The LLM output is validated against `KitSchema` at the API boundary, with one
retry if a free-tier model returns malformed JSON. On rate limits the client
backs off and falls back to a lighter model so the demo stays alive.

## Swapping the LLM provider

All model access goes through `generateKit` in `lib/llm.ts`. Add a branch in
`callProvider` (e.g. Anthropic) and set `LLM_PROVIDER` — nothing else changes.

## Stack

Next.js 16 (App Router) · TypeScript · Tailwind v4 · Zod · Gemini free tier ·
no database, no auth. Deploys to Vercel free tier.
