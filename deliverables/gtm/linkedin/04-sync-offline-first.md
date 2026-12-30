---
type: deliverable
task: TSK-071
epic: EP-008
created: 2026-12-30
status: draft
---

# Post LinkedIn #4 — Sync offline-first senza perdere una modifica

## Hook

> Un evento invalido non deve buttare all'aria un intero batch di modifiche sincronizzate. Sembra ovvio. Non lo è.

## Corpo

Nella sync di un'app mobile offline-first (`koollector`) avevo tre problemi classici:

1. **Perdita di modifiche** — se un evento fallisce, non devono sparire anche quelli già validati.
2. **Cursori che saltano** — ordinare un cursore come testo (`"10" < "9"`) faceva saltare righe oltre la pagina.
3. **Scritture concorrenti** — più dispositivi che scrivono insieme dovevano apparire in ordine.

Le tre soluzioni, tutte testate:

- **SAVEPOINT per evento** — ogni evento è un SAVEPOINT dentro la transazione: un evento invalido fa rollback solo di sé stesso, non dell'intero gruppo.
- **`pg_advisory_xact_lock`** — un lock transazionale mette in coda le scritture, così i cursori diventano visibili in ordine anche con scritture simultanee.
- **Cursore per collezione** — ogni collezione tiene il proprio cursore e scarica *tutte* le pagine: una collezione aggiunta dopo riceve comunque lo storico completo.

Il principio dietro: **la sincronizzazione è una macchina a stati, non un fire-and-forget**. Modellarla come tale elimina una classe intera di bug sporadici (quelli "che succedono solo da un cliente, una volta al mese").

## CTA

Chi di voi ha lottato con sync offline-first (IndexedDB, cursor, conflitti)? Qual è stato il bug più subdolo che avete trovato?

#OfflineFirst #Sync #PostgreSQL #MobileDev
