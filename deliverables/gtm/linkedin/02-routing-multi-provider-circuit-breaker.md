---
type: deliverable
task: TSK-071
epic: EP-008
created: 2026-12-30
status: draft
---

# Post LinkedIn #2 — Sopravvivere a 10k richieste LLM/giorno

## Hook

> Il tuo LLM va in 429 (rate limit) alle 14:00 di un giorno qualunque. Cosa fa la tua app? Crash. Cosa fa la mia? Cambia provider da sola.

## Corpo

Quando metti un LLM in produzione, il problema non è il modello. È **l'operatività attorno al modello**: rate limit, costi, failover.

Nel mio runtime (`soli-agent`) ho costruito un router multi-provider con alcuni strati che fanno la differenza:

1. **Circuit breaker su 429** — registrando i fallimenti per provider in Redis (`provider_failures:{provider}`, TTL 1h), un provider che fallisce 3 volte viene **escluso dalla catena** finché non si riprende. Niente più richieste in loop contro un endpoint saturo.
2. **Tier di costo** — un livello `nano` per i prompt banali (forza il modello più economico), tier `economy`/`premium` per il resto. Il routing sceglie il modello anche in base alla complessità del task.
3. **Sticky session** — per i follow-up mantiene lo stesso modello per coerenza (TTL 10 min), evitando il "cambio personalità" tra una risposta e l'altra.
4. **Evento strutturato per ogni decisione** — `model_routing_decision` con `{ requestId, model, provider, costTier, reason, circuitBreakers }`: ogni scelta di routing è **tracciata e spiegata**, non opaca.

Il risultato: resilienza ai 429 senza intervento manuale, e una contabilità esatta di *perché* è stato scelto un modello invece di un altro.

## CTA

Per chi porta LLM in produzione: come gestite oggi il failover tra provider? Avete un circuit breaker o ci pensate "a mano"?

#LLMOps #AI #Resilienza #CostEngineering
