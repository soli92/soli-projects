---
type: deliverable
task: TSK-075
epic: EP-008
created: 2026-12-30
status: draft
---

# Mappatura Compliance — SOC2 / EU AI Act

## Scopo

Mappare gli artefatti **già esistenti** nei 3 asset ai requisiti SOC2 (audit trail, access control, integrity) e EU AI Act (trasparenza, supervisione umana, tracciabilità). Non serve certificare subito: la mappa rende il gap visibile e colmabile.

## Tabella di mappatura

| Requisito | Fonte nei sistemi | Stato |
|---|---|---|
| **Audit trail** (SOC2 CC7 / EU AI Act art. 12) | `soli-platform` `audit_log` (v1_me), `delivery_attempt` (storico notifiche) [^src: raw/soli-platform-readme.md §Schemi Postgres] | ✅ presente, da esporre come report |
| **Access control** (SOC2 CC6) | `soli-auth` JWKS/OIDC (`jose` RS256/EdDSA) + `service_api_key` (hash) | ⚠️ parziale (manca RBAC a granularità endpoint — TSK-063) |
| **Integrity dei dati** (SOC2 CC7) | closure via `git` ("done derived"), citazioni obbligatorie nella factory [^src: raw/soli-multi-agents-factory-readme.md §What makes it different] | ✅ presente |
| **Trasparenza dell'output AI** (EU AI Act) | eventi strutturati `model_routing_decision`, contabilità token | ⚠️ da formalizzare in report per l'utente |
| **Supervisione umana** (EU AI Act art. 14) | gate umani della factory + controllo permessi soli-console | ✅ presente (vedi human-in-the-loop) |
| **Tracciabilità delle decisioni** | `anthropic_turn_tokens`, `onToolCall` (hook per Langfuse) [^src: raw/soli-agent-agents.md §Tool hook] | ⚠️ parziale (manca backend tracing — TSK-064) |

## Gap prioritari

- **P1** RBAC (TSK-063) — l'access control è il gap più critico per SOC2.
- **P1** Tracing end-to-end (TSK-064) — completa la tracciabilità.
- **P2** Data retention / cancellazione — non documentata (GDPR in aggiunta se serve).

## Limiti dichiarati

- Questa è una **mappa**, non una certificazione. Nessun claim di conformità SOC2/EU AI Act finché non è auditata.
- I 3 asset non gestiscono dati personali di terzi in produzione al momento: il perimetro compliance è contenuto.
