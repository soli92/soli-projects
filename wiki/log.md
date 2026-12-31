---
type: log
created: 2026-05-25
---
# Wiki Log

> Append-only. Ogni ingest, lint, heal, promote, query persistita appende qui.

## 2026-05-25 — Bootstrap
- Creato: wiki/index.md, wiki/log.md, wiki/gaps.md
- Topologia: plan-only (knowledge base cross-progetto)
- Pattern version: 2.11 (da soli-multi-agents-factory)
- Adapter: .cursor/ (Cursor IDE)
- Note: primo scaffolding della KB centralizzata per i 16 repository soli92.

## 2026-05-25 — Ingest batch: source pages + concept pages + entity pages
- Created (sources): wiki/sources/llm-wiki-template.md, wiki/sources/soli-obsidian-vault.md, wiki/sources/soli-multi-agents-factory.md
- Created (concepts): wiki/concepts/design-system-solids.md, wiki/concepts/rag-pipeline.md, wiki/concepts/deployment-patterns.md, wiki/concepts/supabase-integration.md, wiki/concepts/cross-repo-webhooks.md, wiki/concepts/pwa-patterns.md
- Created (entities): wiki/entities/vercel.md, wiki/entities/supabase.md, wiki/entities/anthropic-claude.md
- Updated: wiki/index.md (aggiunta navigazione per tutte le nuove pagine)
- Contradictions: none
- Notes: primo ingest strutturato della KB. Pagine source per i 3 repo rimanenti (llm-wiki-template, soli-obsidian-vault, soli-multi-agents-factory). 6 concept pages cross-cutting (design system, RAG, deploy, Supabase, webhooks, PWA). 3 entity pages (Vercel, Supabase, Anthropic Claude). Tutte le pagine hanno citazioni tracciate a raw/. Concetti non promossi a pagina propria: Obsidian (solo editor, non un concetto architetturale), Git submodule strategy (menzionata in soli-projects ma non ancora operativa), Generative UI (specifico di soli-prof, non cross-cutting).

## 2026-05-25 — Ingest: bachelor-party-claudiano, casa-mia-fe, casa-mia-be, soli-dm-fe, soli-dm-be
- Created: wiki/sources/bachelor-party-claudiano.md, wiki/sources/casa-mia-fe.md, wiki/sources/casa-mia-be.md, wiki/sources/soli-dm-fe.md, wiki/sources/soli-dm-be.md
- Updated: wiki/log.md
- Contradictions: nessuna
- Notes: primo batch ingest da raw/ — 5 repository (app eventi, casa, D&D). Wikilink incrociati tra source page (es. casa-mia-fe ↔ casa-mia-be, soli-dm-fe ↔ soli-dm-be). Pattern comuni evidenziati: SoliDS condiviso, integrazione Soli Prof RAG, Supabase come persistenza.

## 2026-05-25 — Ingest: soli-agent-agents.md, soli-prof-agents.md, soli-projects-agents.md, soli-platform-agents.md
- Created: wiki/sources/soli-agent.md, wiki/sources/soli-prof.md, wiki/sources/soli-projects.md, wiki/sources/soli-platform.md
- Updated: wiki/index.md, wiki/log.md
- Contradictions: nessuna
- Note: primo batch di source page (4 su 16 repo). Ogni pagina documenta stack, integrazioni chiave, comandi e file principali. Wikilink cross-repo inseriti dove le integrazioni sono esplicite nella sorgente.

## 2026-05-25 — Ingest: solids-agents.md, koollector-agents.md, soli-dome-agents.md, pippify-agents.md
- Created: wiki/sources/solids.md, wiki/sources/koollector.md, wiki/sources/soli-dome.md, wiki/sources/pippify.md
- Updated: wiki/log.md
- Contradictions: nessuna
- Notes: prima ingest batch di 4 sorgenti AGENTS.md. Tutti i repo hanno integrazione Soli Prof (webhook push per re-ingest HMAC). SoliDS è consumer trasversale (usato da soli-dome, pippify, e molti altri). Koollector non dichiara dipendenza esplicita da SoliDS nel suo AGENTS.md.

