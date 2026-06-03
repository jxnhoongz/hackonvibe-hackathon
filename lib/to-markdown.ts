import { Kit } from "./kit-schema";

/** Serialize a kit to clean Markdown for the "Copy all" / export action. */
export function kitToMarkdown(kit: Kit): string {
  const lines: string[] = [];
  lines.push(`# ${kit.landingHero.headline}`, "");
  lines.push(`> ${kit.oneLiner}`, "");

  lines.push("## Problem", kit.problem, "");
  lines.push("## Solution", kit.solution, "");
  lines.push("## Target persona", kit.targetPersona, "");

  lines.push("## AI-powered features");
  for (const f of kit.aiFeatures) lines.push(`- ${f}`);
  lines.push("");

  lines.push("## Pricing");
  for (const t of kit.pricingTiers) lines.push(`- **${t.name}** (${t.price}) — ${t.tagline}`);
  lines.push("");

  lines.push("## Landing hero");
  lines.push(`- **Headline:** ${kit.landingHero.headline}`);
  lines.push(`- **Subhead:** ${kit.landingHero.subhead}`);
  lines.push(`- **CTA:** ${kit.landingHero.cta}`);
  lines.push("");

  lines.push("## Product Hunt tagline", kit.productHuntTagline, "");
  lines.push("## 60-second demo script", kit.demoScript, "");

  lines.push("## Go-to-market");
  for (const g of kit.goToMarket) lines.push(`- ${g}`);
  lines.push("");

  lines.push("---", "_Generated with PitchKit_");
  return lines.join("\n");
}
