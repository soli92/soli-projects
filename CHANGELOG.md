# CHANGELOG — soli-projects

Formato: [Keep a Changelog](https://keepachangelog.com/) — sezioni per versione PATTERN target.

## [v2.52.0] — 2026-12-23

Upgrade v2.42 → v2.52 con `tools/factory-upgrade-apply.py` del master (sorgente: tag `v2.52.0`).
Nessun conflitto; tutte le nuove capability restano spente.

### Added

- 1357 file della factory, fra cui l'adapter `.claude/` completo, la plancia (`visual/`), `schemas/`,
  `vendor/` e nuovi strumenti in `tools/`.
- `adapters/claude/` e registrazione dell'adapter `claude` in `factory.config.yaml`.

### Changed

- `PATTERN.md` diviso in indice + 4 moduli `PATTERN-*.md`; 125 file mai personalizzati aggiornati al master.
- `factory.config.yaml`: `pattern_version` 2.52, nuovi blocchi a flag spento, valori esistenti invariati.
- `tsconfig.json` ed `eslint.config.mjs` escludono `visual/web` (ESLint: tutto `visual/`) e
  `tools/migration/test`, che rompevano type-check, lint e build dell'hub.
- `.gitignore`: voci del master ed eccezione per il bundle `visual/static/dist/`.

### Removed

- `voice/wake_word_samples/` non è più versionata: i campioni sono locali di ogni macchina (gitignored).

### Notes

- Adapter Cursor riallineato ai template del master v2.52 (contratto Cursor 2.42): 124 file nuovi,
  36 aggiornati; skill spostate da `.cursor/skills/` a `.cursor/rules/skills/`. Le regole locali sono
  raccolte in `.cursor/rules/factory-contract.mdc`; 6 skill senza template restano al testo precedente.
- Hook di Claude Code in `.claude/settings.json`: token ledger, raccolta token a fine sessione, eventi dei
  sub-agent (flag `analytics.{token_ledger,dogfooding,subagent_hook}` accesi). Dati solo locali, in
  `analytics/events/` (gitignored). `/session-start` automatico registrato ma spento. Non ripresi dal master:
  hook `suggest-next.py` (non riceve il comando eseguito) e blocco `env` (forza il modello dei sub-agent).

## [v2.42.0] — 2026-09-08

Upgrade cumulativo v2.33 → v2.42 applicato tramite `factory-upgrade-protocol` (additivo puro,
non distruttivo, tutti i nuovi flag `enabled: false` di default).

### Added — 9 delta cumulativi

- **v2.28 Voice Channel Layer (EP-041)** — modulo Python `voice/` esterno (STT/TTS/VAD/AEC,
  state machine 5 stati, wake word). Skill `wiki-search-protocol` + comando `/wiki-search`.
- **v2.29 Hybrid Wiki Search (EP-042)** — ricerca semantica vector+FTS+RRF su `wiki/`.
- **v2.30 Temporal Generative Time Model (EP-043)** — skill `temporal-estimate-protocol`
  + comando `/sprint-progress` (burndown sprint).
- **v2.37 Code Intelligence Stack (EP-054)** — L1 ctags + L2 tree-sitter/nomic-embed/LanceDB
  + L3 graphify. `tools/code-intelligence/` + comando `/code-search`.
- **v2.38 Wiki Keeper 2.0 (EP-055/EP-056)** — semantic sweep + purpose-aware validation.
  Skill `sweep-reviews-protocol` + comando `/sweep-reviews`.
- **v2.39 Ponytail Decision Ladder + MCP (EP-057/EP-058)** — YAGNI gate a 7 livelli
  (skill/commands `ponytail-review`/`ponytail-audit`) + adapter MCP read-only (`adapters/mcp/`).
- **v2.40 Backport delta portale-servizi-factory (EP-059)** — agente `release-manager`,
  skill `tpm-reconcile` / `deep-functional-probe` / `release-protocol`,
  tool `tools/analytics/statusline-ledger.py`.
- **v2.41 Fleet Health / Refactor Skill Layer (EP-060)** — agente `fleet-doctor`, skill
  `refactor-agent-skills` + `references/refactor/*`, comando `/refactor`, `tools/refactor/`,
  runbook `wiki/runbooks/skill-hygiene.md`. PATTERN §36.
- **v2.42 Session Agentic Analyser (EP-061) + Harvest walker fan-in (EP-062)** — skill
  `session-analysis-protocol` + comando `/session-analysis`, `tools/session-analysis/`,
  test contract `tests/test_harvest_contract.py` + `tests/test_session_analysis_e2e.py`,
  fixtures `tests/fixtures/transcripts/`, wiki concept + runbook handoff, meta-prompt
  `meta-prompts/v2-42/factory-bootstrap.md`. PATTERN §37.

### Changed

- `factory.config.yaml#pattern_version`: `2.33` → `2.42`.
- Nuovi blocchi config additivi (tutti `enabled: false`): `voice_channel`, `code_intelligence`,
  `wiki_purpose`, `wiki_sweep`, `ponytail`, `mcp_server`, `refactor_agent_skills`,
  `session_analysis`, `analytics.sprint_progress`.
- `PATTERN.md` esteso con §32..§37 verbatim dal master.
- Nuovo file `tools/analytics/harvest-session-tokens.py` (v2.42 EP-062 walker fan-in fix).
  Versione custom preesistente `.claude/tools/analytics/harvest-session-tokens.py` intatta;
  bugfix disponibile side-by-side come `.v2-42.new` (adozione a discrezione del maintainer).

### Preserved

- Nessun file preesistente sovrascritto (`wiki/purpose.md`, `factory.config.yaml` custom,
  tutti i blocchi config già presenti come `wiki_search`, `temporal`, `capability_formativa`
  restano invariati).
- Backward compat totale a flag spento: la factory si comporta identica a v2.33.

### Notes

- Adapter `.cursor/` (registro corrente) non toccato. I nuovi file `.claude/{agents,skills,commands}/`
  costituiscono un secondo adapter latente utilizzabile in parallelo se l'utente decide
  di attivarlo (nessun conflitto con Cursor).
- Gate release v2.42.0 non applicabile (factory derivata, non meta-framework).
