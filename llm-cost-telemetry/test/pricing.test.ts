import { describe, it, expect } from "vitest";
import {
  DEFAULT_ANTHROPIC_PRICING,
  RollingUsageWindow,
  estimateUsd,
  getPricingForModel,
  roundUsd,
} from "../src/index.js";

describe("getPricingForModel", () => {
  it("matches a full model id case-insensitively", () => {
    expect(getPricingForModel("claude-sonnet-4-6")).toEqual(
      DEFAULT_ANTHROPIC_PRICING["claude-sonnet-4-6"],
    );
    expect(getPricingForModel("CLAUDE-OPUS-4-6").input).toBe(15);
  });

  it("falls back to the default model when nothing matches", () => {
    const p = getPricingForModel("gpt-5-no-match");
    expect(p).toEqual(DEFAULT_ANTHROPIC_PRICING["claude-sonnet-4-6"]);
  });

  it("honors a custom pricing table", () => {
    const custom = { "gpt-5": { input: 1.25, output: 10, cacheRead: 0.125 } };
    const p = getPricingForModel("gpt-5", { models: custom });
    expect(p.input).toBe(1.25);
  });
});

describe("estimateUsd", () => {
  it("estimates from the model pricing table", () => {
    // sonnet: input 3, output 15 per 1M
    expect(estimateUsd(1_000_000, 0, 0, "claude-sonnet-4-6")).toBe(3);
    expect(estimateUsd(0, 1_000_000, 0, "claude-sonnet-4-6")).toBe(15);
  });

  it("includes cache read in the estimate", () => {
    // sonnet cacheRead = 0.3 per 1M
    expect(estimateUsd(0, 0, 1_000_000, "claude-sonnet-4-6")).toBe(0.3);
  });

  it("uses the generic fallback when no model is given", () => {
    expect(estimateUsd(1_000_000, 0)).toBe(3); // default fallback input = 3
  });
});

describe("roundUsd", () => {
  it("rounds to 6 decimal places", () => {
    expect(roundUsd(0.1 + 0.2)).toBe(0.3);
  });
});

describe("RollingUsageWindow", () => {
  it("returns nulls when empty", () => {
    const w = new RollingUsageWindow();
    expect(w.snapshot()).toEqual({
      samplesInWindow: 0,
      windowSize: 10,
      avgInputTokens: null,
      avgOutputTokens: null,
      estimatedUsdPerTurnAvg: null,
    });
  });

  it("computes moving averages and USD per turn", () => {
    const w = new RollingUsageWindow(3);
    w.record(1000, 100);
    w.record(2000, 200);
    w.record(3000, 300);
    const s = w.snapshot();
    expect(s.samplesInWindow).toBe(3);
    expect(s.avgInputTokens).toBe(2000);
    expect(s.avgOutputTokens).toBe(200);
    expect(s.estimatedUsdPerTurnAvg).toBeGreaterThan(0);
  });

  it("drops samples beyond the window size", () => {
    const w = new RollingUsageWindow(2);
    w.record(1000, 100);
    w.record(3000, 300);
    w.record(5000, 500);
    expect(w.sampleCount).toBe(2);
    expect(w.snapshot().avgInputTokens).toBe(4000);
  });
});