## 2026-05-25 — PM update: governance collaborazioni esterne post-ingest agentic-value-investor-application
- Updated: management/kanban/EP-002-knowledge-base-centralizzata/EP-002.md (scope 17 repo, policy read-only collaborazioni, rischio sync manuale)
- Updated: management/kanban/EP-003-rag-ai-intelligence/US-008-estensione-corpus-indicizzati/US-008.md (esclusione CORPUS_REPOS per repo esterni, perimetro RAG solo soli92)
- Updated: management/kanban/EP-004-infrastruttura-ci-cd/US-010-standardizzazione-workflow-ci/US-010.md (pattern CI come riferimento lettura, no push template verso esterni)
- Updated: management/roadmap.md (conteggi, policy governance collaborazioni esterne)
- Updated: wiki/index.md (nota collaborazioni read-only)
- Contradictions: nessuna
- Notes: primo aggiornamento PM post-ingest di un repo non soli92-owned. Nessuna nuova epica necessaria: i 6 temi cross-cutting restano validi. Vincolo chiave: flusso read-only (ingest KB + tracking kanban, zero scrittura verso il repo esterno).

## 2026-05-25 — Ingest: agentic-value-investor-application (collaborazione marcociullo86)
- Created (raw): raw/agentic-value-investor-application-readme.md
- Created (source): wiki/sources/agentic-value-investor-application.md
- Updated: wiki/index.md (17o progetto, conteggi aggiornati: 47 raw, 26 wiki pages)
- Updated: wiki/concepts/deployment-patterns.md (Docker multi-stage, Testcontainers, OpenAPI contract, Gradle+npm dual build)
- Updated: wiki/entities/anthropic-claude.md (Claude Opus 4.7 per value investing bot + Gemini)
- Updated: wiki/sources/soli-multi-agents-factory.md (cross-ref: consumer v2.8 full-stack-agents)
- Updated: raw/.extraction-manifest.json (nuova entry manual-sync)
- Contradictions: nessuna
- Notes: primo repo non soli92-owned nella KB (collaborazione con marcociullo86). Concetti non promossi a pagina propria: Value Investing/Buffett-Munger (dominio specifico, non cross-cutting tech), LangGraph (un solo progetto), SEC EDGAR/FMP API (data source finanziari), Kotlin/Spring Boot (stack specifico), Testcontainers (pattern CI locale).

## 2026-05-25 — Plan: ciclo PM → L3 management + L4 architecture
- Operazione: Plan (L2 → L3) + Design (L3 → L4)
- Ruoli: PM (product-manager) + Arch (lead-architect)
- Created (epiche):
  - management/kanban/EP-001-consolidamento-design-system/EP-001.md
  - management/kanban/EP-002-knowledge-base-centralizzata/EP-002.md
  - management/kanban/EP-003-rag-ai-intelligence/EP-003.md
  - management/kanban/EP-004-infrastruttura-ci-cd/EP-004.md
  - management/kanban/EP-005-supabase-schema-auth-realtime/EP-005.md
  - management/kanban/EP-006-pwa-cross-device/EP-006.md
- Created (user stories): US-001 … US-018 (18 storie, 3 per epica)
- Created (task): TSK-001 … TSK-054 (54 task, 3 per storia, consumer: human)
- Created (ADR):
  - design_&_architecture/decisions/ADR-001-solids-as-shared-design-system.md
  - design_&_architecture/decisions/ADR-002-supabase-shared-project-namespace.md
  - design_&_architecture/decisions/ADR-003-soli-projects-as-central-kb.md
  - design_&_architecture/decisions/ADR-004-rag-multi-corpus-rrf.md
  - design_&_architecture/decisions/ADR-005-deployment-multi-provider.md
- Updated: management/roadmap.md (piano derivato con priorità, stime, dipendenze)
- Contradictions: nessuna
- Notes: primo ciclo PM completo dalla wiki (25 source pages → 6 epiche cross-progetto). Topologia plan-only: tutti i task hanno consumer=human. Stima complessiva ~117h. Epiche derivate da 6 temi cross-cutting identificati nelle concept pages: design system, KB centralizzata, RAG pipeline, CI/CD, Supabase integration, PWA patterns.

## 2026-06-10 — Ingest: soli-boy-agents.md, soli-boy-readme.md
- Created (raw): raw/soli-boy-agents.md, raw/soli-boy-readme.md
- Created (source): wiki/sources/soli-boy.md
- Updated: raw/.extraction-manifest.json (nuova entry repo-sync soli-boy), wiki/index.md (18o progetto, conteggi aggiornati), wiki/log.md
- Contradictions: nessuna
- Notes: ingest del repo soli-boy (emulatore multipiattaforma GB/GBC/GBA + arcade, web/desktop/mobile). Unica integrazione cross-repo confermata dalle sorgenti: [[solids]] (`@soli92/solids` come design system della UI). soli-prof / CORPUS_REPOS / webhook RAG NON menzionati nelle sorgenti soli-boy → non asseriti (zero invenzione), tracciati come open question nella source page. Il repo è anch'esso una Agentic Factory llm-wiki++ (v2.19, adapter .claude/ + .cursor/).

