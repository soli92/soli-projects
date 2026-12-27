---
source_path: https://github.com/soli92/soli-console
source_type: repo
git_branch: main
git_commit: 6ab811d
extracted_at: 2026-12-27T00:00:00Z
extractor: manual@1.0.0
---

# Specifiche estratte: soli-console

> Sintesi del README e dei file di configurazione al commit `6ab811d`. Il repository è privato e questa wiki è pubblica: indirizzi, dettagli di sicurezza e dati personali sono omessi.

## Identità

- **Nome**: soli-console, versione 0.6.4
- **Descrizione**: control room desktop per Cline sul proprio PC.
- **Ultimo commit letto**: 2026-11-23.

## Funzionalità

- Elenco delle sessioni di Cline, trascrizione completa e ripresa di una sessione.
- Nuove sessioni su una cartella di lavoro scelta, con risposte in streaming.
- Ogni tool che chiede conferma passa da una scelta umana: nessuna approvazione automatica.
- Scelta del modello automatica o manuale, con provider configurabile.
- La stessa interfaccia gira come app desktop e come PWA nel browser.

## Architettura

- Un daemon in Rust (axum) è l'unico processo che parla con Cline, tramite `cline --acp`.
- Il daemon espone REST e WebSocket e serve l'interfaccia web.
- Il guscio Tauri 2 mostra la stessa interfaccia React.

## Stack

- Daemon: Rust, axum.
- Desktop: Tauri 2.
- Interfaccia: React 19, TypeScript, Vite 8.
- Requisito: CLI `cline` installata e autenticata.

## Roadmap

- v0.7: accesso da iPad e telefono sulla rete privata.
- v0.8: pacchetti per Linux, macOS e Windows con aggiornamento automatico.
- v0.9: connettori per Telegram e WhatsApp.

## Comandi

- `npm run build`: build dell'interfaccia web.
- `npm run daemon:dev`: avvio del daemon.
- `npm run tauri dev`: avvio del guscio desktop.
- `npm run daemon:build`: build di produzione del daemon.
