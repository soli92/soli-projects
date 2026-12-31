---
type: deliverable
task: TSK-073
epic: EP-008
created: 2026-12-30
status: draft
---

# Protocollo Human-in-the-Loop

## Principio

Gli agenti non operano mai in autonomia totale: ogni azione ad impatto passa da un **gate umano esplicito**. Il pattern riusa i gate della factory ("done is derived, not chosen", invarianze §7) [^src: raw/soli-multi-agents-factory-readme.md §What makes it different] e il controllo permessi tool di `soli-console` per `soli-agent` [^src: wiki/sources/soli-console.md §Funzionalità].

## Il flusso (approval → execute → evidence)

1. **Propose (l'agente propone)** — l'agente emette l'azione con il contesto (cosa, perché, impatto atteso, rollback).
2. **Approve (l'umano decide)** — l'umano approva, rifiuta o modifica. Il permesso è **esplicito**, mai implicito.
3. **Execute (l'agente esegue)** — l'agente esegue SOLO le azioni approvate.
4. **Evidence (traccia verificabile)** — ogni azione eseguita produce evidenza (file toccati via `git`, log strutturato, output).

## Dove è già implementato (non va reinventato)

| Meccanismo | Dove | Note |
|---|---|---|
| Gate tra layer (raw→wiki→task→code→review) | `soli-multi-agents-factory` | ogni freccia è un file versionato |
| Closure verificata ("done derived") | factory | chiusura via `git`, waiver esplicito mai silenzioso |
| Tool dry-run | `soli-agent` (`lib/agent/tools/dry-run.ts`) | interrogazione senza mutazioni reali |
| Permessi tool | `soli-console` | decidere i permessi senza approvazioni automatiche |

## Cosa standardizzare

- **Matrice di rischiosità** delle azioni (read-only / reversibile / irreversibile) e il gate richiesto per ciascuna fascia.
- **Formato dell'evidenza**: `{ azione, approvatore, timestamp, esito, artefatti }`, coerente con gli eventi strutturati già presenti (`model_routing_decision`, `anthropic_turn_tokens`) [^src: raw/soli-agent-agents.md §Model routing].

## Limiti dichiarati

- Il human-in-the-loop **non sostituisce** i guardrail tecnici (circuit breaker, dry-run): è un secondo strato, non il primo.
- La matrice di rischiosità è una policy, non enforcement tecnico finché non è agganciata (es. a `soli-console`).
