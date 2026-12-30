[![License: Apache 2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
[![CI](https://github.com/soli92/soli-multi-agents-factory/actions/workflows/ci.yml/badge.svg)](https://github.com/soli92/soli-multi-agents-factory/actions/workflows/ci.yml)

<p align="center"><img src="docs/assets/logo.svg" alt="" width="392" height="64"></p>

# Soli Multi-Agents Factory

**English** · [Italiano](README.it.md)

> An agentic meta-framework that turns a folder of documents into a **cited wiki**, and the wiki into
> **traceable work**: epics, tasks, code and review, done by specialized agents that must show
> evidence before they close anything.
>
> **v2.52** (current, 2026-12-22) · [what changed](CHANGELOG.md) · an open case study, maintained by one person.

## The chain

```mermaid
flowchart LR
    raw["raw/<br/>your documents"] --> wiki["wiki/<br/>cited pages"]
    wiki --> plan["epics and stories<br/>product-manager"]
    plan --> tasks["atomic tasks<br/>lead-architect, tpm"]
    tasks --> code["code<br/>dev agents"]
    code --> review["review<br/>code-reviewer"]
    review --> done["closure with evidence<br/>wiki/log.md"]
```

Every arrow is a file in git, and every link can be checked: a wiki page cites the file in `raw/`, a
task names its story, a closure names the command it ran.

## What makes it different

- **Claims are cited.** Every statement in the wiki points to its source, and `/lint` reports the
  ones that don't.
- **`done` is derived, not chosen.** A task closes only when its acceptance criteria are verified.
  The files it touched are compared by running `git`, not from memory. A waiver is allowed, but never
  a silent one.
- **Limits are written next to features.** What a capability does *not* do is part of its
  documentation. See [guarantees and limits](docs/GUARANTEES.md).

## Try it

Only the Claude Code adapter is the full reference ([status of the others](docs/STATUS.md)).

```bash
git clone --depth=1 https://github.com/soli92/soli-multi-agents-factory.git ~/meta-framework
cd ~/meta-framework && claude
# inside Claude Code:
/factory-bootstrap my-factory ~/my-factory
```

Then ingest a document and ask the new wiki a question: [QUICKSTART](QUICKSTART.md).

To see the full chain on real work first, read the [trace of an epic](docs/trace/README.md) of this
repository, which is developed with the factory itself.

## Audience

This is a **personal research project** by **[@soli92](https://github.com/soli92)**, published as an
**open case study**: a laboratory on how to govern a pipeline of AI agents (supervisor-worker
orchestration, a citation-grounded knowledge base, explicit gates between layers).

**What it's for**: studying the method, reusing the parts that fit, and seeing what worked and what
did not, with the evidence kept in the repo.

**What it does not promise**: no support, SLA or public roadmap; no issue triage and no promise to
review contributions. It is maintained by **one person** (bus factor = 1), a risk declared rather
than hidden ([premortem, elephant E2](wiki/syntheses/framework-critical-analysis-premortem.md)). If the maintainer stops, the factory keeps working: it is files and git, with no service
behind it. It does depend on the features of the agent runtime. See [status](docs/STATUS.md).

**What it is not**: not a SaaS or an installable app; not a wrapper around a consumer LLM API (it
needs Claude Code or an equivalent adapter); not an IDE replacement; it does not generate code
without human supervision (explicit gates, PATTERN §7 r.16).

## Where to go next

| If you want to | Read |
|---|---|
| Follow a reading order for your role (evaluate, use, extend, govern) | [Start here](docs/START-HERE.md) |
| Try it | [QUICKSTART](QUICKSTART.md) |
| Understand the method in about 30 minutes | [`pattern-in-one-page.md`](wiki/getting-started/pattern-in-one-page.md) |
| Know what it guarantees, and what not | [Guarantees and limits](docs/GUARANTEES.md) · [Status](docs/STATUS.md) |
| Find a capability by use case | [`CAPABILITIES.md`](CAPABILITIES.md), the [interactive guide](https://soli-multi-agents-factory.vercel.app), or `/help <question>` inside Claude Code |
| Set it up in depth (adapters, topologies, multi-repo, invariants) | [Technical reference](docs/reference.md) |
| Read the full contract | [`PATTERN.md`](PATTERN.md), an index with modules |
| Read articles on the method | [`pubblicazioni/`](pubblicazioni/) |
| See what changed | [`CHANGELOG.md`](CHANGELOG.md) |

Content language: the wiki, the kanban and most of the documentation are in **Italian**; the entry
pages (this README, QUICKSTART, guarantees, status) are in both languages. Schema (frontmatter,
slugs, code) is in English, by convention.

## License

**[Apache License 2.0](LICENSE)** (SPDX `Apache-2.0`), choice recorded in
[ADR-057](design_&_architecture/decisions/ADR-057.md). Copyright attribution in [`NOTICE`](NOTICE).
The subset adapted from [`soli92/llm-wiki-template`](https://github.com/soli92/llm-wiki-template)
remains under MIT.

> **IP caveat** (ADR-057): copyright is attributed to Simone Olivieri (soli92). If the work falls
> under employer IP policy, the `NOTICE` attribution must be reconciled with Accenture legal before
> public distribution. The license choice (Apache 2.0) remains valid in both cases.

Credits, provenance and the SPDX header policy: [technical reference](docs/reference.md#credits--provenance).
