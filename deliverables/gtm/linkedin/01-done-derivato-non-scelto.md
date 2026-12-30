---
type: deliverable
task: TSK-071
epic: EP-008
created: 2026-12-30
status: draft
---

# Post LinkedIn #1 — "Done" non è una scelta: è un hash git

## Hook

> Ho smesso di credere agli agenti che dicono "fatto".

## Corpo

Per mesi ho visto agenti LLM rispondere "ho completato il task" senza alcun modo di verificarlo. Il risultato: debito tecnico invisibile e revisioni basate sulla fiducia, non sulla realtà.

Ho risolto il problema con una regola sola:

**«Done is derived, not chosen».**

Un task si chiude solo se:
1. i suoi criteri di accettazione sono verificati — confrontando i **file toccati via `git`**, non a memoria;
2. ogni claim punta a una **fonte citata**;
3. un waiver è permesso, ma **mai silenzioso**.

Nel mio meta-framework (v2.52, open source, Apache 2.0) ogni "freccia" del workflow — documento → wiki → epica → task → codice → review — è un **file versionato**, e ogni passaggio è controllabile. Chiudere un task è un esito **derivato dallo stato del repo**, non dall'opinione dell'agente.

Perché conta per te: se stai mettendo un agente a scrivere codice per un cliente o un team, la domanda non è "quanto sembra bravo", ma **"mi fai vedere le prove?"**.

Un sistema che chiude solo con evidenza, cambia radicalmente il contratto di fiducia con l'automazione.

## CTA

Costruisci (o valuti) agenti AI per lavoro? Dimmi nei commenti: oggi come verifichi che un agente ha "davvero finito"?

#AI #AgentiAI #GovernanceAI #SoftwareEngineering
