---
type: source
created: 2026-12-27
updated: 2026-12-27
sources:
  - raw/2026-12-27-repo-soli-frames.md
status: draft
---
# Soli Frames

> Visualizzatore dei contenuti HTML (report, guide, analisi) prodotti dalle factory dell'ecosistema.

## Summary

Soli Frames pubblica in un solo viewer i contenuti HTML prodotti da altre factory: la factory invia un evento a GitHub, un'automazione aggiunge il contenuto al manifest e apre una pull request, e al merge Vercel lo pubblica [^src: raw/2026-12-27-repo-soli-frames.md §Come funziona]. Al 2026-12-27 il manifest elenca 86 contenuti, quasi tutti report e guide Magic di [[wise-planeswalker]] [^src: raw/2026-12-27-repo-soli-frames.md §Contenuti].

## Stack

| Layer | Tecnologia |
|-------|------------|
| Viewer | HTML, CSS e JavaScript statici |
| Adapter | Node, da riga di comando |
| Automazione | GitHub Actions (`repository_dispatch`) |
| Test | Playwright, axe-playwright |
| Hosting | Vercel |

[^src: raw/2026-12-27-repo-soli-frames.md §Stack]

## Key integrations

- **[[wise-planeswalker]]** — fonte di quasi tutti i contenuti [^src: raw/2026-12-27-repo-soli-frames.md §Contenuti].
- **[[soli-multi-agents-factory]]** — alcune analisi della factory sono pubblicate qui [^src: raw/2026-12-27-repo-soli-frames.md §Contenuti].
- **[[vercel]]** — pubblicazione al merge su `main` [^src: raw/2026-12-27-repo-soli-frames.md §Come funziona].

## Commands

| Comando | Scopo |
|---------|-------|
| `npm run adapter` | Esegue l'adapter dei contenuti |
| `npm run vercel-build` | Build usata da vercel |

[^src: raw/2026-12-27-repo-soli-frames.md §Comandi]

## Connections

- Related: [[cross-repo-webhooks]] — altro caso di eventi GitHub fra repository.

## Open questions

- `AGENTS.md` del repository è rimasto alla fase di pianificazione: va riallineato al codice esistente.
