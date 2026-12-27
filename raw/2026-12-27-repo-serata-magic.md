---
source_path: https://github.com/soli92/serata-magic
source_type: repo
git_branch: main
git_commit: e0de07c
extracted_at: 2026-12-27T00:00:00Z
extractor: manual@1.0.0
---

# Specifiche estratte: serata-magic

> Sintesi del README e dei file di configurazione al commit `e0de07c`. Il repository è privato e questa wiki è pubblica: indirizzi, dettagli di sicurezza e dati personali sono omessi.

## Identità

- **Nome dell'app**: Magic Night (repository `serata-magic`)
- **Descrizione**: app per organizzare le serate Magic: The Gathering con gli amici.
- **Origine**: nata da `bachelor-party-claudiano`, riscritta attorno a un sondaggio.
- **Ultimo commit letto**: 2026-12-27.

## Funzionalità

- Ogni serata ha la sua intervista agli invitati: date candidate, formati, bracket Commander, budget, logistica.
- Le risposte suggeriscono i parametri della serata (data, fascia oraria, formato, bracket, luogo); l'organizzatore li fissa dai risultati.
- Ogni serata ha il suo programma, le sue spese con i saldi e la sua chat.
- Accesso con Google e inviti con link e QR.
- Notifiche push per nuova serata, data fissata, promemoria e messaggi della chat; su iPhone e iPad solo con l'app aggiunta alla schermata Home.
- Senza configurazione Supabase l'app parte in modalità locale e nulla viene condiviso.

## Stack

- JavaScript, React 18, Vite 8, PWA con `vite-plugin-pwa`.
- `@soli92/solids` ^4.3.3 per lo stile, con temi chiaro e scuro.
- Supabase: database, accesso, Realtime, Edge Function per le notifiche.
- Test: Vitest, Playwright, axe-core.
- Pubblicazione su Vercel.

## Pianificazione

- Il lavoro è tracciato nel kanban di `wise-planeswalker`, epica EP-033.

## Comandi

- `npm run dev`: sviluppo.
- `npm test`: test unitari.
- `npm run test:e2e`: test nel browser.
- `npm run build`: build di produzione.
