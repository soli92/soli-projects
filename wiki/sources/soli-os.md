---
type: source
created: 2026-12-27
updated: 2026-12-27
sources:
  - raw/2026-12-27-repo-soli-os.md
status: draft
---
# Soli OS

> Sistema operativo agentico basato su Arch Linux, in fase di pianificazione.

## Summary

Soli OS punta a un sistema operativo basato su Arch Linux con un runtime agentico LLM multi-agente e un desktop KDE Plasma; parte dal desktop e prevede poi mobile, tablet e smartwatch [^src: raw/2026-12-27-repo-soli-os.md §Direzione]. Il progetto è fermo alla pianificazione: l'ultimo lavoro di contenuto è del 2026-06-03, e i commit successivi riguardano solo le automazioni [^src: raw/2026-12-27-repo-soli-os.md §Identità].

## Stack

| Layer | Tecnologia |
|-------|------------|
| Base | Arch Linux, `archiso`, btrfs + snapper |
| Runtime agentico | Python + Rust, Ollama, systemd e D-Bus |
| Interfaccia | KDE Plasma |
| Prove | ISO in macchina virtuale (QEMU, VirtualBox) |

[^src: raw/2026-12-27-repo-soli-os.md §Stack]

## Key integrations

- **[[soli-multi-agents-factory]]** — il repository usa il pattern llm-wiki++ v2.17 [^src: raw/2026-12-27-repo-soli-os.md §Identità].
- **[[soli-projects]]** — contiene soli-os come submodule in `projects-repos/soli-os`.

## Connections

- Related: [[soli-agent]] — altro progetto agentico dell'ecosistema.

## Open questions

- Lo sprint 1 riprenderà? La fonte non indica una data.
- Il pattern della factory è fermo alla v2.17.
