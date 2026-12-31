---
type: deliverable
task: TSK-077
epic: EP-008
created: 2026-12-30
status: draft
---

# Piano — Mitigazione del Bus Factor (= 1)

## Rischio

La factory dichiara esplicitamente il **bus factor = 1**: mantenuta da una sola persona, senza SLA né roadmap pubblica [^src: raw/soli-multi-agents-factory-readme.md §Audience]. Per vendere a un'impresa questo è il rischio numero uno da mitigare.

## Due leve (complementari)

### 1. Documentazione di autonomia totale
Il cliente non deve dipendere dal maintainer per *usare* i file. Il framework è "files and git, no service": se smettessi di mantenerlo, **continua a funzionare** perché non c'è un servizio dietro [^src: raw/soli-multi-agents-factory-readme.md §Audience].

Azioni concrete:
- **Quickstart verificato** (già presente nel README della factory) — il percorso `git clone → bootstrap → ingest → query` deve funzionare senza di me.
- **Guarantees & Limits documentato** (già presente) — il cliente sa cosa è garantito e cosa no.
- **Contratto in chiaro** (PATTERN.md) — ogni regola è nel repo, non nella testa del maintainer.

### 2. Co-manutentore / partnership
- Identificare un **co-maintainer** (o un partner tecnico) che conosca il codice abbastanza da poter intervenire.
- Per l'offerta commerciale (US-024): offrire **documentazione + supporto**, non "dipendenza dal maintainer".

## Come si comunica al cliente

> "Il framework è un insieme di file versionati, non un servizio. Se smettessi di mantenerlo domani, resta tuo, funzionante e verificabile. Il rischio non è *che si rompa*, è *che nessun altro lo evolva* — e questo lo mitighiamo con documentazione di autonomia + un co-maintainer."

## Limiti dichiarati (da non nascondere)

- Il bus factor non si azzera: è **dichiarato**, non nascosto. L'onestà è parte della proposta di valore (un cliente che lo scopre dopo è peggio di un cliente che lo sa prima).
- La partnership è un'azione umana, non tecnica: richiede una decisione.

## Indicatore di successo

- Un nuovo collaboratore (o il cliente stesso) completa il quickstart e un ingest **senza assistenza** in < 1 ora.
