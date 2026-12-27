---
source_path: https://github.com/soli92/soli-os
source_type: repo
git_branch: main
git_commit: 6203c95
extracted_at: 2026-12-27T00:00:00Z
extractor: manual@1.0.0
---

# Specifiche estratte: soli-os

> Sintesi del README e dei file di configurazione al commit `6203c95`. Il repository è privato e questa wiki è pubblica: indirizzi, dettagli di sicurezza e dati personali sono omessi.

## Identità

- **Nome**: soli-os
- **Descrizione**: sistema operativo agentico cross-platform (desktop, tablet, mobile, smartwatch).
- Il repository è una factory llm-wiki++ v2.17.
- **Ultimo commit letto**: 2026-12-23, solo automazione; l'ultimo lavoro di contenuto è del 2026-06-03.

## Direzione

- SoliOS è un sistema operativo costruito a partire da Arch Linux (ADR-001, ADR-004); l'ipotesi iniziale di app web-first è superata.
- Runtime agentico LLM multi-agente, ibrido Python e Rust con Ollama (ADR-002).
- Desktop environment KDE Plasma (ADR-003).
- Strategia desktop-first, poi mobile, tablet e smartwatch.

## Stack

- Base: Arch Linux, `archiso` per la ISO, btrfs e snapper.
- Runtime agentico: Python + Rust, Ollama, pattern orchestrator-worker su systemd e D-Bus.
- Interfaccia: KDE Plasma.
- Prove: avvio della ISO in macchina virtuale (QEMU o VirtualBox).

## Stato

- Al 2026-06-03: circa 54 pagine di wiki, 4 ADR, epica EP-001 con 8 storie.
- Sprint 1 con 5 task: due di esplorazione (inferenza locale, stato distribuito e memoria) e tre di infrastruttura (macchina virtuale con base Arch, btrfs e snapper, bootstrap dichiarativo).
