---
type: sprint
created: 2026-12-30
epics: [EP-008]
---
# Sprint Plan — EP-008 (Go-To-Market e Monetizzazione)

> Orchestrazione in **3 ondate** dei 17 TSK, ordinati per dipendenza, priorità e parallelizzabilità. Vincolo strutturale: il **gate IP** (Q-001 / US-021) blocca l'avvio di US-022, US-023, US-024 e US-026; l'unica storia indipendente è US-025 (editoriale).

## Ondata 1 — Fondamenta e visibilità immediata (settimana 1)

Nessun vincolo; parte subito. Include il gate IP (must-start) e i quick win editoriali.

| Task | Layer | Consumer | Priorità | Nota |
|---|---|---|---|---|
| [[TSK-061]] — Conciliare NOTICE con legal | docs | human | high | gate IP, must-start |
| [[TSK-062]] — Matrice IP 3 asset | docs | human | high | gate IP |
| [[TSK-077]] — Mitigazione bus factor | docs | human | high | prerequisito offerta |
| [[TSK-071]] — 5 bozze LinkedIn | docs | human | medium | quick win, indipendente |
| [[TSK-072]] — Calendario + template | docs | human | low | quick win, indipendente |

## Ondata 2 — Sblocco post-IP + hardening tecnico (settimane 2–3)

Parte quando Q-001 è risolta. Parallelizzabile: task umani e agent indipendenti.

| Task | Layer | Consumer | Priorità | Nota |
|---|---|---|---|---|
| [[TSK-067]] — Estrarre telemetria costi | be | agent | medium | quick win tecnico, alta visibilità |
| [[TSK-063]] — RBAC soli-auth | be | agent | high | hardening P1 |
| [[TSK-064]] — Tracing soli-agent | be | agent | high | hardening P1 |
| [[TSK-066]] — Segreti/rate-limit | be | agent | medium | hardening P1 |
| [[TSK-074]] — Retry policy coerente | be | agent | medium | affidabilità P1 |
| [[TSK-073]] — Human-in-the-loop | docs | human | medium | affidabilità P1 |
| [[TSK-069]] — One-pager | docs | human | high | posizionamento |

## Ondata 3 — Finalizzazione offerta + conformità (settimana 4)

Chiude la catena: publish, offerta, compliance, SLA.

| Task | Layer | Consumer | Priorità | Note |
|---|---|---|---|---|
| [[TSK-068]] — Publish npm | be | agent | medium | dipende da TSK-067 |
| [[TSK-065]] — Runbook deploy isolato | docs | human | medium | hardening P2 |
| [[TSK-070]] — Scheda SOW + pricing | docs | human | high | dipende da TSK-061/062 |
| [[TSK-075]] — Mappatura SOC2/EU AI Act | docs | human | medium | conformità P2 |
| [[TSK-076]] — Load test + SLA | qa | agent | medium | conformità P2 |

## Catena di sblocco

```
Ondata 1         Ondata 2                    Ondata 3
────────         ─────────                   ────────
TSK-061 ─┐
TSK-062 ─┼─► Q-001 risolta ─► US-022/026 ──► TSK-068 (publish, dopo 067)
TSK-077 ─┘                     US-023 (067) ─► TSK-070 (SOW, dopo 061/062)
TSK-071 ────────────── (indipendente, in parallelo) 
TSK-072 ────────────── (indipendente, in parallelo)
```

## Note operative

- I task **agent** su codice toccano **repo esterni** (`soli-agent`, `soli-platform`): vanno consumati in quei repo o propagati via directive, non dai dev-agent di questa factory (`code_path: "."`).
- I task **human** (docs/strategist) sono scrivibili direttamente in questo repo.
- Stima totale EP-008: ~83h ripartite su 3 ondate.
