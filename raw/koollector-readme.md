# Koollector

Monorepo **npm workspaces** con:

- **`apps/api`** — GraphQL (Apollo Server 5) + Express 5 + WebSocket (`graphql-ws`) + **PostgreSQL** (`pg`). Porta **4000**, path **`/graphql`**.
- **`apps/mobile`** — Expo (React Native) + Expo Router + SQLite locale (`expo-sqlite`) + Apollo Client (HTTP + WS) per sync **push/pull** verso l’API.
- **`apps/wear`** — segnapunti per orologi Wear OS, in Kotlin; si compila con Gradle, fuori dai workspace npm. Vedi [`apps/wear/README.md`](./apps/wear/README.md).

Contesto operativo per assistenti AI: **[`AGENTS.md`](./AGENTS.md)**, con **[`AI_LOG.md`](./AI_LOG.md)** per le note di sviluppo. [Soli Prof](https://github.com/soli92/soli-prof) elenca questo monorepo in RAG; webhook su `push` (documentazione in Soli Prof `AGENTS.md`).

## Prerequisiti

- **Node.js 22+** (file **`.nvmrc`** nella root; Expo / Metro richiedono spesso patch recenti di Node 20+ o 22 LTS).
- **`.npmrc`** in root: registry npm pubblico e `tag=latest` (evita dist-tag ereditati dal profilo utente).
- Docker (per Postgres locale) oppure un’istanza Postgres raggiungibile
- Per la mobile: Expo CLI / ambiente iOS o Android

## Setup database (consigliato: Docker)

Dalla root del repo:

```bash
npm run db:up
```

Al **primo** avvio del volume, Postgres esegue in ordine:

1. `scripts/db-init.sql` — tabelle `users`, `collections`, `collection_members`, `sync_events`, `changes`
2. `scripts/migrate-001-auth.sql` — colonne per l'accesso federato
3. `scripts/migrate-002-collection-roles.sql` — ruoli ammessi nelle collezioni
4. `scripts/migrate-003-decks.sql` — mazzi
5. `scripts/migrate-004-deck-shares.sql` — condivisione dei mazzi
6. `scripts/migrate-005-delete-account.sql` — eliminazione dell'account
7. `scripts/migrate-006-api-tokens.sql` — credenziali per applicativi e agenti
8. `scripts/migrate-007-api-tokens-write.sql` — permesso di scrittura per le credenziali
9. `scripts/migrate-008-change-source.sql` — da quale invio viene ogni modifica della collezione
10. `scripts/migrate-009-api-protection.sql` — interruttore e registro degli accessi esterni
11. `scripts/seed-dev.sql` — due utenti e due collezioni demo con UUID fissi (utili per test manuali)

Su un database locale già esistente: `docker compose exec -T postgres psql -U koollector koollector < scripts/migrate-002-collection-roles.sql` (e lo stesso, in ordine, per `migrate-003-decks.sql`, `migrate-004-deck-shares.sql`, `migrate-005-delete-account.sql`, `migrate-006-api-tokens.sql`, `migrate-007-api-tokens-write.sql`, `migrate-008-change-source.sql` e `migrate-009-api-protection.sql`)

Connection string (default):

`postgresql://koollector:koollector@localhost:5432/koollector`

Per **resettare** DB e rieseguire gli script di init:

```bash
npm run db:reset
```

## API

```bash
npm run dev:api
```

I valori di sviluppo sono in `apps/api/.env`, che è versionato: non metterci segreti reali. In produzione imposta `NODE_ENV=production`, `DATABASE_URL`, `JWT_SECRET` e `GOOGLE_CLIENT_IDS` come variabili d'ambiente. `PUBLISHER_NAME` e `CONTACT_EMAIL` sono pubblici: finché mancano, `/privacy` e `/elimina-account` rispondono 503.

Endpoint: `http://localhost:4000/graphql`  
WebSocket subscriptions: `ws://localhost:4000/graphql`

### Schema GraphQL (sync)

Allineato a `apps/mobile/src/graphql/sync.gql.ts`:

- **`Query.health`** — verifica che l’API risponda e il DB sia raggiungibile
- **`Query.pullChanges`** — legge `changes` dopo `sinceCursor` per le `collectionIds` richieste
- **`Mutation.createCollection`** — crea la collezione e registra chi la crea come `owner`; ripetibile con lo stesso ID. L'ID di un altro utente è rifiutato con `FORBIDDEN`: è quello della sua collezione personale
- **`Mutation.pushEvents`** — registra `sync_events` (idempotente su `event_id`) e appende righe in `changes`. `ACKED` = salvato; `FAILED` = solo quell'evento non è valido, gli altri restano
- **`Subscription.ping`** — heartbeat ogni ~2s (utile per provare il link WS dal client)

Permessi (`collection_members.role`):

| Ruolo | Legge | Scrive |
|---|---|---|
| `owner` (chi ha creato la collezione) | sì | sì |
| `member` | sì | sì |
| `viewer` | sì | no |

Se anche una sola collezione della richiesta non è accessibile, l'intera richiesta è rifiutata con codice `FORBIDDEN` e l'elenco in `extensions.collectionIds`. Una collezione inesistente dà lo stesso errore.

### API online

`apps/api/api/index.ts` è l'ingresso per Vercel (`https://koollector-api.vercel.app`), che ripubblica a ogni modifica di `main`. Espone:

- `/health`, `/auth/exchange`, `/invito`, `/privacy` e `/elimina-account`, senza accesso;
- `/graphql`, solo con una sessione valida (altrimenti 401), fino a 1 MB per richiesta e 500 eventi per `pushEvents`. Non ci sono subscription: su Vercel il WebSocket non è disponibile.

Il database è su Supabase, nello schema privato `koollector`. Gli script sono `scripts/prod-setup.sql`, `scripts/prod-002-sync.sql`, `scripts/prod-003-decks.sql`, `scripts/prod-004-deck-shares.sql`, `scripts/prod-005-delete-account.sql`, `scripts/prod-006-api-tokens.sql`, `scripts/prod-007-api-tokens-write.sql`, `scripts/prod-008-change-source.sql` e `scripts/prod-009-api-protection.sql`; l'API usa il ruolo `koollector_api`, che non può cancellare né riscrivere le modifiche. L'unica cancellazione ammessa è la funzione `delete_account`, che elimina un account intero. Una nuova tabella va aggiunta sia lì sia negli script locali. `scripts/verify-personal-collections.sql` controlla, con soli conteggi, che ogni collezione personale sia del suo titolare.

Come si aprirà l'API ad altri applicativi: `docs/api/credenziali-e-contratto.md`, che dice anche che cosa è già attivo. Gli agenti si collegano come spiegato in `docs/api/mcp.md`. Come sospenderli e che cosa resta registrato: `docs/api/protezioni.md`.

## Mobile

```bash
npm install
npm run dev:mobile
```

L'accesso con Google usa codice nativo, quindi **Expo Go non basta**: serve una development build, con `npm run ios -w apps/mobile` o `npm run android -w apps/mobile` (Xcode o Android Studio installati).

L'API viene cercata su `localhost` (iOS) o `10.0.2.2` (emulatore Android). Su un telefono fisico imposta `EXPO_PUBLIC_API_HOST` in `apps/mobile/.env.local`.

### Accesso con Google

Registrazione e accesso sono lo stesso gesto: il primo ingresso con un account Google crea l'utente, i successivi lo riconoscono. La sessione dura 24 ore.

In [Google Cloud Console](https://console.cloud.google.com/apis/credentials), nello stesso progetto, configura la schermata di consenso e crea tre client ID OAuth:

| Tipo | Dati richiesti | Dove va |
|------|----------------|---------|
| Web | origini JavaScript: vedi «Versione web» | `GOOGLE_CLIENT_IDS` in `apps/api/.env` **e** `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` in `apps/mobile/.env` |
| iOS | bundle ID `com.koollector.app` | `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` in `apps/mobile/.env` |
| Android | package `com.koollector.app` e impronta SHA-1 | da nessuna parte: basta che esista |

Crea un client Android per ogni impronta SHA-1 usata (debug, release, Play Store): `npx @react-native-google-signin/config-doctor` le ricava. Dopo aver cambiato il client ID iOS rigenera la build con `npx expo prebuild --clean`.

### Uso senza account

«Continua senza account» crea una sessione locale (`GUEST` in `src/auth/storage.ts`): stesse schermate, archivio `koollector-guest.db`, nessuna chiamata al server. Solo la condivisione dei mazzi chiede di accedere. Chi accede dopo trova «Porta nel tuo account»: le copie si sommano a quelle online, poi l'archivio senza account si svuota (`src/auth/guest.ts`).

### Lingue

L'app è in italiano, e in inglese sui telefoni impostati in un'altra lingua. I testi si scrivono in italiano nel codice con ``t`…` ``; la frase inglese va in `src/i18n/en.ts`, e un test fallisce se ne manca una. I testi dei report restano nella lingua in cui sono stati scritti.

### Collezione

La navigazione ha quattro sezioni, in `app/(tabs)/`: Collezione, Mazzi, Profilo e Impostazioni. Conta la larghezza della finestra (`src/layout/sizeClass.ts`), non il dispositivo:

| Larghezza | Menu | Contenuto |
|---|---|---|
| meno di 600 | barra in basso | una schermata alla volta |
| da 600 | barra laterale | una schermata alla volta |
| da 840 | barra laterale | elenco e dettaglio affiancati |
| da 1200 | menu con i nomi | carte a griglia (o elenco) e dettaglio |

I telefoni restano in verticale, i tablet ruotano. La sincronizzazione sta in `src/sync/SyncContext.tsx`: parte all'apertura, al ritorno nell'app e pochi secondi dopo una modifica.

`app/(tabs)/index.tsx` è la Collezione: elenco delle carte possedute, ricerca per nome su [Scryfall](https://scryfall.com/docs/api) (anche in italiano) e quantità. Toccando una carta posseduta si apre `app/card.tsx`: immagine, retro, costo, testo e copie per edizione, leggibili anche senza rete. Da lì, o toccando una carta nuova, si arriva a `app/editions.tsx`, con le stampe in ogni lingua e le loro immagini. La logica è in `src/collection/`.

I mazzi sono in `app/(tabs)/decks.tsx`. I mazzi si importano dal pacchetto JSON della factory (`app/import-decks.tsx`, controllo in `src/decks/importPackage.ts`): il file entra intero o per niente, e reimportarlo aggiorna i mazzi. `app/deck.tsx` mostra ventaglio, numeri e lista con i colori dell'illustrazione, calcolati per il tema scelto (`src/decks/deckTint.ts`). I mazzi non cambiano la collezione e seguono l'account: `src/sync/syncDecks.ts` li manda e li riceve con `saveDeck` e `pullDecks`. Se due dispositivi cambiano lo stesso mazzo vince l'ultimo; una rimozione arriva ovunque.

«Crea un mazzo» apre `app/build.tsx`: comandante, poi carte della collezione entro i suoi colori e nel numero di copie ammesso (regole in `src/decks/build.ts`). Si possono modificare solo i mazzi creati nell'app (`origine: "app"`).

Un mazzo si condivide in sola lettura con un invito (`app/share.tsx`, regole in `apps/api/src/graphql/shares.ts`): vale per una persona e per 7 giorni. Il link porta a `/invito` sull'API, che apre `koollector://invite` (`app/invite.tsx`); il segreto sta dopo «#» e non arriva al server con la pagina. Chi è invitato riceve solo i campi elencati in `SHARED_FIELDS`: le altre parti del report parlano della collezione del proprietario. Un campo nuovo va aggiunto lì solo se non rivela le carte possedute.

«Aggiungi» apre `app/add.tsx`, l'inserimento a mano: nome, carta, edizione.

- Ogni utente ha una collezione personale, con lo stesso ID dell'utente, creata sul server alla prima sincronizzazione.
- Le modifiche si salvano subito sul telefono, anche senza rete. L'app sincronizza all'apertura, quando ci torni e con il pulsante delle due frecce.
- Una carta è identificata dall'ID Scryfall della stampa: edizione, numero e lingua hanno quantità separate. `oracle_id` raggruppa le stampe della stessa carta.
- Le carte salvate dalla versione 1.1.0 non hanno edizione: compaiono come «Edizione da scegliere» e si assegnano una copia alla volta, senza cambiare il totale.
- Le immagini si mostrano intere e solo da `cards.scryfall.io`. Restano sul telefono dopo la prima visualizzazione.
- Una carta tolta resta con quantità 0, così vince la modifica più recente anche per le rimozioni.
- La sessione scaduta si rinnova da sola con Google. Se non riesce, le carte restano visibili e l'app chiede di rientrare.

### Importazione

`app/import.tsx` legge un CSV (per esempio quello di ManaBox) o una lista di testo «2 Nome (SET) 123», cerca le carte su Scryfall e mostra un riepilogo prima di salvare.

- Le colonne riconosciute sono in `src/collection/importFile.ts`. Servono almeno `Name` e `Quantity`; `Scryfall ID`, oppure `Set code` e `Collector number`, indicano l'edizione, `Language` la lingua.
- Se l'edizione indicata non si trova o il nome non corrisponde, la carta entra come «Edizione da scegliere». Nulla si sceglie al posto dell'utente.
- L'importazione **non somma**: porta la collezione almeno alle quantità del file. Ripetere lo stesso file non cambia nulla; un file più preciso assegna le edizioni mancanti.

Con 1.198 righe (1.822 carte) l'app invia 6 richieste da circa 120 KB. In locale, con 4 ms di ritardo verso il database, durano circa 4 secondi l'una; i limiti di Vercel sono 300 secondi e 4,5 MB, quello dell'API 1 MB.

### Ricerca e filtri

La ricerca guarda prima nella collezione, poi propone da Scryfall le carte da aggiungere. I filtri (colore, tipo, lingua, edizione) riguardano solo la collezione: dentro un gruppo basta una scelta, i gruppi scelti devono valere tutti.

I colori si scelgono con i simboli di mana (`assets/images/mana`, da Scryfall; quello di «Multicolore» è disegnato qui). Da soli, ne basta uno; con «Multicolore» la carta deve avere più colori e tutti quelli scelti. Una carta ibrida conta per entrambi i suoi colori, come su Scryfall. I simboli e le immagini sono di Wizards of the Coast: la nota della Fan Content Policy è in fondo alle Impostazioni e non va tolta.

Colori e tipi non fanno parte della collezione. `src/collection/details.ts` li scarica da Scryfall una volta sola e li tiene nella tabella locale `card_details`, che non si sincronizza.

### Aspetto

I temi sono quelli di [SoliDS](https://github.com/soli92/solids) (`@soli92/solids/tokens`): colori, caratteri e raggi. Si scelgono in `app/(tabs)/settings.tsx`; «Come il dispositivo» alterna Chiaro e Scuro.

- `src/theme/themes.ts` traduce i token per React Native, `src/theme/ThemeContext.tsx` conserva la scelta. La scelta resta sul telefono e vale per tutti gli account.
- Le schermate prendono i colori da `useColors()`: nessun colore scritto a mano, tranne nel pulsante di Google e sopra la fotocamera.
- I test controllano che ogni tema abbia un contrasto di almeno 4,5:1 per i testi e 3:1 per i bordi. Se SoliDS aggiunge un tema, il test fallisce finché non ha un nome in `THEME_LABELS`.
- I caratteri sono file inclusi nella build (`expo-font` in `app.json`). Un carattere nuovo richiede di rigenerarla.

### Versioni

I numeri sono in `apps/mobile/app.json`; quelli nei `package.json` non si usano.

- `version` cambia una volta per rilascio, cioè quando il lavoro si unisce a `main`: il secondo numero per le novità, il terzo per le sole correzioni.
- `android.versionCode` cresce a ogni APK, anche di prova, e non torna mai indietro: Android rifiuta un numero più basso.
- Dopo l'unione, il commit su `main` riceve il tag `vX.Y.Z`.

APK di prova e AAB per Google Play: `scripts/release-android.sh`, con le istruzioni in testa al file.

Le Impostazioni mostrano entrambi, per esempio «Versione 1.4.0 (12)».

### Marchio

Il logo è un drago arrotolato attorno alla sua carta, colore Vinaccia (fondo `#6A1B3F`, drago `#FFF1F5`, carta `#FF9A6B`). Master, decisioni e regole d'uso sono in `design/logo/`. Le immagini in `apps/mobile/assets/images` si rigenerano con `node design/logo/consegna/esporta.cjs`: non modificarle a mano. Dentro l'app logo e drago prendono i colori del tema (`components/logo.tsx`). Le icone dei comandi vengono tutte da AntDesign: si passa il nome ai pulsanti di `components/buttons.tsx`. I marchi Koollector e Soli non rientrano nella licenza MIT del codice.

### Scansione

`app/scan.tsx` fotografa una carta alla volta e aggiunge solo dopo la conferma dell'utente.

- `modules/text-reader` è un piccolo modulo nativo su ML Kit: legge il testo sul telefono, senza inviare la foto. **C'è solo su Android**: altrove il pulsante non compare.
- `src/scan/identify.ts` ricava set, numero e lingua dalla riga in basso («U 0208», «TRK • IT») e li confronta con il nome. Se il nome non conferma, chiede di controllare. Se legge solo il nome, l'edizione resta da scegliere.
- Alle carte stampate prima del 2015 manca la sigla del set: si riconoscono dal nome.

### SQLite locale

`apps/mobile/src/db/db.ts` definisce `collections`, `cursor_store`, `owned_cards`, `outbox`. `cursor_store` tiene un cursore per collezione (`serverCursor:<id>`).

Ogni account ha il suo file, `koollector-<id utente>.db`, aperto al primo uso con `getDb(userId)`. Uscire non cancella nulla: le modifiche non inviate ripartono quando rientra lo stesso account.

## Sviluppo full stack

Terminale 1 — DB (se usi Docker):

```bash
npm run db:up
```

Terminale 2 — API + Expo:

```bash
npm run dev
```

## Script root (riepilogo)

| Script | Azione |
|--------|--------|
| `npm run dev` | API + mobile in parallelo (`concurrently`) |
| `npm run dev:api` | Solo `apps/api` |
| `npm run dev:mobile` | Solo Expo (`apps/mobile`) |
| `npm run db:up` / `db:down` / `db:reset` | Docker Compose Postgres |
| `npm run typecheck:api` / `typecheck:mobile` | `tsc` sull’API / sull'app |
| `npm run test:api` | Test dell'API su Postgres vero (`TEST_DATABASE_URL`, predefinito: quello di Docker), in uno schema temporaneo |
| `npm run test:mobile` | Test della sincronizzazione dell'app, con SQLite di Node e server simulato |

## Struttura workspace

Solo `apps/*` (non esiste una cartella `packages/` condivisa al momento).

## CI e changelog

Non sono definiti workflow GitHub Actions in questo repo: esegui `typecheck:api` e test manuali come da script. Nessun **CHANGELOG** generato automaticamente; usa commit chiari o aggiungi in futuro Changesets / semantic-release se serve.

## Licenza

Vedi `LICENSE`.

## Versione web

`npm --workspace apps/mobile run web` in sviluppo; `npx expo export -p web` da `apps/mobile` per la pubblicazione.

- **Google Cloud** → client OAuth «web» → **Origini JavaScript autorizzate**: l'indirizzo del sito e, in sviluppo, `http://localhost` e `http://localhost:8081`. Senza, Google non mostra il pulsante.
- **API online**: `WEB_ORIGINS` con gli indirizzi ammessi, separati da virgole (es. `https://esempio.it`). Senza, il browser rifiuta le risposte. L'app sul telefono non ne ha bisogno.
- Non aggiungere le intestazioni COOP/COEP: bloccano la finestra di accesso di Google.
