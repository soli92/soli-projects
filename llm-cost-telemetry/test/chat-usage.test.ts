import { describe, it, expect } from "vitest";
import {
  RollingUsageWindow,
  buildChatStreamUsagePayload,
} from "../src/index.js";
import type { AnthropicSessionMetricsCollector } from "../src/index.js";

describe("buildChatStreamUsagePayload", () => {
  it("returns null blocks when there is no collector and no rolling window", () => {
    const p = buildChatStreamUsagePayload(undefined, 0);
    expect(p.anthropic).toBeNull();
    expect(p.rolling).toBeNull();
  });

  it("aggregates turns into sums and a USD estimate", () => {
    const collector: AnthropicSessionMetricsCollector = {
      preMessageInputTokens: 500,
      lastModel: "claude-sonnet-4-6",
      turns: [
        { input_tokens: 1000, output_tokens: 100, cache_read_input_tokens: 50 },
        { input_tokens: 2000, output_tokens: 200 },
      ],
    };
    const p = buildChatStreamUsagePayload(collector, 750);
    expect(p.anthropic?.sumInputTokens).toBe(3000);
    expect(p.anthropic?.sumOutputTokens).toBe(300);
    expect(p.anthropic?.sumCacheReadTokens).toBe(50);
    expect(p.anthropic?.estimatedUsdThisRequest).toBeGreaterThan(0);
    expect(p.anthropic?.approxContextInputTokens).toBe(750);
    expect(p.anthropic?.preMessageInputTokens).toBe(500);
  });

  it("reports pre-message tokens even with no completed turns", () => {
    const collector: AnthropicSessionMetricsCollector = {
      preMessageInputTokens: 1200,
      turns: [],
      lastModel: "claude-haiku-4-5",
    };
    const p = buildChatStreamUsagePayload(collector, 0);
    expect(p.anthropic?.turns).toEqual([]);
    expect(p.anthropic?.preMessageInputTokens).toBe(1200);
    expect(p.anthropic?.estimatedUsdThisRequest).toBe(0);
  });

  it("includes rolling averages when a window is provided", () => {
    const window = new RollingUsageWindow(2);
    window.record(1000, 100);
    window.record(3000, 300);
    const p = buildChatStreamUsagePayload(undefined, 0, window);
    expect(p.rolling?.samplesInWindow).toBe(2);
    expect(p.rolling?.avgInputTokens).toBe(2000);
  });
});
