---
type: deliverable
task: TSK-070
epic: EP-008
created: 2026-12-30
status: draft
---

# Scheda Offerta — Pilot Agentic "chiavi in mano"

> Documento di lavoro per la vendita B2B. Da adattare al cliente prima della firma.

## 1. Nome offerta

**Agentic Foundation Pilot** — assessment + installazione runtime + formazione.

## 2. Problema che risolve

Le aziende oggi usano LLM senza controlli: costi non previsti, output non verificabili, nessuna traccia di cosa l'agente ha fatto. Il pilot porta una **base governata**: routing, contabilità, osservabilità e chiusura verificata.

## 3. Scope (cosa è incluso)

| Fase | Durata | Contenuto |
|---|---|---|
| **Assessment** | settimana 1 | Mappatura dei flussi LLM esistenti, audit costi (token/provder), individuazione dei punti di rottura (429, latenza, context rot). Deliverable: report assessment. |
| **Setup runtime** | settimane 2–3 | Installazione del runtime agentico (multi-provider routing + circuit breaker) e del middleware auth/notifiche, adattato allo stack del cliente. |
| **Osservabilità** | settimana 3 | Collegamento tracing (Langfuse/OTel) + metriche golden (latency, token, costi, error-rate). |
| **Formazione + handoff** | settimane 4–6 | Formazione al team + runbook + documentazione di autonomia. |

## 4. Deliverable misurabili

- Report assessment (baseline costi + punti di rottura).
- Runtime installato in ambiente del cliente (con i controlli attivi).
- Dashboard osservabilità con le 4 metriche golden.
- Runbook + documentazione (il cliente non dipende da me per operare).

## 5. Tempo di consegna

**4–6 settimane** (assessment 1 + setup 2–3 + formazione 1–2).

## 6. Prezzo indicativo

| Modello | Range | Note |
|---|---|---|
| **Pilot chiavi in mano** | **€18.000 – €35.000** | fisso, scope sopra; varia per complessità stack |
| **Fractional retainer** | **€800 – €1.500 / giorno** | post-pilot, part-time |
| **Licenza self-host middleware** | **€2.500 – €5.000 setup + €6.000 – €12.000/anno** | solo `soli-platform` (auth+notifiche) |

## 7. Limitazioni esplicite (non prometto)

- **Nessun SLA hard** finché il runtime non è self-host sul cliente (bus factor e dipendenze managed dichiarate).
- **Nessuna certificazione** SOC2/EU AI Act nel pilot: fornisco la *mappa* di conformità, non il certificato.
- **Nessun "agente che fa tutto"**: gli agenti lavorano con gate umani espliciti, mai in autonomia totale.
- **Dipendenze LLM**: il runtime richiede chiavi provider (Anthropic/OpenAI/…) lato cliente.

## 8. Rischi dichiarati

- **IP/legal**: da conciliare prima della firma (vedi Q-001).
- **Bus factor**: mitigato da documentazione di autonomia + eventuale co-manutentore.

## 9. Criteri di successo (exit del pilot)

- Costo LLM del cliente visibile e tracciato per-token.
- Fallimenti valutati: output con evidence, non "sembra buono".
- Team autonomo: sa operare il runtime senza di me.
