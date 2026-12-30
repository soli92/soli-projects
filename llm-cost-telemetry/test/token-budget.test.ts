import { describe, it, expect } from "vitest";
import {
  estimateInputFootprint,
  estimateMessageChars,
  truncateToolResult,
} from "../src/index.js";

describe("estimateMessageChars", () => {
  it("sums string and structured content", () => {
    const msgs = [
      { content: "hello" }, // 5
      { content: { parts: [1, 2, 3] } }, // JSON.stringify length
    ];
    expect(estimateMessageChars(msgs)).toBe(5 + JSON.stringify({ parts: [1, 2, 3] }).length);
  });
});

describe("estimateInputFootprint", () => {
  it("uses the ~4 chars/token heuristic", () => {
    const fp = estimateInputFootprint("aaaa", [{ content: "bbbbbbbb" }]);
    // system 4 + history 8 = 12 chars → 3 tokens
    expect(fp.systemChars).toBe(4);
    expect(fp.historyChars).toBe(8);
    expect(fp.approxInputTokens).toBe(3);
  });
});

describe("truncateToolResult", () => {
  it("returns short results unchanged", () => {
    expect(truncateToolResult("short", 100)).toBe("short");
  });

  it("truncates long results with a trailing note", () => {
    const note =
      "\n\n[…output truncated for context budget. Raise the limit or request a more targeted response if you need the full text.]";
    const out = truncateToolResult("x".repeat(2000), 1000);
    expect(out.length).toBe(1000 + note.length);
    expect(out.startsWith("x".repeat(1000))).toBe(true);
  });

  it("clamps an out-of-range override to the min bound", () => {
    const note =
      "\n\n[…output truncated for context budget. Raise the limit or request a more targeted response if you need the full text.]";
    const out = truncateToolResult("x".repeat(2000), 1);
    expect(out.length).toBe(800 + note.length); // clamped to min (800)
  });
});