## 2026-06-25 — EP-003 US-007/US-008: RAG performance analysis + corpus coverage audit
- Created: wiki/lint/rag-perf-analysis-2026-06-25.md, wiki/lint/corpus-coverage-audit-2026-06-25.md
- Updated: wiki/concepts/rag-pipeline.md (sezioni: Chunking Strategy & Optimization, Similarity Thresholds, Onboarding nuovi repo), wiki/concepts/cross-repo-webhooks.md (sezione: Stato webhook 2026-06-25)
- Kanban: TSK-019/020/021/023/024 → done; TSK-022 → in-progress; US-007/US-008 → in-progress
- Notes: TSK-021 audit ha confermato allineamento soglie similarityThresholdForContext (0.20) e similarityThresholdForSources (0.30) in tutta la pipeline (queryCorpus, queryCorpusHybrid, queryMultipleCorpora, route /api/rag/query). Asimmetria intenzionale documentata. TSK-022 audit ha identificato 4 repo in factory.config.yaml assenti da CORPUS_REPOS: soli-boy e soli-multi-agents-factory (raccomandati per aggiunta), llm-wiki-template e soli-obsidian-vault (esclusi). Incongruenza health-wand-and-fire (in CORPUS_REPOS, non in factory.config.yaml) documentata. Code update TSK-022 pending in soli-prof.

## 2026-06-26 — Ingest: wise-planeswalker
- Created: wiki/sources/wise-planeswalker.md
- Updated: wiki/index.md (19° progetto, conteggio 18→19, entry nella lista e nella tabella sources), factory.config.yaml (wise-planeswalker aggiunto a cross_project_repos)
- Notes: wise-planeswalker è una knowledge base MTG llm-wiki++ v2.23 (adapter .claude/). 3 raw sources → 13 wiki concept pages (panoramica, mana, zone, struttura turno, tipi carta, combattimento, ruota colori, formati, costruzione mazzo, pila/priorità/abilità, layer system, keyword, schede keyword). Submodule koollector in code_repos/. Nessun AGENTS.md/AI_LOG.md → non aggiunto a soli-prof CORPUS_REPOS. Open question: consumer della KB (RAG soli-prof? endpoint dedicato? CLI?).

## 2026-07-02 — Ingest repo-sync: wise-planeswalker
- Raw: `raw/2026-07-02-repo-wise-planeswalker.md` (repo-sync@2.12.0, 12/217 file sampled)
- Updated: `wiki/sources/wise-planeswalker.md` (stack corretto, kanban EP-001..005, architettura wiki aggiornata a 30 pagine, integrazione soli-projects submodule)
- Contradictions fixed: stack errato (shell/python/js → factory PATTERN v2.23 + koollector TypeScript)
- Gaps aperti: `wise-planeswalker-readme-stub` (basso), `wise-planeswalker-auth-stack-non-deciso` (alto — EP-001 gate prod)
- Notes: primo repo-sync del repo wise-planeswalker come factory derivata. Il submodule koollector non è inizializzato nel worktree soli-projects. 5 epiche in kanban (tutte in status ready), sprint-001 attivo, 10 US + 8 TSK.

## 2026-06-25 — EP-004 US-010/011/012: CI template + CI audit + runbooks deploy
- Created: wiki/runbooks/ci-template.md, wiki/runbooks/deploy-render.md, wiki/runbooks/deploy-oracle-arm.md, wiki/runbooks/uptime-monitoring.md, wiki/lint/ci-coverage-audit-2026-06-25.md
- Verified: wiki/runbooks/deploy-vercel.md (già completo — TSK-034 marcato done senza modifiche)
- Kanban: TSK-028/029/033/034/035/036 → done; US-010/011/012 → in-progress
- Notes: audit CI ispezionati 11 repo locali (soli-prof, soli-agent, solids, soli-platform, soli-dm-fe, soli-dm-be, casa-mia-be, pippify, soli-boy, soli-projects, soli-dm-be); 4 repo non verificabili localmente (soli-dome, koollector, bachelor-party-claudiano, casa-mia-fe). Gap critici: soli-dm-be e casa-mia-be senza CI gate. Nota: soli-boy usa actions@v6 anziché @v4 (divergenza da template standard).

