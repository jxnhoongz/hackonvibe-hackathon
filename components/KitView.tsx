"use client";

import {
  Zap,
  Target,
  Lightbulb,
  Sparkles,
  Tag,
  LayoutTemplate,
  Megaphone,
  Rocket,
  Mic,
  type LucideIcon,
} from "lucide-react";
import { Kit } from "@/lib/kit-schema";
import { kitToMarkdown } from "@/lib/to-markdown";
import { CopyButton } from "./CopyButton";

function Section({
  title,
  icon: Icon,
  copyText,
  index,
  children,
}: {
  title: string;
  icon: LucideIcon;
  copyText: string;
  index: number;
  children: React.ReactNode;
}) {
  return (
    <section
      className="animate-fade-up rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition-colors duration-200 hover:border-white/[0.16]"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-zinc-400">
          <Icon className="h-4 w-4 text-violet-400" aria-hidden />
          {title}
        </h3>
        <CopyButton text={copyText} />
      </div>
      <div className="text-zinc-100">{children}</div>
    </section>
  );
}

export function KitView({ kit }: { kit: Kit }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-white">Your launch kit</h2>
        <CopyButton
          text={kitToMarkdown(kit)}
          label="Copy all as Markdown"
          className="px-3 py-1.5"
        />
      </div>

      <Section title="One-liner" icon={Zap} copyText={kit.oneLiner} index={0}>
        <p className="text-lg leading-relaxed">{kit.oneLiner}</p>
      </Section>

      <div className="grid gap-4 md:grid-cols-2">
        <Section title="Problem" icon={Target} copyText={kit.problem} index={1}>
          <p className="leading-relaxed text-zinc-200">{kit.problem}</p>
        </Section>
        <Section
          title="Solution"
          icon={Lightbulb}
          copyText={kit.solution}
          index={2}
        >
          <p className="leading-relaxed text-zinc-200">{kit.solution}</p>
        </Section>
      </div>

      <Section
        title="Target persona"
        icon={Target}
        copyText={kit.targetPersona}
        index={3}
      >
        <p className="leading-relaxed text-zinc-200">{kit.targetPersona}</p>
      </Section>

      <Section
        title="AI-powered features"
        icon={Sparkles}
        copyText={kit.aiFeatures.join("\n")}
        index={4}
      >
        <ul className="space-y-2.5">
          {kit.aiFeatures.map((f, i) => (
            <li key={i} className="flex gap-2.5 text-zinc-200">
              <Sparkles
                className="mt-1 h-3.5 w-3.5 shrink-0 text-violet-400"
                aria-hidden
              />
              <span>{f}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        title="Pricing"
        icon={Tag}
        index={5}
        copyText={kit.pricingTiers
          .map((t) => `${t.name} (${t.price}) — ${t.tagline}`)
          .join("\n")}
      >
        <div className="grid gap-3 sm:grid-cols-3">
          {kit.pricingTiers.map((t, i) => (
            <div
              key={i}
              className="rounded-xl border border-white/10 bg-black/30 p-4"
            >
              <div className="text-sm font-semibold text-white">{t.name}</div>
              <div className="my-1 text-xl font-bold text-violet-300">
                {t.price}
              </div>
              <div className="text-sm text-zinc-400">{t.tagline}</div>
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Landing hero"
        icon={LayoutTemplate}
        index={6}
        copyText={`${kit.landingHero.headline}\n${kit.landingHero.subhead}\nCTA: ${kit.landingHero.cta}`}
      >
        <div className="rounded-xl border border-white/10 bg-gradient-to-b from-violet-500/10 to-transparent p-6 text-center">
          <p className="text-balance text-2xl font-bold text-white">
            {kit.landingHero.headline}
          </p>
          <p className="mx-auto mt-2 max-w-md text-pretty text-zinc-300">
            {kit.landingHero.subhead}
          </p>
          <span className="mt-4 inline-block rounded-lg bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-violet-500/25">
            {kit.landingHero.cta}
          </span>
        </div>
      </Section>

      <div className="grid gap-4 md:grid-cols-2">
        <Section
          title="Product Hunt tagline"
          icon={Megaphone}
          copyText={kit.productHuntTagline}
          index={7}
        >
          <p className="text-lg font-medium text-zinc-100">
            {kit.productHuntTagline}
          </p>
          <p
            className={`mt-1.5 text-xs tabular-nums ${
              kit.productHuntTagline.length > 60
                ? "text-amber-400/80"
                : "text-zinc-500"
            }`}
          >
            {kit.productHuntTagline.length}/60 characters
          </p>
        </Section>
        <Section
          title="Go-to-market"
          icon={Rocket}
          copyText={kit.goToMarket.join("\n")}
          index={8}
        >
          <ol className="space-y-2.5">
            {kit.goToMarket.map((g, i) => (
              <li key={i} className="flex gap-2.5 text-zinc-200">
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-violet-500/15 text-xs font-semibold text-violet-300">
                  {i + 1}
                </span>
                <span>{g}</span>
              </li>
            ))}
          </ol>
        </Section>
      </div>

      <Section
        title="60-second demo script"
        icon={Mic}
        copyText={kit.demoScript}
        index={9}
      >
        <p className="whitespace-pre-line leading-relaxed text-zinc-200">
          {kit.demoScript}
        </p>
      </Section>
    </div>
  );
}
