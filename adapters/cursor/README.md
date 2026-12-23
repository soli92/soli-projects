# Cursor Adapter — `.cursor/`

Cursor adapter (≥0.45) for the `llm-wiki++` pattern v2.13+. Maturity: **full**.

## Cursor constructs used

| Pattern construct | Cursor construct | File path |
|---|---|---|
| Specialized agent (PATTERN §2) | `.cursor/rules/*.mdc` with frontmatter `description` + `globs` | `.cursor/rules/<name>.mdc` |
| Skill / procedure (PATTERN v2.3) | `.cursor/rules/skills/*.mdc` | `.cursor/rules/skills/<name>.mdc` |
| Slash command | `.cursor/commands/*.md` | `.cursor/commands/<name>.md` |
| File read | `@<file>` (mention) or built-in Read | inline |
| File write | Edit/Apply (Cursor agent mode) | inline |
| Shell | Embedded terminal (Cursor agent mode) | inline |
| Sub-agent fan-out | Compose agent (partial) or sequential rules | manual |

## How to scaffold

### Via meta-prompt seed v2.13 (automatic)

At bootstrap, choose `cursor` among the adapters to install. The `bootstrap-multiadapter-protocol`:

1. Reads this `manifest.yaml`.
2. For each template in `templates/`, applies the condition (e.g. `routing.be == agent`).
3. Generates the `.mdc` file by translating the corresponding `.claude/<corresponding>.md` using the
   `mappings:` mappings (replaces tool names, reference paths, frontmatter format).
4. Writes the resulting structure to `<factory>/.cursor/`.

### Manual

1. Recursively copy `adapters/cursor/templates/` → `<factory>/.cursor/`.
2. For each `.mdc` file, replace `{{...}}` placeholders with your factory values
   (e.g. `{{topology}}`, `{{code_paths}}`).
3. Remove non-applicable files (e.g. `be-dev.mdc` if `routing.be == human`).

## Limitations

- **Parallel sub-agent fan-out**: Cursor does not support `Agent(subagent_type=…)` like
  Claude Code. The `wiki-keeper-worker` for parallel ingest (N ≥ 3 raw) is emulated as
  manual sequential invocation by the user. Compose agent (parallel multi-action) can
  partially emulate this.
- **Scheduler wave plan (§18)**: presented in chat for user confirmation; Cursor executes
  sequentially by default. For real parallelism, the user opens N Cursor tabs.
- **Multi-tool-call in a single response**: not supported. Atomic operations
  work; batch operations are sequential.

## Coexistence with `.claude/`

If the factory has both `.claude/` and `.cursor/` (multi-adapter):
- Cursor rules read the same `wiki/`, `management/`, `raw/`, `memory/`, etc.
- The inviolable §7 rules are enforced the same way (single-committer, append-only, etc.).
- The user chooses which adapter to use for the current session.
- If invoked concurrently, it is their responsibility to serialize (R.A3).

## Cursor frontmatter convention

```mdc
---
description: <when to activate the rule>
globs: <file patterns that trigger the rule, comma-separated>
alwaysApply: false
---
```

For high-activation roles (orchestrator, wiki-keeper), use
`description: "Always relevant — orchestration / wiki maintenance"` + `globs: "**/*"`.

For specialized roles (be-dev, qa-dev), use
`globs: "<code_path>/**/*"` + `description: "Triggers on code path changes"`.

## Tool conversion table (extended)

See [`adapters/README.md`](../README.md#tool-conversion-table) for the full table.