## 2026-12-23 — Upgrade factory v2.42 → v2.52
- Updated: PATTERN.md (indice + 4 moduli), factory.config.yaml, .claude/, tools/, voice/, visual/, schemas/, AGENTS.md, README.md, CHANGELOG.md
- Notes: upgrade dal tag v2.52.0 del master, 0 conflitti, nuove capability spente; `.cursor/` non riallineato. Dettaglio in CHANGELOG.md

## 2026-12-23 — Allineamento adapter Cursor ai template v2.52
- Updated: .cursor/, adapters/cursor/, factory.config.yaml, AGENTS.md, CHANGELOG.md
- Notes: template del master verbatim (contratto Cursor 2.42); regole locali in `.cursor/rules/factory-contract.mdc`; skill migrate in `.cursor/rules/skills/`

## 2026-12-27 — Ingest: serata-magic, soli-frames, soli-os, soli-console, soli-pc-factory
- Created (raw): raw/2026-12-27-repo-serata-magic.md, raw/2026-12-27-repo-soli-frames.md, raw/2026-12-27-repo-soli-os.md, raw/2026-12-27-repo-soli-console.md, raw/2026-12-27-repo-soli-pc-factory.md
- Created (source): wiki/sources/serata-magic.md, wiki/sources/soli-frames.md, wiki/sources/soli-os.md, wiki/sources/soli-console.md, wiki/sources/soli-pc-factory.md
- Updated: raw/.extraction-manifest.json, wiki/index.md (19 → 24 progetti), wiki/purpose.md, factory.config.yaml (cross_project_repos)
- Contradictions: README di soli-pc-factory (v2.48) e AGENTS.md di soli-frames (prodotto non implementato) superati dal codice; segnalati nelle pagine
- Notes: i repository sono privati e questa wiki è pubblica, quindi le fonti sono sintesi senza indirizzi, dettagli di sicurezza e dati personali.

## 2026-12-30 — Sync raw/ dai repo (sync-docs)

- **Re-sync 17 repo standard** via `gh` CLI (AGENTS.md, AI_LOG.md, README.md → `raw/`): soli-agent, soli-prof, soli-projects, soli-platform, solids, Koollector, soli-dome, soli-boy, pippify, bachelor-party-claudiano, casa-mia-fe, casa-mia-be, soli-dm-fe, soli-dm-be, llm-wiki-template, soli-obsidian-vault, soli-multi-agents-factory
- **Preservati i 5 repo recenti** (serata-magic, soli-frames, soli-os, soli-console, soli-pc-factory — sync 2026-12-27) e wise-planeswalker/agentic-value-investor-application
- **6 repo privati recuperati** via `gh` CLI con token GitHub (soli-agent, soli-platform, pippify, bachelor-party-claudiano, soli-obsidian-vault, soli-multi-agents-factory)
- Updated: `raw/.extraction-manifest.json` (timestamp aggiornato a 2026-12-30)

## 2026-12-30 — EP-008: GTM — sprint planning + deliverable editoriali/offerta

- **Created (deliverable):** `deliverables/gtm/one-pager.md` (TSK-069), `deliverables/gtm/offerta-pilot-sow.md` (TSK-070), `deliverables/gtm/linkedin/01..05-*.md` (TSK-071), `deliverables/gtm/linkedin/calendario-e-template.md` (TSK-072)
- **Kanban:** TSK-069/070/071/072 → done; US-024 → in-progress (vendita bloccata da IP, deliverable presenti); US-025 → done
- **Sprint:** assegnati `sprint: 1|2|3` ai 17 TSK; creata `management/kanban/sprint.md` (3 ondate)
- **Notes:** deliverable human prodotti direttamente in repo (`deliverables/gtm/`). Il pricing (€18–35k pilot, €800–1500/giorno fractional, €2.5–5k setup self-host) è indicativo e vincolato alla chiusura IP (Q-001). Le 5 bozze LinkedIn sono state scritte basandosi sulle sfide reali del codice (closure git-verified, circuit breaker, RRF, sync offline-first, token accounting), senza svelare l'IP core di soli-platform.

- Notes: riallineamento git dopo divergenza (locale v2.48 vs remoto v2.52). Adottato v2.52 come base, riapplicato il sync raw/ sopra.

## 2026-12-30 — EP-008 US-023: estrazione OSS @soli92/llm-cost-telemetry

