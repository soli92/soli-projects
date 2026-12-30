---
type: deliverable
task: TSK-071
epic: EP-008
created: 2026-12-30
status: draft
---

# Post LinkedIn #3 — Perché 3 corpora + RRF battono il template unico

## Hook

> Giustapporre i risultati di un unico RAG "gigante" è il modo più sopravvalutato di sbagliare retrieval.

## Corpo

Quando ho costruito la ricerca sulla mia knowledge base, avevo tre sorgenti eterogenee: AI logs, AGENTS.md e file di configurazione dei repo. Tre scale diverse, tre "rumori" diversi.

La tentazione era un unico indice misto. L'ho evitata. Ho separato i **tre corpora** e li ho fusi con **Reciprocal Rank Fusion (RRF)**:

- ogni corpus fa retrieval indipendente;
- i ranking vengono fusi con la formula RRF (il fattore di smoothing `k` attorno a 60);
- il risultato è un unico ranking che pesa la **posizione** più del punteggio di similarity, che è tarato per corpus e quindi non confrontabile tra loro.

Perché funziona: la similarity ha scale diverse tra corpora (un match "ottimo" in un corpus può valere 0.9, in un altro 0.6). La **posizione nel ranking** è invece una metrica uniforme — e RRF la sfrutta.

In pratica: tre POST parallele a `ai_logs`, `agents_md`, `repo_configs`, fusione RRF lato client, contesto unico per il modello. Risultati più coerenti e più robusti a sorgenti eterogenee.

## CTA

Avete mai provato la fusione rank-based (RRF) rispetto al semplice "concatena tutto in un vettore"? Che differenza avete visto?

#RAG #Retrieval #AI #InformationRetrieval
