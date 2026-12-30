---
type: roadmap
created: 2026-05-25
updated: 2026-05-25
status: draft
---
# Roadmap Cross-progetto

> Release planning derivato dal ciclo PM sulla wiki centralizzata (25 maggio 2026).

## Priorità e sequenza

Le epiche sono ordinate per impatto e dipendenze. Il ciclo PM ha identificato 6 temi cross-progetto dalla wiki (26 pagine ingerite da 17 repository, di cui 16 soli92 + 1 collaborazione esterna).

### Policy governance collaborazioni esterne

I repo non soli92-owned (es. [[agentic-value-investor-application]]) sono indicizzati nella KB e tracciati nel kanban con flusso **read-only**: soli-projects ingerisce e traccia, ma non scrive verso il repo esterno (niente directives, submodule push, webhook RAG). Le storie e i task che implicano scrittura verso repo target (CI template push, submodule, directives) si applicano solo ai repo soli92.

### Alta priorità — Fondazioni

| Epica | Titolo | Storie | Task | Stima totale |
|---|---|---|---|---|
| [[EP-001]] | Consolidamento Design System SoliDS | 3 | 9 | ~20h |
| [[EP-002]] | Knowledge Base Centralizzata (soli-projects hub) | 3 | 9 | ~21h |

**Rationale:** SoliDS e la KB sono infrastruttura trasversale. Ogni altro miglioramento dipende da un design system allineato e da una knowledge base manutenuta.

### Media priorità — Pipeline e infrastruttura

| Epica | Titolo | Storie | Task | Stima totale |
|---|---|---|---|---|
| [[EP-003]] | RAG & AI Intelligence Pipeline | 3 | 9 | ~21h |
| [[EP-004]] | Infrastruttura & CI/CD Cross-progetto | 3 | 9 | ~21h |
| [[EP-005]] | Supabase: Schema, Auth & Realtime | 3 | 9 | ~15h |

**Rationale:** RAG, CI e Supabase sono critici per la qualità operativa ma hanno meno dipendenze incrociate. Possono procedere in parallelo dopo le fondazioni.

### Bassa priorità — Experience e polish

| Epica | Titolo | Storie | Task | Stima totale |
|---|---|---|---|---|
| [[EP-006]] | PWA & Cross-device Experience | 3 | 9 | ~19h |
| [[EP-007]] | UX/UI Review – Hardening | 2 | 6 | ~12h |

**Rationale:** PWA è importante per l'UX finale ma non blocca lo sviluppo di altre feature. EP-007 (giugno 2026) chiude i finding della review UX/UI dell'app Next.js di questo repo.

### Strategico — Go-To-Market e Monetizzazione

| Epica | Titolo | Storie | Task | Stima totale |
|---|---|---|---|---|
| [[EP-008]] | GTM e Monetizzazione dell'Ecosistema soli92 | 6 | 17 | ~83h (stima) |

**Rationale:** epica strategica (non tecnica) che trasforma l'audit dei 3 asset Enterprise selezionati (`soli-multi-agents-factory`, `soli-agent`, `soli-platform`) in ricavo e autorità B2B. Priorità e sequenza vincolata dal **gate IP** (US-021): senza chiusura IP non si procede su US-022/026/023/024. US-025 (editoriale) è indipendente e può partire subito.

## Riepilogo

| Metrica | Valore |
|---|---|
| Epiche totali | 6 |
| Storie totali | 18 |
| Task totali | 54 |
| Stima complessiva | ~117h |
| Topologia | plan-only (consumer: human) |
| Layer coinvolti | fe, be, db, qa, infra |
| Repo soli92 | 16 (bidirezionali) |
| Collaborazioni esterne | 1 (read-only: agentic-value-investor-application) |

## Dipendenze tra epiche

```
EP-001 (SoliDS) ──────────────────────────────────┐
EP-002 (KB) ─── EP-004 (CI) ─── EP-005 (Supabase) ├── EP-006 (PWA)
EP-003 (RAG) ──────────────────────────────────────┘
```

EP-001 e EP-002 sono indipendenti e possono procedere in parallelo. EP-003, EP-004 e EP-005 possono iniziare dopo che le fondazioni sono stabilizzate. EP-006 beneficia del completamento di tutte le altre epiche.

## Prossimi passi

1. **Lint wiki** (TSK-010) per validare lo stato della knowledge base.
2. **Audit versione SoliDS** (TSK-001) come quick win cross-progetto.
3. **Submodule pilota** (TSK-013) per validare il modello di integrazione.

### Prossimi passi — EP-008 (GTM)

1. **Q-001 (gate hard)** — risolvere la questione IP prima di US-022/023/024.
2. **TSK-071/072** (editoriale) — partono subito, indipendenti dal gate IP.
3. **TSK-061 + TSK-062** (chiusura IP) — primo vero blocco da sciogliere.
4. **TSK-067/068** (estrazione OSS) — appena sbloccato US-021, è il quick win con più visibilità.
5. **TSK-069/070** (offerta commerciale) — dimensione prezzi/SLA solo dopo il punto 3.
