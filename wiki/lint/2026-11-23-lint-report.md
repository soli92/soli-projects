---
type: lint-report
date: 2026-11-23
wiki_pages_scanned: 53
heal_eligible_count: 0
heal_eligible_categories: []
---
# Lint Report — 2026-11-23

> Health check di `wiki/` e `management/kanban/` (comando `/lint`). Read-only sugli artefatti:
> nessun auto-fix. I check coperti da script sono eseguiti e citati, non stimati.
> Dettaglio righe per riga: [`wiki/lint/2026-11-23-deterministic.md`](2026-11-23-deterministic.md).

## Totale

**7 ERROR, 19 WARNING, 7 INFO** (solo check deterministici eseguiti da script).

## Riepilogo per check

| Check | ERROR | WARNING | INFO |
|---|---|---|---|
| 1, 4, 4ag — Struttura wiki | 5 | 5 | 7 |
| 3, 4as, 4b — Integrità kanban | 2 | 0 | 0 |
| 4au — Roll-up di stato | 0 | 3 | 0 |
| 4ax — ignore sui submodule | 0 | 9 | 0 |
| 4ai — Integrità layer agenti | 0 | 2 | 0 |
| Tutti gli altri (4am, 4ar, 4aq, 4bb, 4bc, 4bd, 4be, 4bf/4bg, 4bh, 4bi, 4bj, 4bl, 4bk, 4g, 4aj/4bm, 4bn, 4bo, 4bp, 4j) | 0 | 0 | 0 |

## ERROR non meccanici (heal_eligible: false — nessuno in whitelist heal-protocol)

### Broken wikilink — `wiki/runbooks/content-share-setup.md` (check 1)

Il runbook referenzia 3 pagine wiki inesistenti (5 occorrenze totali):

| Wikilink | Path atteso (citato nel runbook) | Fuzzy best match | Ratio |
|---|---|---|---|
| `[[content-share-hub-pattern]]` | `wiki/concepts/content-share-hub-pattern.md` | `content-share-setup` | 0.73 |
| `[[soli-frames-integration]]` | `wiki/sources/soli-frames-integration.md` | `supabase-integration` | 0.70 |
| `[[soli-frames]]` | — | `soli-dome` | 0.70 |

Nessuno ≥ 0.90 → **non heal-eligible**. Fix suggerito (manuale): creare le 3 pagine
(ingest/promote delle fonti `soli-frames`) oppure de-linkare i riferimenti nel runbook.

### Broken wiki_page kanban (check 3)

| US | `wiki_page` referenziata | Stato |
|---|---|---|
| `management/kanban/EP-007-ux-ui-review-hardening/US-019-carico-cognitivo-affordance-stato/US-019.md` | `ux-ui-review-protocol` | pagina wiki inesistente |
| `management/kanban/EP-007-ux-ui-review-hardening/US-020-coerenza-navigazione-link-branding/US-020.md` | `ux-ui-review-protocol` | pagina wiki inesistente |

Fix suggerito: creare `wiki/concepts/ux-ui-review-protocol.md` o correggere il campo
`wiki_page:` dei due US.

## WARNING (igiene, mai heal-eligible)

- **Orphan (4)**: `wiki/gaps.md`, `wiki/runbooks/a11y-motion-guidelines.md`,
  `wiki/runbooks/content-share-setup.md`, `wiki/runbooks/semantic-drift-prerequisites.md`
  — non linkate da `wiki/index.md`.
- **Staleness**: `wiki/runbooks/a11y-motion-guidelines.md` — MISSING-DATE.
- **4ax — submodule senza `ignore` (9)**: ogni `projects-repos/*` in `.gitmodules` apre un
  processo a ogni `git status` del padre. Heal suggerito: `git config -f .gitmodules
  submodule.<path>.ignore dirty` (per ciascuno dei 9).
- **4au — roll-up di stato (3)**: `EP-007`, `EP-002`, `EP-001/US-002`.
- **4ai — integrità agenti (2)**: `release-manager.md` referenzia `/release` e
  `fleet-doctor.md` referenzia `/factory-upgrade` — comandi meta, non scaffoldati nelle derivate
  (atteso, falso positivo).

## Note

- Già risolti dai fix dell'upgrade 2.48: **4bp** (agenti senza `reparto:`) e **4aj/4bm**
  (`model:` fuori registro) — entrambi ora `OK`.
- **Fix post-lint (2026-11-23)**: risolti 4ax (submodule ignore), tutti i broken-link
  (de-link + pagina `ux-ui-review-protocol`), orphan (index aggiornato), staleness
  (frontmatter `a11y-motion-guidelines`), roll-up (US-002/EP-002/EP-007 → done),
  schema-coverage (`schema_local_keys`). Esito: **0 ERROR, 2 WARNING**.
- Gli ERROR residui sono **contenuto della wiki/kanban della derivata** (pagine mancanti),
  pre-esistenti all'upgrade; non riguardano il framework.
- Check non deterministici (2 citazioni, 4c–4f config, 4g scheduler, 4m risk, citation audit)
  restano a lettura e non sono inclusi in questo report.

