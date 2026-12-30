/**
 * Model pricing (USD per 1M tokens) and cost estimation.
 *
 * Zero-dependency: the default table is a curated Anthropic price list, but every
 * function accepts a `PricingConfig` so you can plug your own provider pricing.
 */

/** Price in USD per 1,000,000 tokens. */
export interface ModelPricing {
  input: number;
  output: number;
  cacheRead: number;
}

export interface PricingConfig {
  /**
   * Per-model pricing table. Keys are matched case-insensitively as a substring
   * against the requested model id (so "claude-sonnet" matches "claude-sonnet-4-6").
   * Defaults to {@link DEFAULT_ANTHROPIC_PRICING}.
   */
  models?: Record<string, ModelPricing>;
  /** Model id used when the requested model matches no entry. */
  defaultModel?: string;
  /** Per-million USD used when no `model` is provided (env-style override). */
  fallbackPerMillion?: { input: number; output: number };
}

/** Indicative Anthropic prices (USD / 1M tokens) for Opus / Sonnet / Haiku. */
export const DEFAULT_ANTHROPIC_PRICING: Record<string, ModelPricing> = {
  "claude-opus-4-6": { input: 15, output: 75, cacheRead: 1.5 },
  "claude-sonnet-4-6": { input: 3, output: 15, cacheRead: 0.3 },
  "claude-haiku-4-5": { input: 0.8, output: 4, cacheRead: 0.08 },
};

const DEFAULT_FALLBACK_PER_MILLION = { input: 3, output: 15 };

/** Round to 6 decimal places (micro-USD granularity) to avoid float noise. */
export function roundUsd(value: number): number {
  return Math.round(value * 1_000_000) / 1_000_000;
}

export function getPricingForModel(model: string, config?: PricingConfig): ModelPricing {
  const table = config?.models ?? DEFAULT_ANTHROPIC_PRICING;
  const normalized = model.toLowerCase();
  const key = Object.keys(table).find((k) => normalized.includes(k.toLowerCase()));
  const fallbackKey = config?.defaultModel ?? "claude-sonnet-4-6";
  return table[key ?? fallbackKey] ?? DEFAULT_ANTHROPIC_PRICING["claude-sonnet-4-6"]!;
}

/**
 * Estimate cost in USD for a request.
 * If `model` is provided, its per-model pricing (input + output + cacheRead) is used;
 * otherwise the generic `fallbackPerMillion` pricing applies.
 */
export function estimateUsd(
  inputTokens: number,
  outputTokens: number,
  cacheReadTokens = 0,
  model?: string,
  config?: PricingConfig,
): number {
  if (model) {
    const p = getPricingForModel(model, config);
    return (
      (inputTokens / 1_000_000) * p.input +
      (outputTokens / 1_000_000) * p.output +
      (cacheReadTokens / 1_000_000) * p.cacheRead
    );
  }
  const p = config?.fallbackPerMillion ?? DEFAULT_FALLBACK_PER_MILLION;
  return (inputTokens / 1_000_000) * p.input + (outputTokens / 1_000_000) * p.output;
}

export interface RollingUsageSnapshot {
  samplesInWindow: number;
  windowSize: number;
  avgInputTokens: number | null;
  avgOutputTokens: number | null;
  estimatedUsdPerTurnAvg: number | null;
}

/**
 * A rolling window of (input, output) token counts used to compute moving averages
 * and an estimated USD cost per turn. Instance-based (no global state), so multiple
 * independent metrics contexts can coexist in the same process.
 */
export class RollingUsageWindow {
  private readonly ring: { input: number; output: number }[] = [];

  constructor(private readonly windowSize = 10) {}

  record(inputTokens: number, outputTokens: number): void {
    this.ring.push({ input: inputTokens, output: outputTokens });
    if (this.ring.length > this.windowSize) this.ring.shift();
  }

  get sampleCount(): number {
    return this.ring.length;
  }

  snapshot(config?: PricingConfig): RollingUsageSnapshot {
    const n = this.ring.length;
    if (n === 0) {
      return {
        samplesInWindow: 0,
        windowSize: this.windowSize,
        avgInputTokens: null,
        avgOutputTokens: null,
        estimatedUsdPerTurnAvg: null,
      };
    }
    const avgIn = this.ring.reduce((s, x) => s + x.input, 0) / n;
    const avgOut = this.ring.reduce((s, x) => s + x.output, 0) / n;
    return {
      samplesInWindow: n,
      windowSize: this.windowSize,
      avgInputTokens: Math.round(avgIn * 10) / 10,
      avgOutputTokens: Math.round(avgOut * 10) / 10,
      estimatedUsdPerTurnAvg: roundUsd(estimateUsd(avgIn, avgOut, 0, undefined, config)),
    };
  }
}
