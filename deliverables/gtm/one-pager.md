---
type: deliverable
task: TSK-069
epic: EP-008
created: 2026-12-30
status: draft
---

# One-Pager — AI/Agentic Architect · Fractional & Pilot

## Elevator pitch

> **"Metto i tuoi agenti AI in produzione con prove, non con promesse."**
> Costruisco e governo sistemi agentici che si chiudono solo con evidenza verificata: routing multi-modello con circuit breaker, contabilità costi per token, citazioni tracciabili e closure verificata da `git`. In 4–6 settimane hai un pilot che il tuo CTO può auditare riga per riga.

## Cosa offro (tre righe)

1. **Fractional AI/Agentic Architect** — affianco il tuo team su governance, orchestrazione multi-agente e cost engineering LLM.
2. **Productized Pilot chiavi in mano** — assessment + installazione del runtime + formazione, con deliverable misurabili.
3. **Licenza self-host** — middleware (auth + notifiche) come base di partenza, con setup e supporto.

## La prova (non teoria)

Tre sistemi reali, tutti con codice verificabile:

| Sistema | Cosa dimostra |
|---|---|
| **soli-multi-agents-factory** (v2.52, Apache 2.0) | Governance agentica: "done is derived, not chosen" — un task si chiude solo se i criteri sono verificati via `git`, non a memoria. Citazioni obbligatorie su ogni claim. |
| **soli-agent** | Runtime production-grade: multi-provider routing con circuit breaker su 429, contabilità token pre-chiamata, eval suite con dry-run, orchestrazione sub-agent con coda e timeout. |
| **soli-platform** | Middleware self-host (Docker/GHCR): auth JWT/OIDC + notifiche con `Idempotency-Key` e audit trail. |

## Per chi è utile

- **PMI tech (50–500)** che vogliono l'AI in produzione senza assumere un team dedicato.
- **Scale-up** che già usano LLM e sentono il dolore di costi incontrollati e output non verificabili.
- **Società di consulenza** che cercano un partner tecnico (o un interno) che *ha già costruito* un framework di governance agentica, non che lo ha letto su un blog.

## Call to action

> "Mandami il caso d'uso più fastidioso della tua pipeline AI. In 48h ti restituisco una valutazione concreta (router, costi, punti di rottura) — senza impegno."

---

## Contatti / riferimenti

- Case study open source: `soli-multi-agents-factory` (repo pubblico, Apache 2.0)
- KB centralizzata: `soli-projects` (24 repo indicizzati)