- **Created (code):** `llm-cost-telemetry/` — pacchetto npm standalone zero-dependency estratto da `soli-agent` (`lib/anthropic-usage.ts`, `lib/chat-usage.ts`, `lib/token-optimize.ts`)
- **Refactor:** rimossa la dipendenza interna `logAgentEvent` (osservabilità) resa iniettabile; ring buffer globale → classe `RollingUsageWindow` istanziabile
- **Validazione:** typecheck `tsc --noEmit` verde; test Vitest **19/19 passed** (`pricing`, `token-budget`, `chat-usage`)
- **Kanban:** TSK-067 → done; TSK-068 → in-progress (README+test fatti; `npm publish`/creazione repo = gate umano); US-023 → in-progress
- **Notes:** il publish resta bloccato dai gate umani (repo pubblico + NPM_TOKEN) e da Q-001 (IP). Il pacchetto è pronto per essere estratto in un repo dedicato con `git subtree split` o copia.

## 2026-12-30 — EP-008 US-023 chiusa: @soli92/llm-cost-telemetry pubblicato su npm

- **Pubblicato:** `@soli92/llm-cost-telemetry@1.0.0` su npm come `latest` (zero-dependency)
- **Repo:** `soli92/llm-cost-telemetry` — CI (typecheck+test+build) verde, semantic-release + workflow_dispatch
- **GitHub:** tag `v1.0.0` + GitHub Release creati
- **Kanban:** TSK-067/068 → done; US-023 → done (3/3 criteri)
- **Note:** iterazione su 3 token npm (primo `npm_...` 401, secondo valido ma senza bypass 2FA → 403 publish, terzo Automation con bypass → OK). Fix `release.yml`: rimosso `registry-url` da setup-node (conflitto `NPM_CONFIG_USERCONFIG` che causava `E401 whoami`). Residuo `0.0.0-stage` deprecato. Submodule aggiornato in soli-projects a `v1.0.0`.


## 2026-12-30 — EP-008 hardening (docs): runbook, HITL, compliance, bus factor

- **Created (deliverable):** `deliverables/gtm/hardening/runbook-deploy-isolato.md` (TSK-065), `human-in-the-loop-protocol.md` (TSK-073), `mappatura-compliance-soc2-euai.md` (TSK-075), `mitigazione-bus-factor.md` (TSK-077)
- **Kanban:** TSK-065/073/075/077 → done; US-022 → in-progress (runbook fatto, restano RBAC/tracing/segreti = code in repo esterni); US-026 → in-progress (HITL+compliance fatti, restano retry/load-test)
- **Notes:** i 4 task "docs" sono completabili qui; restano i task "code/qa" (TSK-063/064/066/074/076) che toccano repo esterni (soli-auth, soli-agent, soli-notification).

## 2026-12-31 — Allineamento dei submodule e del registro dei modelli

- **Submodule:** nove puntatori in `projects-repos/` portati alla `main` corrente dei rispettivi repository
- **Config:** `models.routing` in `factory.config.yaml` allineato ai modelli già dichiarati dagli agenti (Haiku 5.5, Sonnet 5.5, Opus 5.5)

## 2026-12-31 — EP-008 US-022: hardening code (soli-auth RBAC + soli-agent OTel)

- **TSK-063 (done):** `soli-platform` — RBAC a scope per API key M2M (`lib/api-key.ts` hash/lookup SHA-256, `scope.ts` middleware `requireApiKeyScope`, endpoint `/v1/api-keys/verify` scope `identity:read`). Test 11/11, typecheck verde. Commit `127b34e`.
- **TSK-064 (done):** `soli-agent` — forwarder OTLP/HTTP JSON opzionale (`lib/otel-forward.ts`, gated da `SOLI_OTEL_ENDPOINT`), `logAgentEvent` inoltra anche a OTel, metriche golden documentate. Test `otel-forward.test.ts` ok, typecheck verde. Commit `17b95e5`.
- **Submodule:** gitlink soli-platform → `127b34e`, soli-agent → `17b95e5`.
- **Kanban:** US-022 in-progress (3/3 criteri, resta TSK-066 code = segreti/rate-limit).
## 2026-12-31 — EP-008 US-022/US-026 chiuse: hardening codice completato

- **TSK-066 (done):** `soli-agent` — rate-limit per tenant (`lib/rate-limit-config.ts`, `checkRateLimit` usa `getRateLimit(userId)` con override JSON per tenant).
- **TSK-074 (done):** `soli-agent` — retry con backoff esponenziale + jitter (`lib/retry.ts`).
- **TSK-076 (done):** `deliverables/gtm/hardening/sla-load-test.md` — SLA target + metodo load test.
- **Submodule:** soli-agent → `a2dcf44`.
- **Kanban:** US-022 → done (4/4 task); US-026 → done (4/4 criteri). Restano solo US-021 (IP) e US-024 (offerta, vendita gated da IP).