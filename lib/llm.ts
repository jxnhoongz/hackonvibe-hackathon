import { Kit, KitSchema, KIT_JSON_SPEC } from "./kit-schema";

/**
 * Provider-agnostic LLM access. The rest of the app only calls `generateKit`.
 * Today it routes to Gemini (free tier). To swap to Claude/OpenAI later, add a
 * branch here keyed off LLM_PROVIDER — nothing else in the app changes.
 */

const PROVIDER = process.env.LLM_PROVIDER ?? "gemini";

// Primary model, then a lighter fallback used if the primary is rate-limited.
// Override the primary with GEMINI_MODEL; the fallback keeps the demo alive
// when the free-tier quota on the primary is exhausted.
const GEMINI_MODELS = [
  process.env.GEMINI_MODEL ?? "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export class LlmError extends Error {
  constructor(
    message: string,
    readonly status: number = 502,
  ) {
    super(message);
    this.name = "LlmError";
  }
}

function buildPrompt(productInput: string): string {
  return [
    "You are PitchKit, an expert startup pitch and product-marketing copywriter.",
    "Given a rough description of a product, produce a complete, launch-ready kit.",
    "Be specific and concrete — avoid generic filler. Match the product's actual domain.",
    "Pricing must be realistic for the described product. AI features must be genuinely load-bearing.",
    "",
    "Return ONLY valid minified JSON, no markdown fences, matching exactly this shape:",
    KIT_JSON_SPEC,
    "",
    "PRODUCT DESCRIPTION:",
    productInput.trim(),
  ].join("\n");
}

/** Pull the first balanced JSON object out of a model response. */
function extractJson(raw: string): string {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = fenced ? fenced[1] : raw;
  const start = body.indexOf("{");
  const end = body.lastIndexOf("}");
  if (start === -1 || end === -1 || end < start) {
    throw new LlmError("Model did not return JSON", 502);
  }
  return body.slice(start, end + 1);
}

async function callGemini(prompt: string, model: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY ?? process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    throw new LlmError("Server missing GEMINI_API_KEY", 500);
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.8,
        // The full kit is large; give headroom so JSON is never truncated.
        maxOutputTokens: 4096,
        responseMimeType: "application/json",
        // Gemini 2.5 "thinking" eats the output budget and isn't needed for
        // copywriting — disable it for faster, complete responses.
        thinkingConfig: { thinkingBudget: 0 },
      },
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    // Surface rate limits distinctly so the caller can back off / fall back.
    const status = res.status === 429 ? 429 : 502;
    throw new LlmError(`Gemini request failed (${res.status}) ${detail.slice(0, 200)}`, status);
  }

  const data = await res.json();
  const text: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new LlmError("Empty response from Gemini", 502);
  }
  return text;
}

async function callProvider(prompt: string, model: string): Promise<string> {
  switch (PROVIDER) {
    case "gemini":
      return callGemini(prompt, model);
    default:
      throw new LlmError(`Unknown LLM_PROVIDER: ${PROVIDER}`, 500);
  }
}

/** One attempt: call the model, extract JSON, validate against the schema. */
async function attemptKit(prompt: string, model: string): Promise<Kit> {
  const raw = await callProvider(prompt, model);
  const parsed = JSON.parse(extractJson(raw));
  return KitSchema.parse(parsed);
}

/**
 * Generate a validated launch kit, robust to two real failure modes:
 *  - malformed/drifted JSON from the model → one retry per model
 *  - free-tier rate limits (429) → short backoff, then fall back to a lighter
 *    model so a busy demo stays alive instead of hard-failing.
 * Config errors (missing key) fail fast.
 */
export async function generateKit(productInput: string): Promise<Kit> {
  const prompt = buildPrompt(productInput);
  let lastError: unknown;

  for (const model of GEMINI_MODELS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        return await attemptKit(prompt, model);
      } catch (err) {
        lastError = err;
        if (err instanceof LlmError) {
          if (err.status === 500) throw err; // config error — don't retry
          if (err.status === 429) {
            await sleep(1200); // brief backoff, then retry/fall back
            continue;
          }
        }
        // JSON/schema drift — retry the same model once more.
      }
    }
  }

  if (lastError instanceof LlmError && lastError.status === 429) {
    throw new LlmError("PitchKit is busy right now — please try again in a moment.", 429);
  }
  if (lastError instanceof LlmError) throw lastError;
  throw new LlmError("Model output did not match the expected kit format", 502);
}
