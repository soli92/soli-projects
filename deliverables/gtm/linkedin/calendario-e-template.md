---
type: deliverable
task: TSK-072
epic: EP-008
created: 2026-12-30
status: draft
---

# Calendario Editoriale + Template — TSK-072

## Calendario (1 contenuto / settimana, 5 settimane)

| Settimana | Post | Tema tecnico | Fonte nel codice |
|---|---|---|---|
| 1 | #1 | "Done" è derivato, non scelto | `soli-multi-agents-factory` — closure via git, citazioni |
| 2 | #2 | Routing multi-provider + circuit breaker | `soli-agent` — `router.ts`, `provider_failures` Redis |
| 3 | #3 | RAG multi-corpus + RRF | `soli-prof` — `queryMultipleCorpora`, `RRF_K=60` |
| 4 | #4 | Sync offline-first (SAVEPOINT/advisory lock) | `koollector` — `pushEvents`, `pullChanges` |
| 5 | #5 | Contabilità token pre-chiamata | `soli-agent` — `anthropic-usage.ts`, `chat-usage.ts` |

### Regole di pubblicazione

- **Giorno consigliato:** martedì/mercoledì, ore 08:00–09:00 (fascia tecnica B2B).
- **Un contenuto → un tema.** Niente "post ombrello".
- **Sempre un numero o un frammento di codice** a sostegno.
- **Mai rivelare** i dettagli di `soli-platform` (asset più vendibile/copiabile), né l'identità di un cliente.
- **CTA** ogni volta: una domanda concreta al lettore (non "seguimi").
- **Rispondi ai primi commenti** entro 2 ore: è lì che si costruisce il thread e l'engagement organico.

## Template riusabile

```markdown
# [Hook: una frase che stacca, o una presa di posizione controintuitiva]

## Corpo (3–5 righe per sezione)

Contesto → problema → cosa ho provato → cosa funziona → **numero/codice**.

1. **Contesto** — perché il problema è reale nel tuo lavoro.
2. **Problema** — il dolore tecnico concreto.
3. **Soluzione** — cosa hai costruito (senza svelare IP core).
4. **Prova** — il numero o lo snippet che dimostra il punto.

## CTA

[Domanda concreta al lettore, che inviti a rispondere nei commenti.]

#hashtag1 #hashtag2 #hashtag3
```

### Checklist pre-pubblicazione

- [ ] Il punto è espresso in ≤ 150 parole totali (LinkedIn premia la densità).
- [ ] C'è almeno un numero misurabile o uno snippet verificabile.
- [ ] Nessun riferimento a IP core o clienti.
- [ ] Il CTA è una domanda, non un invito a "seguire".
- [ ] I 3 hashtag sono pertinenti (max 3).
- [ ] È collegato almeno un link al case study open source (repo factory) quando opportuno.

## Mappa contenuto → case study

| Post | Link di riferimento |
|---|---|
| #1, #2, #5 | `soli-multi-agents-factory` (open case study, Apache 2.0) |
| #3 | `soli-prof` (RAG multi-corpus) |
| #4 | `koollector` (sync engine) |
