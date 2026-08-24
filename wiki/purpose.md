---
type: purpose
domain: "Meta-catalogo e knowledge base centralizzata (llm-wiki++, topologia plan-only) del portfolio software personale dell'ecosistema soli92: indicizza architettura, convenzioni, decisioni, dipendenze e integrazioni di 19 repository (incluse collaborazioni esterne read-only), collegandoli in un grafo navigabile karpathy-style"
priority_entity_types: [source, concept, entity-product, runbook, synthesis]
tone: technical-prescriptive
exclusions: [codice-sorgente-eseguibile-L5-non-attivo, contenuto-interno-repo-esterni-read-only, segreti-e-credenziali, report-side-channel-lint-query-decisions-come-knowledge-canonica]
---

# Purpose

## Dominio

Questa wiki è il **layer L2** di `soli-projects`, una factory-catalogo che documenta e
collega la conoscenza distribuita nei repository dell'ecosistema personale `soli92`
(più alcune collaborazioni esterne). Non è la documentazione di un singolo prodotto:
è un **meta-catalogo** che indicizza architettura, stack, convenzioni, decisioni,
dipendenze e integrazioni trasversali ai progetti, costruito sul pattern **llm-wiki++**
(karpathy-style) in topologia **plan-only** (L5/codice non attivo).

I progetti indicizzati coprono domini eterogenei: AI dev assistant e tutor RAG
(`soli-agent`, `soli-prof`), design system (`solids`), emulatore/arcade (`soli-boy`),
monorepo di servizi (`soli-platform`, `koollector`), app fullstack Supabase
(`bachelor-party-claudiano`, `casa-mia-*`, `soli-dm-*`), meta-framework agentico
(`soli-multi-agents-factory`) e knowledge base verticali (`wise-planeswalker`).
Vedi [[soli-projects]] per il repo che ospita questa KB e [[rag-pipeline]] per la
pipeline che ne consuma i contenuti.

## Struttura dei tipi di pagina

Le pagine di conoscenza (prioritarie per gli agenti) si dividono nei tipi osservati:

| Tipo | Cartella | Ruolo |
|---|---|---|
| `source` | `wiki/sources/` | Una pagina per repository indicizzato (19): stack, topologia, kanban, integrazioni |
| `concept` | `wiki/concepts/` | Concetti tecnici trasversali (RAG, deployment, PWA, webhook cross-repo, design system, Supabase) |
| `entity-product` | `wiki/entities/` | Piattaforme/prodotti esterni core dell'ecosistema (Vercel, Supabase, Anthropic Claude) |
| `runbook` | `wiki/runbooks/` | Procedure operative ripetibili (deploy, CI, release npm, ingest RAG, monitoring) |
| `synthesis` | `wiki/syntheses/` | Confronti cross-repo (auth, state management, testing) che sintetizzano più source |

## Note per gli agenti

- **Grounding obbligatorio.** Ogni affermazione fattuale deve citare la sua fonte con
  la sintassi `[^src: raw/<file> §<sezione>]`. Se un concetto non ha fonte in `raw/`,
  **non si fabbrica la pagina**: si apre un gap in [[gaps]].
- **Wikilink.** I collegamenti usano la sintassi Obsidian `[[slug]]` (risolti sul nome
  file senza estensione, in qualunque sottocartella della wiki). Prima di linkare un
  concetto, verificare che la pagina target esista.
- **Side-channel esclusi dal grafo canonico.** `wiki/lint/`, `wiki/query/` e
  `wiki/decisions/` sono canali laterali (report di health check, risposte persistite,
  registro decisioni), non pagine di conoscenza canonica. Sono referenziabili ma non
  fanno parte del cascade L1→L4; gli strumenti di sweep li escludono deliberatamente
  dal set di slug validi.
- **Collaborazioni esterne read-only.** I repo marcati `[read-only]` (es.
  `agentic-value-investor-application`) sono indicizzati e tracciati nel kanban, ma
  soli-projects **non scrive verso di essi** (no directives, submodule push, webhook).
  L'ingest è manuale.
- **Plan-only.** Non esiste layer di codice eseguibile in questa factory (L5 non attivo):
  gli agenti producono conoscenza, kanban e ADR, non implementazioni.

## Exclusions (fuori scope)

- Codice sorgente eseguibile e artefatti di build dei progetti (vivono nei rispettivi repo).
- Contenuto interno dei repository esterni read-only oltre la loro indicizzazione.
- Segreti, credenziali, PAT e dispatch secret (mai versionati nella wiki).
- Report side-channel (`lint/`, `query/`, `decisions/`) trattati come knowledge canonica
  o promossi nel grafo dei concetti.
