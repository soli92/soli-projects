---
skill: lint-checks-index
part_of: lint-checks (modular)
description: "Indice delle check-family del sistema modulare lint-checks"
---

# Lint Checks — Indice Modulare

> Questo file è l'indice del sistema modulare lint-checks. Per retrocompatibilità, il punto
> di ingresso canonico resta `.claude/skills/lint-checks.md`. Questo indice elenca tutte le
> check-family disponibili e i check che contengono.

Il wiki-lint carica tutti i moduli pertinenti. I file check-family sono autonomi e possono
essere caricati indipendentemente per contesti specializzati.

---

## Registry Check-Family

| File | Check inclusi | Severità principale | Righe |
|---|---|---|---|
| `lint-checks-wiki-structure.md` | Check 1, Check 4 base, 4ag, 4af | ERROR/WARNING/INFO | ~90 |
| `lint-checks-kanban.md` | Check 3, 4g, 4b, 4m | ERROR/WARNING | ~83 |
| `lint-checks-citation.md` | Check 2, Citation audit, Heal-eligible, Output report, Log entry | WARNING | ~86 |
| `lint-checks-config.md` | 4c, 4d, 4e, 4f, 4ah, 4ak | ERROR/WARNING | ~178 |
| `lint-checks-governance.md` | 4v, 4w, 4x + Validation Schema header, 4al, 4am | ERROR/WARNING | ~350 |
| `lint-checks-fe-quality.md` | 4n, 4o, 4p, 4ac, 4y | WARNING | ~396 |
| `lint-checks-oracle-analytics.md` | 4z, 4q, 4r | ERROR/WARNING | ~206 |
| `lint-checks-compression.md` | 4s, 4u, 4aa, 4ab, 4ab-bis | WARNING | ~288 |
| `lint-checks-agent-qa.md` | 4ad, 4ae, 4ai, 4aj | ERROR/WARNING | ~267 |

---

## Stato split

- [x] `lint-checks-wiki-structure.md` — creato (TSK-435)
- [x] `lint-checks-kanban.md` — creato (TSK-435)
- [x] `lint-checks-citation.md` — creato (TSK-436)
- [x] `lint-checks-config.md` — creato (TSK-436)
- [x] `lint-checks-governance.md` — creato (TSK-436, include 4al EP-049 + 4am EP-052)
- [x] `lint-checks-fe-quality.md` — creato (TSK-436)
- [x] `lint-checks-oracle-analytics.md` — creato (TSK-436)
- [x] `lint-checks-compression.md` — creato (TSK-436)
- [x] `lint-checks-agent-qa.md` — creato (TSK-436)

---

## Riferimenti

- Piano modularizzazione: `design_&_architecture/lint-checks-modularization-plan.md`
- File principale (entry point): `.claude/skills/lint-checks.md`
- TSK-434 (piano), TSK-435 (split parte 1), TSK-436 (split parte 2), TSK-437 (aggiornamento wiki-lint)
