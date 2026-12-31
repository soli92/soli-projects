---
type: deliverable
task: TSK-076
epic: EP-008
created: 2026-12-31
status: draft
---

# SLA e Load Test — soli-agent + soli-notification

## Obiettivo

Definire SLA formali (target operativi) e il metodo di load test per i due colli di bottiglia: il **routing multi-provider** di `soli-agent` e la **coda notifiche** di `soli-notification` (BullMQ + Redis).

## SLA target (indicativi, da calibrare sul cliente)

| Metrica | Soglia | Come si misura |
|---|---|---|
| **Latency p95** primo token chat | ≤ 3 s | SSE: tempo `client → primo chunk` |
| **Latency p95** risposta completa | ≤ 30 s | SSE: tempo `client → done` |
| **Disponibilità** endpoint chat | ≥ 99.5% mensile | health check + uptime |
| **Error-rate** per provider | ≤ 1% (5xx/429) | eventi `model_routing_decision` + circuit breaker |
| **Costo** per risposta | visibile per-token | `anthropic_turn_tokens` / `usage` |
| **Throughput** code notifiche | ≥ 100 msg/min sostenuti | coda BullMQ, `delivery_attempt` |

## Metodo di load test

### soli-agent (routing)
- **Strumento**: batteria Playwright/Node con N richieste concorrenti (es. 50 concorrenti × 60s), riusando il pattern di `__tests__/stress-test.js`.
- **Scenario**: prompt misti (nano/simple/medium/complex) per esercitare tutti i tier di routing.
- **Asserzioni**: p50/p95/p99 latency, error-rate, trigger del circuit breaker ("skip provider dopo 3 failure") che non deve degradare il resto.

### soli-notification (coda)
- **Strumento**: N produttori → `POST /v1/notifications` (con `Idempotency-Key`), M worker.
- **Asserzioni**: accodamento senza perdita (SAVEPOINT per evento), dedup idempotenza, `delivery_attempt.status` coerente, nessun job perso sotto picco.

## Gap rilevato (cosa manca per chiudere in modo rigoroso)

- Il load test **end-to-end contro produzione richiede l'ambiente deployato**: qui si definisce il metodo e le soglie, non l'esecuzione su istanza reale.
- `soli-notification` non ha ancora uno script di load test automatico nel repo: da aggiungere con `autocannon`/`k6` quando si imposta l'ambiente di staging.

## Limiti dichiarati

- Gli SLA sono **target**, non garanzie contrattuali: un impegno formale richiede il self-host del cliente e il monitoraggio continuo (vedi runbook deploy isolato).
- Le soglie dipendono dal tier del modello e dal provider: il p95 di `nano` è molto più basso di `premium`.