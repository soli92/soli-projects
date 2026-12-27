---
type: source
created: 2026-12-27
updated: 2026-12-27
sources:
  - raw/2026-12-27-repo-soli-pc-factory.md
status: draft
---
# Soli PC Factory

> Factory llm-wiki++ per gestire il PC personale (CachyOS).

## Summary

Soli PC Factory applica il pattern di [[soli-multi-agents-factory]] alla gestione della macchina personale con CachyOS; è nata il 2026-08-09 dalla v2.37 ed è arrivata alla v2.51 l'11 dicembre 2026 [^src: raw/2026-12-27-repo-soli-pc-factory.md §Identità]. Ha adapter per Claude Code, Cursor, Cline e GitHub Copilot, e la cartella del codice è ancora vuota [^src: raw/2026-12-27-repo-soli-pc-factory.md §Setup].

## Stack

| Layer | Tecnologia |
|-------|------------|
| Pattern | llm-wiki++ v2.51 |
| Topologia | `full-stack-agents` |
| Adapter | Claude Code, Cursor, Cline, GitHub Copilot |

[^src: raw/2026-12-27-repo-soli-pc-factory.md §Setup]

## Key integrations

- **[[soli-multi-agents-factory]]** — origine del pattern e degli aggiornamenti [^src: raw/2026-12-27-repo-soli-pc-factory.md §Identità].

## Contenuti riservati

Inventari, configurazioni e identificativi delle macchine restano nel repository privato e non sono riportati in questa wiki, che è pubblica [^src: raw/2026-12-27-repo-soli-pc-factory.md §Nota di estrazione].

## Connections

- Related: [[soli-multi-agents-factory]] — meta-framework di origine.

## Open questions

- Il README del repository indica la v2.48, mentre l'ultimo commit porta la v2.51: va riallineato.
