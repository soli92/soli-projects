---
source_path: https://github.com/soli92/soli-frames
source_type: repo
git_branch: main
git_commit: 4d8278c
extracted_at: 2026-12-27T00:00:00Z
extractor: manual@1.0.0
---

# Specifiche estratte: soli-frames

> Sintesi del README e dei file di configurazione al commit `4d8278c`. Il repository è privato e questa wiki è pubblica: indirizzi, dettagli di sicurezza e dati personali sono omessi.

## Identità

- **Nome**: soli-frames
- **Descrizione**: "Runtime content viewer", visualizzatore di contenuti HTML.
- **Ultimo commit letto**: 2026-12-24.
- `AGENTS.md` descrive ancora il prodotto come non implementato; oggi esistono `viewer/`, `src/adapter/` e `content/`.

## Come funziona

- Una factory esterna invia un `repository_dispatch` con slug, titolo e HTML.
- GitHub Actions esegue l'adapter, aggiunge il contenuto al manifest e apre una pull request.
- Al merge su `main` Vercel pubblica e il contenuto appare nel viewer.
- L'HTML può pesare al massimo 512 KB; lo slug deve essere unico nel manifest.
- Un contenuto può essere pubblicato o restare in bozza.

## Contenuti

- Il manifest elenca 86 contenuti, tutti pubblicati, al 2026-12-27.
- Quasi tutti sono report e guide Magic prodotti da `wise-planeswalker`; alcuni riguardano `soli-multi-agents-factory`.

## Stack

- Viewer statico in HTML, CSS e JavaScript (`viewer/`).
- Adapter da riga di comando in Node (`src/adapter/`).
- Test con Playwright e axe-playwright.
- Pubblicazione su Vercel; automazioni con GitHub Actions.

## Comandi

- `npm run adapter`: esegue l'adapter dei contenuti.
- `npm run vercel-build`: build usata da Vercel.
