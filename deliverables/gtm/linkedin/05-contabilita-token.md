---
type: deliverable
task: TSK-071
epic: EP-008
created: 2026-12-30
status: draft
---

# Post LinkedIn #5 — Conta i token *prima* della chiamata

## Hook

> La metrica che il tuo CFO capisce davvero non è "accuracy", è "quanto ci costi per risposta".

## Corpo

Quando gestisci LLM in produzione, il costo non è una riga in fattura di fine mese. È una **decisione operativa** in ogni richiesta.

Cosa faccio nel mio runtime per tenere la spesa sotto controllo:

1. **Conto i token prima di chiamare** — `messages.countTokens` prima di ogni `messages.create`, con lo stesso model/system/messages/tools. Così so il footprint di contesto *prima* di spendere.
2. **Stima USD per modello** — prezzo per milione di token per Opus/Sonnet/Haiku, con fallback. Ogni turno produce una stima di costo, non a posteriori ma *contestuale*.
3. **Media mobile** — ogni 10 turni salvo la media per input/output/cache, per vedere i trend e non i singoli picchi.
4. **Prompt cache economico** — `cache_control` sul blocco statico solo se il prefisso supera una soglia (es. 1024 token): la cache si paga solo quando conviene davvero.
5. **La metrica arriva al client** — nell'ultimo frame SSE mando l'oggetto `usage`, così l'utente (o chi opera) vede il costo in tempo reale.

Il risultato: il costo non è più una sorpresa, è un **segnale** su cui decidere (cambio modello? accorcio il contesto? attivo la cache?).

## CTA

Chi di voi traccia il costo per-request dei propri LLM? O scoprite la bolletta a fine mese? (Confessione onesta: tutti iniziamo dal secondo.)

#LLMCost #AI #FinOps #Engineering
