/**
 * Context budget heuristics: estimate input footprint and truncate oversized
 * tool results before they flood the context window.
 *
 * Token estimation uses a rough ~4 characters/token heuristic (Latin text). It is
 * intentionally approximate — a cheap pre-call guardrail, not a tokenizer.
 */

export interface ContentLike {
  content: string | unknown;
}

/** Sum the approximate character length of a chat/history message list. */
export function estimateMessageChars(messages: ContentLike[]): number {
  let n = 0;
  for (const m of messages) {
    if (typeof m.content === "string") n += m.content.length;
    else n += JSON.stringify(m.content).length;
  }
  return n;
}

export interface InputFootprint {
  systemChars: number;
  historyChars: number;
  approxInputTokens: number;
}

/**
 * Estimate the input footprint of (system prompt + history) using the ~4 char/token
 * heuristic. Useful to stay under a target context ceiling before every call.
 */
export function estimateInputFootprint(
  systemPrompt: string,
  history: ContentLike[],
): InputFootprint {
  const historyChars = estimateMessageChars(history);
  const systemChars = systemPrompt.length;
  const approxInputTokens = Math.ceil((systemChars + historyChars) / 4);
  return { systemChars, historyChars, approxInputTokens };
}

export interface BudgetLimits {
  /** Default max chars when no per-call override is given. */
  toolResultMaxChars?: number;
  /** Hard floor for any resolved limit. */
  minToolResultChars?: number;
  /** Hard ceiling for any resolved limit. */
  maxToolResultChars?: number;
}

const DEFAULTS = { default: 12_000, min: 800, max: 120_000 };

/**
 * Truncate a tool result to fit the context budget. Long logs or big lists would
 * otherwise fill the context on every turn. Returns the input unchanged if it fits.
 */
export function truncateToolResult(
  result: string,
  maxChars?: number,
  limits?: BudgetLimits,
): string {
  const min = limits?.minToolResultChars ?? DEFAULTS.min;
  const max = limits?.maxToolResultChars ?? DEFAULTS.max;
  const resolved =
    maxChars != null && Number.isFinite(maxChars)
      ? Math.min(max, Math.max(min, Math.floor(maxChars)))
      : (limits?.toolResultMaxChars ?? DEFAULTS.default);
  if (result.length <= resolved) return result;
  return (
    result.slice(0, resolved) +
    "\n\n[…output truncated for context budget. Raise the limit or request a more targeted response if you need the full text.]"
  );
}
