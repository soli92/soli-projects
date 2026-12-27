---
type: source
created: 2026-12-27
updated: 2026-12-27
sources:
  - raw/2026-12-27-repo-serata-magic.md
status: draft
---
# Serata Magic (Magic Night)

> App per organizzare le serate Magic: The Gathering con gli amici: sondaggio, programma, spese, chat.

## Summary

Serata Magic, che agli utenti si presenta come **Magic Night**, serve a organizzare le serate Magic: ogni serata ha un'intervista agli invitati su date, formati, bracket, budget e logistica, e le risposte suggeriscono i parametri che l'organizzatore poi fissa [^src: raw/2026-12-27-repo-serata-magic.md §Funzionalità]. Ogni serata ha anche programma, spese con saldi e chat [^src: raw/2026-12-27-repo-serata-magic.md §Funzionalità]. L'app nasce da [[bachelor-party-claudiano]], riscritta attorno a un sondaggio [^src: raw/2026-12-27-repo-serata-magic.md §Identità].

## Stack

| Layer | Tecnologia |
|-------|------------|
| UI | React 18 + Vite 8, PWA |
| Design system | `@soli92/solids` ^4.3.3 |
| Backend | Supabase (database, accesso, Realtime, Edge Function) |
| Test | Vitest, Playwright, axe-core |
| Hosting | Vercel |

[^src: raw/2026-12-27-repo-serata-magic.md §Stack]

## Key integrations

- **[[solids]]** — stile e temi chiaro e scuro [^src: raw/2026-12-27-repo-serata-magic.md §Stack].
- **[[supabase]]** — dati, accesso con Google, aggiornamento in tempo reale e notifiche [^src: raw/2026-12-27-repo-serata-magic.md §Stack].
- **[[vercel]]** — pubblicazione [^src: raw/2026-12-27-repo-serata-magic.md §Stack].
- **[[wise-planeswalker]]** — il suo kanban traccia il lavoro sull'app nell'epica EP-033 [^src: raw/2026-12-27-repo-serata-magic.md §Pianificazione].

## Commands

| Comando | Scopo |
|---------|-------|
| `npm run dev` | Sviluppo |
| `npm test` | Test unitari |
| `npm run test:e2e` | Test nel browser |
| `npm run build` | Build di produzione |

[^src: raw/2026-12-27-repo-serata-magic.md §Comandi]

## Connections

- Related: [[bachelor-party-claudiano]] — app da cui deriva.
- Related: [[pwa-patterns]] — installazione e notifiche.
- Related: [[supabase-integration]] — uso di Supabase nell'ecosistema.

## Open questions

- Il progetto Supabase è dedicato o condiviso con altre app? La fonte non lo dice.
