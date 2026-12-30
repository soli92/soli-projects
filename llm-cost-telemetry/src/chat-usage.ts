/**
 * Aggregated usage payload for a single chat request — e.g. the object you send
 * on the final SSE `done` event. Pure aggregation over a metrics collector.
 */
import { estimateUsd, roundUsd, RollingUsageWindow } from "./pricing.js";

/** One model API turn inside a single chat request (there can be several with tools). */
export interface ChatAnthropicTurnUsage {
  input_tokens: number;
  output_tokens: number;
  cache_read_input_tokens?: number;
  cache_creation_input_tokens?: number;
}

/** Metrics accumulated during a run (mutated as each model turn completes). */
export interface AnthropicSessionMetricsCollector {
  /** First successful pre-call token count (context footprint before `create`). */
  preMessageInputTokens?: number | null;
  turns: ChatAnthropicTurnUsage[];
  lastModel?: string;
}

export interface CostBreakdownUsd {
  input: number;
  output: number;
  cacheRead: number;
}

export interface ChatAnthropicUsageBlock {
  preMessageInputTokens?: number | null;
  approxContextInputTokens?: number;
  model?: string;
  turns: ChatAnthropicTurnUsage[];
  sumInputTokens: number;
  sumOutputTokens: number;
  sumCacheReadTokens: number;
  costBreakdownUsd: CostBreakdownUsd;
  estimatedUsdThisRequest: number;
}

export interface ChatRollingUsageBlock {
  samplesInWindow: number;
  windowSize: number;
  avgInputTokens: number | null;
  avgOutputTokens: number | null;
  estimatedUsdPerTurnAvg: number | null;
}

export interface ChatStreamUsagePayload {
  anthropic: ChatAnthropicUsageBlock | null;
  rolling: ChatRollingUsageBlock | null;
}

/**
 * Build the usage payload for a chat request from a metrics collector.
 * `rollingUsageWindow` is optional; when provided it contributes the moving averages.
 */
export function buildChatStreamUsagePayload(
  collector: AnthropicSessionMetricsCollector | undefined,
  approxContextInputTokens: number,
  rollingUsageWindow?: RollingUsageWindow,
): ChatStreamUsagePayload {
  const rollingRaw = rollingUsageWindow?.snapshot() ?? null;
  const rolling: ChatRollingUsageBlock | null = rollingRaw
    ? {
        samplesInWindow: rollingRaw.samplesInWindow,
        windowSize: rollingRaw.windowSize,
        avgInputTokens: rollingRaw.avgInputTokens,
        avgOutputTokens: rollingRaw.avgOutputTokens,
        estimatedUsdPerTurnAvg: rollingRaw.estimatedUsdPerTurnAvg,
      }
    : null;

  let anthropic: ChatAnthropicUsageBlock | null = null;

  if (collector && collector.turns.length > 0) {
    const sumIn = collector.turns.reduce((s, t) => s + t.input_tokens, 0);
    const sumOut = collector.turns.reduce((s, t) => s + t.output_tokens, 0);
    const sumCacheRead = collector.turns.reduce(
      (s, t) => s + (t.cache_read_input_tokens ?? 0),
      0,
    );
    const model = collector.lastModel;
    anthropic = {
      preMessageInputTokens:
        collector.preMessageInputTokens === undefined
          ? null
          : collector.preMessageInputTokens,
      approxContextInputTokens,
      model,
      turns: collector.turns,
      sumInputTokens: sumIn,
      sumOutputTokens: sumOut,
      sumCacheReadTokens: sumCacheRead,
      costBreakdownUsd: {
        input: roundUsd(estimateUsd(sumIn, 0, 0, model)),
        output: roundUsd(estimateUsd(0, sumOut, 0, model)),
        cacheRead: roundUsd(estimateUsd(0, 0, sumCacheRead, model)),
      },
      estimatedUsdThisRequest: roundUsd(estimateUsd(sumIn, sumOut, sumCacheRead, model)),
    };
  } else if (collector?.preMessageInputTokens != null) {
    anthropic = {
      preMessageInputTokens: collector.preMessageInputTokens,
      approxContextInputTokens,
      model: collector.lastModel,
      turns: [],
      sumInputTokens: 0,
      sumOutputTokens: 0,
      sumCacheReadTokens: 0,
      costBreakdownUsd: { input: 0, output: 0, cacheRead: 0 },
      estimatedUsdThisRequest: 0,
    };
  }

  return { anthropic, rolling: rolling?.samplesInWindow ? rolling : null };
}
