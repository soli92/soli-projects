# @soli92/llm-cost-telemetry

Zero-dependency token & cost telemetry for LLM applications.

Know **what a request costs** before the CFO asks. Estimate USD per request, keep
rolling token averages, and guard the context window — without pulling in an
Anthropic/OpenAI SDK or any runtime dependency.

```bash
npm install @soli92/llm-cost-telemetry
```

## Why

LLM cost is a *decision*, not an end-of-month surprise. This tiny library gives you
the three numbers you need in every request path:

1. **Cost estimate** — USD per request, from a per-model pricing table (cache reads included).
2. **Moving averages** — token input/output and USD per turn over a rolling window.
3. **Context budget** — approximate input footprint and tool-result truncation.

## Quick start

```ts
import { estimateUsd, RollingUsageWindow, estimateInputFootprint } from "@soli92/llm-cost-telemetry";

// 1. Estimate a single call (model-aware pricing, USD per 1M tokens)
const cost = estimateUsd(inputTokens, outputTokens, cacheReadTokens, "claude-sonnet-4-6");

// 2. Keep a rolling window across turns
const window = new RollingUsageWindow(10);
window.record(inputTokens, outputTokens);
const avg = window.snapshot(); // → { avgInputTokens, avgOutputTokens, estimatedUsdPerTurnAvg }

// 3. Guard the context before the call
const footprint = estimateInputFootprint(systemPrompt, messages);
if (footprint.approxInputTokens > maxContextTokens) { /* trim history */ }
```

## API

### Cost estimation (`pricing.ts`)

| Export | Description |
|---|---|
| `estimateUsd(input, output, cacheRead?, model?, config?)` | USD estimate for a request |
| `getPricingForModel(model, config?)` | Resolved `{ input, output, cacheRead }` (USD/1M) |
| `roundUsd(n)` | Round to micro-USD (6 decimals) |
| `RollingUsageWindow` | `record(input, output)` + `snapshot(config?)` |
| `DEFAULT_ANTHROPIC_PRICING` | Opus / Sonnet / Haiku indicative prices |

### Context budget (`token-budget.ts`)

| Export | Description |
|---|---|
| `estimateInputFootprint(systemPrompt, history)` | `{ systemChars, historyChars, approxInputTokens }` (~4 chars/token) |
| `estimateMessageChars(messages)` | Total char length of a message list |
| `truncateToolResult(result, maxChars?, limits?)` | Truncate oversized tool output |

### Aggregation (`chat-usage.ts`)

| Export | Description |
|---|---|
| `buildChatStreamUsagePayload(collector, approxContextInputTokens, rollingWindow?)` | Usage block for an SSE `done` event |

## Custom pricing

The default table is Anthropic. Plug your own provider:

```ts
const p = estimateUsd(1_000_000, 0, 0, "gpt-5", {
  models: { "gpt-5": { input: 1.25, output: 10, cacheRead: 0.125 } },
});
```

## Guiding principles

- **Zero runtime dependencies.** Pure TypeScript, works on Node, edge and browser bundles.
- **No global state.** `RollingUsageWindow` is an instance, not a module singleton.
- **Approximate, by design.** The ~4 chars/token heuristic is a cheap guardrail, not a tokenizer; the per-model prices are indicative and overridable.

## Status / guarantees

This is an **early extraction** (v0.1.0). It is *not* a stable API yet: names and
signatures may change until 1.0. No telemetry is ever sent anywhere — all state stays
in your process.

## License

MIT. Extracted from the `soli-agent` codebase by [@soli92](https://github.com/soli92).
