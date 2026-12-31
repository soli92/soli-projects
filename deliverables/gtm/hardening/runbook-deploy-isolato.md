---
type: deliverable
task: TSK-065
epic: EP-008
created: 2026-12-30
status: draft
---

# Runbook — Deploy isolato (On-Prem / VPC) di soli-agent e soli-prof

## Scopo

`Soli-agent` e `soli-prof` oggi girano su Vercel con Redis managed (Upstash) [^src: raw/soli-agent-agents.md §Sub-agent roles]. Per clienti Enterprise serve una variante **self-host in ambiente isolato** (VPC/On-Prem), senza dipendere da servizi managed. Questo runbook descrive il percorso, riusando il pattern già consolidato di `soli-platform` (Docker/GHCR + Oracle ARM) [^src: raw/soli-platform-readme.md §Produzione].

## Componenti da isolare

| Componente | Dipendenza attuale | Target self-host |
|---|---|---|
| `soli-agent` (Next.js) | Vercel | Node server con `next start` in container |
| `soli-agent` Redis (sub-agent state, circuit breaker) | Upstash | Redis self-host (o Valkey) via `docker-compose` |
| `soli-prof` (Next.js + RAG) | Vercel | Node server + Supabase/pgvector (o Postgres+pgvector self-host) |
| `soli-prof` RAG | Supabase+pgvector | Postgres con estensione `pgvector` |

## Sequenza deploy

1. **Immagine soli-agent**: `Dockerfile` che fa `npm ci` → `npm run build` → `next start` (porta 3000).
2. **Immagine soli-prof**: analoga, con le stesse variabili RAG (`RAG_API_KEY`, endpoint Supabase/pgvector).
3. **Redis**: `docker-compose` con `redis:7` (o `valkey/valkey`), volume persistente; sostituisce `REDIS_URL` / Upstash.
4. **Reverse proxy**: Caddy/Nginx con TLS + rate limit (come `deploy/ORACLE_FREE_TIER.md` di soli-platform).
5. **Env**: tutte le chiavi `SOLI_*` (provider LLM, GitHub, Vercel, E2B, Fal) lette da `.env` del container, non hardcoded.

## Variabili critiche (checklist)

- `SOLI_SUBAGENT_MAX_ITERATIONS`, `SOLI_MAX_PARALLEL_SUBAGENTS`, `SOLI_SUBAGENT_TIMEOUT_MS` → tuning concorrenza
- `SOLI_ANTHROPIC_INPUT/USD_PER_MILLION` → cost accounting
- `REDIS_URL` → puntare al Redis self-host
- `BASE_URL`/`VERCEL_URL` → base URL del worker immagini (il fallback è `https://${VERCEL_URL}` da rimuovere in self-host)

## Limiti dichiarati

- Il worker immagini (`generate_image_hf`) triggera `POST /api/image-worker` fire-and-forget: in self-host serve un worker ASCIUTTO dedicato (non è garantito su Vercel).
- Il RAG di soli-prof richiede un'istanza Postgres con `pgvector` (+ embedding Voyage, che resta un servizio esterno).

## Verifica

- `docker compose up -d` → health check su `soli-agent:3000/api/health` e `soli-prof:3000/api/admin/verify-password`.
- E2E smoke: una richiesta chat con `SOLI_TOOLS_DRY_RUN=true` per validare il flusso senza toccare provider reali [^src: raw/soli-agent-readme.md §Test automatici].
