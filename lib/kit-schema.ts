import { z } from "zod";

/**
 * The launch kit contract. This is the single source of truth shared by:
 *  - the LLM prompt (we describe these fields to the model)
 *  - the API route (we validate the model's JSON against this at the boundary)
 *  - the UI (we render section-by-section from this shape)
 *
 * Keep field names stable — renaming here means updating the prompt + UI.
 */

// Caps carry generous buffer: LLMs treat char limits as guidelines, not hard
// constraints. We validate STRUCTURE strictly (shapes, array counts) but keep
// length caps loose enough that normal model drift doesn't reject a good kit.
// The UI surfaces live char counts where a real limit (e.g. PH tagline) matters.
export const PricingTierSchema = z.object({
  name: z.string().min(1).max(60),
  price: z.string().min(1).max(60),
  tagline: z.string().min(1).max(200),
});

export const KitSchema = z.object({
  oneLiner: z.string().min(1).max(280),
  problem: z.string().min(1).max(1200),
  solution: z.string().min(1).max(1200),
  targetPersona: z.string().min(1).max(900),
  aiFeatures: z.array(z.string().min(1).max(320)).min(2).max(6),
  pricingTiers: z.array(PricingTierSchema).min(2).max(4),
  landingHero: z.object({
    headline: z.string().min(1).max(160),
    subhead: z.string().min(1).max(320),
    cta: z.string().min(1).max(60),
  }),
  productHuntTagline: z.string().min(1).max(90),
  demoScript: z.string().min(1).max(2200),
  goToMarket: z.array(z.string().min(1).max(360)).min(3).max(6),
});

export type Kit = z.infer<typeof KitSchema>;
export type PricingTier = z.infer<typeof PricingTierSchema>;

/**
 * JSON-shape description injected into the LLM prompt. We keep this hand-written
 * (rather than auto-deriving) so we can add human guidance per field.
 */
export const KIT_JSON_SPEC = `{
  "oneLiner": "string — one punchy sentence: what it is + who it's for",
  "problem": "string — the concrete recurring pain, 2-4 sentences",
  "solution": "string — how the product solves it, 2-4 sentences",
  "targetPersona": "string — the primary user: role, context, what they care about",
  "aiFeatures": ["string", "..."] (2-6 items — each a specific AI-powered capability that is load-bearing),
  "pricingTiers": [{ "name": "string", "price": "string e.g. Free or $9/mo", "tagline": "string — who it's for / what's included" }] (2-4 tiers),
  "landingHero": { "headline": "string — bold, benefit-led", "subhead": "string — one supporting sentence", "cta": "string — short button text e.g. Get started" },
  "productHuntTagline": "string — max 60 chars, catchy, lowercase ok",
  "demoScript": "string — a ~60 second spoken demo script, first person, walks through the magic moment",
  "goToMarket": ["string", "..."] (3-6 concrete first-user acquisition tactics)
}`;