---
type: source
created: 2026-12-27
updated: 2026-12-27
sources:
  - raw/2026-12-27-repo-soli-console.md
status: draft
---
# Soli Console

> Control room desktop e PWA per seguire e guidare le sessioni di Cline sul proprio PC.

## Summary

Soli Console raccoglie in una finestra le sessioni di Cline: permette di leggerle, riprenderle, avviarne di nuove e decidere i permessi dei tool, senza approvazioni automatiche [^src: raw/2026-12-27-repo-soli-console.md §Funzionalità]. Un daemon in Rust è l'unico processo che parla con Cline, e la stessa interfaccia React gira nel guscio Tauri o nel browser [^src: raw/2026-12-27-repo-soli-console.md §Architettura]. La versione letta è la 0.6.4, del 2026-11-23 [^src: raw/2026-12-27-repo-soli-console.md §Identità].

## Stack

| Layer | Tecnologia |
|-------|------------|
| Daemon | Rust, axum |
| Desktop | Tauri 2 |
| Interfaccia | React 19, TypeScript, Vite 8 |
| Agente | Cline CLI (`cline --acp`) |

[^src: raw/2026-12-27-repo-soli-console.md §Stack]

## Key integrations

- Nessuna integrazione con altri repository dell'ecosistema risulta dalla fonte.

## Roadmap

Le prossime versioni previste sono la 0.7 (accesso da iPad e telefono), la 0.8 (pacchetti per i tre sistemi operativi) e la 0.9 (connettori per Telegram e WhatsApp) [^src: raw/2026-12-27-repo-soli-console.md §Roadmap].

## Commands

| Comando | Scopo |
|---------|-------|
| `npm run build` | Build dell'interfaccia web |
| `npm run daemon:dev` | Avvio del daemon |
| `npm run tauri dev` | Avvio del guscio desktop |
| `npm run daemon:build` | Build di produzione del daemon |

[^src: raw/2026-12-27-repo-soli-console.md §Comandi]

## Connections

- Related: [[soli-agent]] — agente di sviluppo personale, progetto distinto.
- Related: [[pwa-patterns]] — interfaccia installabile.

## Open questions

- Il lavoro sulla v0.7 è iniziato? Al 2026-12-27 non ci sono commit dopo il 2026-11-23.
