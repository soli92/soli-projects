---

# AI Log — Koollector

Memoria di sviluppo AI-assisted. Annotazioni sui prompt, decisioni e pattern emersi costruendo questo progetto con il supporto di AI.

## Overview del progetto

Monorepo **GraphQL (Apollo) + Express + Postgres** (`apps/api`, porta 4000) e **Expo** mobile con SQLite/Apollo. Node **22+** (`npm` workspaces). Contesto in **`AGENTS.md`**.

**Aggiornamento 2026-04-27** — Soli Prof (RAG) / documentazione: questo repository è in **[soli-prof `CORPUS_REPOS`](https://github.com/soli92/soli-prof/blob/main/lib/rag-service/config.ts)**. Un webhook **`push`** verso `https://soli-prof.vercel.app/api/webhooks/github` può attivare re-ingest (HMAC, segreto lato Soli Prof / GitHub). I test in workspace `apps/api` e mobile **non** dipendono da quel flusso. Riferimenti: [soli-prof `AGENTS.md`](https://github.com/soli92/soli-prof/blob/main/AGENTS.md), `setup-webhooks.sh` nel repo Soli Prof.

---

---

## Aggiornamento 2026-05-06 — LLM Wiki context refinement

- Aggiornati `docs/wiki/wiki/index.md` e `docs/wiki/wiki/log.md` per allineare il wiki al contesto reale del repository.
- Snapshot iniziale e pagine top-level resi coerenti con `AGENTS.md`, `README.md` e questo `AI_LOG.md`.
- Nessun ingest di sorgenti effettuato: aggiornamento solo strutturale/documentale.

---

## Aggiornamento 2026-12-23 — Registrazione e accesso con Google

- Accesso con `@react-native-google-signin/google-signin` al posto di `expo-auth-session`: Google non supporta più i ritorni con schema personalizzato su Android. Serve una development build.
- Il primo ingresso crea l'utente. Corretto l'upsert, che falliva sempre perché l'indice `idx_users_provider_id` è parziale.
- `JWT_SECRET` e `GOOGLE_CLIENT_IDS` senza valori di ripiego: senza il secondo il server accetterebbe token emessi per altre app.
- `npm run dev:api` usa `tsx`: `ts-node-dev` non avvia moduli ESM.

---

## Aggiornamento 2026-12-23 — Permessi sulle collezioni e conferme di `pushEvents`

- `pullChanges` e `pushEvents` controllano `collection_members` (`apps/api/src/graphql/access.ts`); ruoli `owner`, `member`, `viewer`. Nuova mutation `createCollection`.
- `pushEvents` usa un SAVEPOINT per evento: prima un evento non valido annullava tutto il gruppo, anche gli eventi già confermati.
- `pullChanges` ordinava il cursore come testo (`"10"` prima di `"9"`) e poteva saltare modifiche oltre le 200 righe.

---

## Aggiornamento 2026-12-23 — Sincronizzazione senza modifiche perse

- `pushEvents` mette in fila le scritture con un lock (`pg_advisory_xact_lock`): i cursori diventano visibili in ordine anche con scritture contemporanee.
- L'app tiene un cursore per collezione e scarica tutte le pagine: una collezione aggiunta dopo riceve anche lo storico.
- Nuovo `npm run test:mobile` (SQLite di Node al posto di `expo-sqlite`).
- Un archivio SQLite per account (`getDb(userId)`), al posto del file unico `koollector.db`. `syncOnce` riceve la sessione e ne usa sia l'archivio sia il token, anche se nel frattempo si cambia account.

---

## Aggiornamento 2026-12-23 — Sincronizzazione nell'API online

- `/graphql` è esposto anche online, solo con una sessione valida: il controllo avviene prima di leggere il corpo della richiesta. Limiti: 1 MB, 500 eventi, 300 token per query; niente introspezione, errori interni non mostrati.
- `scripts/prod-002-sync.sql` crea le tabelle nello schema privato. `public-app.test.ts` usa gli script online e il ruolo limitato, quindi un permesso mancante fa fallire i test.

---

## Aggiornamento 2026-12-23 — Prima schermata della collezione (app 1.1.0)

- `app/index.tsx` sostituisce le schermate di esempio di Expo, rimosse con i loro componenti. Ricerca su Scryfall, quantità, stato della sincronizzazione.
- La tabella locale `owned_cards` ha ora chiave `(collection_id, card_id)` e il nome della carta, per l'elenco senza rete. Nessuna migrazione: nessuna versione distribuita la usava.
- Due telefoni che cambiano la quantità della stessa carta: vince la modifica più recente, le quantità non si sommano.
- `loadSession` restituisce anche le sessioni scadute, per aprire l'archivio senza rete; `freshSession` le rinnova prima di parlare con il server.

---

## Aggiornamento 2026-12-23 — Edizione, lingua e immagini (app 1.2.0)

- `cardId` è ora l'ID Scryfall della stampa, non più l'`oracle_id`. Nessuna modifica al server: la chiave è scelta dall'app.
- L'archivio locale della 1.1.0 riceve le nuove colonne all'apertura. Le modifiche inviate da una 1.1.0 non cancellano l'edizione.
- `listCards` attende le modifiche in corso: tornando subito indietro dopo un «+» l'elenco mostrava la quantità vecchia.
- Non ancora distinte: versione foil e condizioni della carta.

---

## Aggiornamento 2026-12-23 — Importazione da file (app 1.3.0)

- `planImport` calcola le modifiche senza sommare; `importCards` le scrive con una sola istruzione SQL (`json_each`), quindi entrano tutte o nessuna. Anche i download della sincronizzazione usano la stessa scrittura a gruppi.
- Nuove dipendenze: `expo-document-picker`, `expo-file-system`.
- Scryfall: al massimo 75 carte per richiesta, due richieste al secondo, ricerche sotto i 1000 caratteri.

---

## Aggiornamento 2026-12-24 — Filtri e scansione (app 1.4.0)

- Filtri per colore, tipo, lingua ed edizione; la ricerca ignora accenti e punteggiatura.
- Scansione con `expo-camera` e il modulo locale `text-reader` (ML Kit, modello latino incluso). Scartato `@infinitered/react-native-mlkit-text-recognition`: portava un secondo React e dipendenze di test.
- Misura su 28 immagini Scryfall lette con Tesseract, non con ML Kit: 21 stampe esatte (9 da confermare), 2 solo per nome, 5 non lette, 0 sbagliate.

---

## Aggiornamento 2026-12-24 — Temi di SoliDS (app 1.5.0)

- 12 temi più «Come il telefono», scelti dalla nuova schermata Impostazioni, dove si è spostato anche «Esci».
- Usati i ruoli `color.role` di SoliDS e non `color.text`/`color.primary`: hanno coppie testo/sfondo dichiarate, tutte sopra 4,5:1.
- I fogli di stile e i componenti di SoliDS sono per il web: qui servono solo i token.
- Tolti `constants/theme.ts` e `hooks/`, rimasti dal modello di Expo.

---

## Aggiornamento 2026-12-24 — Simboli di mana e combinazioni di colori (app 1.6.0)

- «Multicolore» insieme ad altri colori ora restringe (Rosso + Verde + Multicolore = carte con entrambi). Prima si sommava, e la combinazione non si poteva cercare.
- Simboli in PNG e non in SVG: niente libreria in più per disegnarli.

---

## Aggiornamento 2026-12-24 — Logo (app 1.7.0)

- Icona, schermata di avvio, favicon e schermata di accesso con il logo di Koollector al posto delle immagini di esempio di Expo.
- Il logo di accesso è in due PNG a un solo colore, uno per il punto: così segue il tema senza una libreria per gli SVG.

## Aggiornamento 2026-12-24 — Nuovo segno (app 1.7.1)

- «Nove tasche» abbandonata: Kollect, app per carte sull'App Store, ha un'icona con la stessa idea. Il nuovo segno è un drago arrotolato a spirale attorno a una carta, scelto dall'utente al quarto giro.
- Prima di disegnare si guardano le icone del settore: `design/logo/tests/anteriorita.md`.

## Aggiornamento 2026-12-24 — Logo e icone dentro l'app (1.8.0)

- Drago accanto al titolo, nella collezione vuota, a fine importazione e nella richiesta della fotocamera. Logo completo e versione in fondo alle Impostazioni.
- Icone in tutti i comandi, da una sola famiglia (AntDesign). «Sincronizza» è solo un'icona, con il nome per i lettori di schermo.

## Aggiornamento 2026-12-24 — Versione riportata a 1.3.0

- Le versioni da 1.3.0 a 1.8.0 citate sopra e nei commit erano APK di prova, mai rilasciati: tutto quel lavoro esce come **1.3.0**. La regola è nel README, «Versioni».
- Tag ancora da creare a mano su GitHub: `v1.1.0` su `52a9ea4`, `v1.2.0` su `a6cf07d`, e `v1.3.0` dopo l'unione a `main`. L'ambiente di sviluppo remoto può inviare solo il ramo di lavoro.

## Aggiornamento 2026-12-24 — Collezione personale non occupabile da altri

- `createCollection` accettava l'ID di un altro utente, cioè quello della sua collezione personale: chi lo conosceva poteva crearla per primo, leggerla e bloccarne il titolare. Ora risponde `FORBIDDEN`. Nessuna modifica al database né all'app.

## Aggiornamento 2026-12-24 — Dati delle carte senza rete, contratto dell'API

- `card_details` conserva anche nome, costo, testo e valori di ogni faccia: servono al dettaglio della carta e ai mazzi. Gli archivi della 1.3.0 si completano da soli al primo avvio con la rete; intanto i filtri continuano a funzionare.
- Le facce non sono i lati: avventure e carte divise hanno due facce e un'immagine sola (`twoSided`).
- `docs/api/credenziali-e-contratto.md`: decisioni per aprire l'API ad altri. Prima di accettare scritture da terzi il server deve controllare il contenuto degli eventi: oggi una carta senza nome fermerebbe la sincronizzazione su tutti i telefoni.
- `scripts/verify-personal-collections.sql`: conta le collezioni personali che non sono del loro titolare.

## Aggiornamento 2026-12-24 — Dettaglio della carta e archivio dei mazzi

- Toccare una carta posseduta apre il dettaglio; una carta nuova porta ancora alle edizioni, perché lì si aggiunge.
- Senza edizione si mostra una stampa scelta da Scryfall, con la scritta «Una stampa di esempio»: più di metà della collezione non ha edizione e resterebbe senza immagine. L'edizione salvata non cambia.
- 63 simboli di mana in PNG (64 px, da Scryfall). Esclusi quelli senza fondo, invisibili sui temi scuri.
- Mazzi: una tabella sola, con il mazzo in JSON. Una seconda tabella per le carte avrebbe richiesto due scritture da tenere insieme. Mancano ancora importazione ed elenco.
- Regola confermata: ogni credenziale vede solo le collezioni del suo titolare, anche con il futuro server MCP.

## Aggiornamento 2026-12-24 — Mazzi: importazione, elenco e pagina (1.4.0)

- Elenco con la carta intera del comandante, non il ritaglio dell'illustrazione: il ritaglio chiede di citare l'artista, che il pacchetto non riporta.
- Tinte da OKLCH a esadecimale, con contrasto di almeno 4,5:1 verificato in ogni tema.
- «Condividi la lista» usa il pannello di sistema, senza una nuova dipendenza per copiare.
- Il dettaglio della carta elenca i mazzi che la usano. Mancano le altre sezioni dei report: carte per tipo, fonti di mana, giudizi, scambi.

## Aggiornamento 2026-12-24 — Navigazione per telefono, tablet e desktop

- Quattro sezioni sempre raggiungibili. Il menu laterale sta accanto a tutte le schermate, anche a quelle aperte sopra le sezioni; la barra in basso solo nelle sezioni.
- I pulsanti − e + sono nel dettaglio della carta, non più nell'elenco. Le modifiche partono da sole dopo tre secondi, insieme.
- `expo-screen-orientation` tiene in verticale i soli telefoni: `app.json` non distingue i tablet.
- Il ventaglio dei mazzi è diventato un arco sotto il comandante, per la regola di Scryfall su artista e copyright.
- Le carte senza edizione mostrano la stampa di esempio anche nell'elenco e nella griglia.
- Da fare con la versione web: nel browser «indietro», dopo il passaggio da una carta a un'altra sezione, esce dall'app.

## Aggiornamento 2026-12-24 — Mazzi online e inserimento a mano

- I mazzi hanno una tabella propria, non il registro `changes`: quello conserva ogni modifica, e un mazzo pesa circa 50 kB. Qui resta solo l'ultima versione.
- La colonna è `json`, non `jsonb`, che riordina i campi e farebbe sembrare diverso un mazzo identico.
- Il server controlla ID, nome, dimensione (500 kB) e numero (300 per utente). Il contenuto completo lo controlla l'app quando lo riceve, con le stesse regole del pacchetto.
- I mazzi già salvati salgono da soli al primo avvio.
- L'API va pubblicata prima di distribuire l'app: senza `saveDeck` la sincronizzazione risulta non riuscita.
- «Aggiungi» accanto a «Scansiona»: l'inserimento a mano esisteva solo dentro la ricerca della collezione, e non si trovava.

## Aggiornamento 2026-12-24 — Condivisione dei mazzi

- Una sola tabella, `deck_shares`: la riga è un invito finché non ha un destinatario, poi è il suo accesso.
- Del segreto si conserva solo l'impronta: perso il link, se ne crea un altro.
- I testi del report citano le carte possedute («Collezione: 1799 pezzi…»). Il server manda agli invitati un elenco chiuso di campi, non il mazzo intero.
- Rimuovere un mazzo chiude gli accessi: reimportandolo, chi lo vedeva non lo ritrova.
- Il link passa da una pagina https perché le app di messaggistica non rendono toccabile `koollector://`. L'apertura diretta richiede l'impronta della firma di Google Play: si aggiunge con la pubblicazione.
- Il nome mostrato non è mai l'email, che Google usa come nome quando manca.

## Aggiornamento 2026-12-24 — Mazzi composti nell'app e indicatori di caricamento

- Un mazzo creato nell'app ha lo stesso formato di quelli dei report: elenco, sincronizzazione e condivisione non distinguono.
- Identità di colore e valore di mana arrivano da Scryfall. Ricavarli dal testo sbagliava 5 carte su 638 (retro colorati, formati nuovi). Al primo avvio l'app riscarica i dati delle carte possedute.
- Le terre base sono sempre disponibili, anche se non registrate.
- Un solo comandante: compagni e sfondi non sono gestiti. Le carte vietate non sono segnalate.
- `components/loading.tsx` compare dopo 250 ms, per non lampeggiare. Su un dispositivo nuovo collezione e mazzi mostrano il caricamento, non «vuoto», fino alla prima sincronizzazione.

## Aggiornamento 2026-12-24 — Uso senza account, inglese, eliminazione dell'account (app 1.6.0)

- L'account non è più obbligatorio: lo chiedevano la Fan Content Policy e la regola 5.1.1(v) di Apple. Chi non accede ha un archivio locale e non parla con il server.
- Il passaggio dei dati all'account parte solo da un tocco e solo dopo una sincronizzazione riuscita: le copie si sommano, e senza quelle online la somma sarebbe sbagliata.
- `allowBackup` è spento: senza account, disinstallare l'app cancella i dati. L'app lo dice in tre punti.
- Nel browser due archivi SQLite aperti insieme falliscono: `getDb` li apre uno alla volta.
- La traduzione usa la frase italiana come chiave, senza librerie. La lingua si legge all'apertura.
- `delete_account` è una funzione `security definer`: il ruolo dell'API continua a non avere DELETE.
- Con `renew: true` lo scambio del token non ricrea un account eliminato da un altro dispositivo.
- Da fare per iOS: revocare il token di Apple quando si elimina l'account.

## Aggiornamento 2026-12-25 — Accesso con Google nel browser

- Il pulsante lo disegna Google (Google Identity Services): sul web non dà il token a un pulsante nostro. Il client ID è lo stesso del telefono, quindi la verifica sul server non cambia.
- Sessione in `localStorage`. Rischio accettato: uno script estraneo nella pagina potrebbe leggerla, ma leggerebbe anche l'archivio locale. Il token dura 24 ore.
- Nel browser la sessione non si rinnova da sola: ogni 24 ore si rientra dal Profilo, senza perdere le modifiche in attesa. L'app continua a funzionare in locale.
- All'uscita l'archivio si cancella. Si annota chi è uscito, si ricarica la pagina e si cancella all'avvio: nessuna sincronizzazione in corso può riscriverlo. Se restano modifiche da inviare, prima si avvisa.
- `Alert` di React Native nel browser non fa nulla: si importa da `components/alert`.
- `expo-sqlite` chiede COOP/COEP solo per le chiamate sincrone. L'unica era il tema, che ora sul web sta in `localStorage`: quelle intestazioni bloccherebbero la finestra di Google, quindi non vanno aggiunte.
- Esportazione web a pagina singola: il prerender statico fallisce con Apollo.
- Una scheda alla volta (`src/tabLock.ts`, Web Locks): SQLite nel browser tiene i file aperti in esclusiva. La seconda scheda lo dice e può subentrare; l'altra si ricarica e aspetta.
- «Indietro» usciva dal sito passando da una schermata aperta sopra a un'altra sezione: `dismissTo` sostituiva la Collezione nella cronologia. Nel browser si torna prima alle sezioni e poi si cambia, in due passaggi separati.
- «Avanti» del browser ricrea i componenti dalla radice: lo stato della scheda unica sta fuori da `OnlyTab`, altrimenti la pagina resta su «Un momento…».
- Stati per i lettori di schermo: nel browser `accessibilityState` non arriva alla pagina; `components/a11y.ts` aggiunge l'attributo `aria-*` giusto.
- Attesa con il marchio (`components/turning-mark.tsx`): la carta si gira e il drago fa un cenno; accanto a un testo si gira solo la carta. Ferma se il sistema riduce i movimenti. Nel browser `public/index.html` la mostra già prima che arrivi il codice.
- Navigazione privata di Safari e Firefox: manca l'archivio locale (OPFS). L'app lo dice invece di restare in attesa.
- Installabile dalla schermata Home: `public/` contiene pagina, manifest e icone. Senza service worker: senza rete il sito non si apre.
- Caratteri dei temi: il plugin `expo-font` li mette solo nelle app native. Nel browser li scarica `src/theme/loadFonts.web.ts`, solo per il tema in uso (nelle Impostazioni anche quelli dei titoli degli altri); un test confronta l'elenco con `app.json`.

## Aggiornamento 2026-12-25 — Pagina del mazzo: carta per carta e fonti di mana

- `src/decks/mana.ts` fa lo stesso conto della vetrina della factory; il test lo confronta su due mazzi veri (`mana.fixture.json`, senza nomi).
- Nei mazzi composti nell'app `produce` è vuoto: la sezione del mana si omette, perché mostrerebbe zero fonti.
- Le carte non si sovrappongono come nella vetrina: artista e copyright devono restare visibili. Le immagini sono quelle piccole, perché un mazzo ne mostra più di settanta insieme.
- «La lista» resta per il testo da inviare, ma parte chiusa.
- Nei testi del report i nomi delle carte si toccano (`src/decks/richText.ts`), con le regole della vetrina. Nei mazzi condivisi giudizi e lavori mancano: il server non li manda, perché parlano della collezione del proprietario.
- Scambi e carte da cercare sono proposte del report: l'app non cambia il mazzo né la collezione. Nessun prezzo.

## Aggiornamento 2026-12-25 — Il mazzo contro la collezione

- `src/decks/ownership.ts` confronta per `oracleId`, in sola lettura e senza rete; si ricalcola a ogni ritorno sulla pagina.
- «Condivisa» solo se le copie non bastano per tutti i mazzi. Nella collezione reale 51 carte stanno in più mazzi, ma le copie bastano: segnalarle tutte sarebbe un falso allarme.
- Le terre base non risultano mai mancanti, come quando si compone un mazzo.

## Aggiornamento 2026-12-25 — Partita al tavolo (EP-040)

- Nuova sezione «Partita»: punti vita, danni da comandante, veleno, energia, esperienza, monarca e iniziativa, da soli o per tutto il tavolo (2-6 giocatori, riquadri girati verso chi gioca).
- Le partite sono nella tabella locale `games`: non si sincronizzano. Passano all'account insieme a carte e mazzi salvati senza.
- Lo storico conta partite e vittorie di chi usa l'app, in tutto e per mazzo.

## Aggiornamento 2026-12-26 — Token digitali (EP-040)

- «I miei token», dalla sezione «Partita» e dalla partita in corso: i token e gli emblemi che un mazzo puo' creare (campo `all_parts` di Scryfall), la ricerca di qualsiasi altro e le copie di carte.
- In campo i token uguali stanno in un gruppo con quantita', tappati e segnalini. Il campo si svuota quando inizia una nuova partita.
- I token di un mazzo si scaricano una volta (tabella locale `deck_tokens`).
- Ogni richiesta a Scryfall fallisce dopo 15 secondi senza risposta, invece di restare appesa.

## Aggiornamento 2026-12-26 — Campo dei token (1.9.0) e mana nei mazzi composti

- Token: i gruppi si distinguono per contenuto (`keyOf`) e si dividono e riuniscono da soli. `readBoard` legge anche i campi salvati prima della 1.9.0.
- `card_details.produces`: mana prodotto, da Scryfall. NULL nelle righe precedenti; si completa solo per le terre dei mazzi composti nell'app, all'apertura del mazzo.
- Il dato non entra nel mazzo salvato: vale anche per quelli già composti e per quelli condivisi. Se manca una terra, la sezione sul mana non si mostra.

## Aggiornamento 2026-12-26 — Segnapunti per orologio (`apps/wear` 1.0.0)

- App nativa in Kotlin per Wear OS 3+, senza telefono e senza rete. Stesso `applicationId` dell'app per telefono; `versionCode` da 1 000 001.
- `Game.kt` ripete le regole di `apps/mobile/src/game/game.ts`: un cambio in uno va portato nell'altro.
- Lo scorrimento laterale non chiude l'app, di proposito: al tavolo si sfiora lo schermo. Si esce dal menu «Partita».

## Aggiornamento 2026-12-26 — Partita condivisa tra telefono (1.13.0) e orologio (1.1.0)

- Le due app si scambiano la partita intera con il Data Layer di Wear OS, un dato per partita (`/koollector/game/<id>`): `apps/mobile/modules/watch` e `src/game/watch.ts`, `apps/wear` `PhoneLink.kt`. Serve lo stesso `applicationId` e la stessa firma.
- `Game.rev` cresce a ogni modifica: tra due copie vale la piu' alta; a parita' eliminazione, poi telefono. Chi riceve una partita finita o eliminata la salva e toglie il dato.
- Il formato e' uno solo: `apps/wear/app/src/test/resources/partita.json` e' letto dai test di tutte e due le app. Un campo nuovo in `Game` va aggiunto li' e in `Game.kt`.
- `res/raw/keep.xml` protegge `android_wear_capabilities`: senza, la riduzione del pacchetto la toglie e il telefono non vede l'orologio.

## Aggiornamento 2026-12-26 — Orologio 1.1.1 per la revisione di Google Play

- Scorrere verso destra torna indietro e dalla partita esce; la partita resta salvata. Lo gestisce `ScoreView`, non `windowSwipeToDismiss`: cosi' il gesto non toglie punti.
- Pulsanti e testi ingranditi secondo la guida alla qualita' di Wear OS; i testi seguono la dimensione scelta nelle impostazioni. Regole in `apps/wear/README.md`.
- Materiale e passi per lo store in `docs/rilascio`.

## Aggiornamento 2026-12-26 — Storico delle partite in un file (1.14.0)

- `src/game/historyFile.ts`: salva le partite finite in JSON e le ripristina. Il file entra intero o per niente; le partite gia' presenti non si toccano, quindi ripetere non raddoppia.
- Un mazzo rifatto dopo la reinstallazione ha un altro id: al ripristino si ricollega per nome, cosi' le vittorie restano insieme.
- Un campo nuovo e obbligatorio in `Game` farebbe rifiutare i file vecchi: va reso facoltativo, oppure si alza `VERSION` e si convertono.

## Aggiornamento 2026-12-27 — Accessi alla collezione per programmi e assistenti (1.15.0)

- Profilo › Accessi alla collezione: un codice, mostrato una volta sola, per leggere la collezione o anche modificarla. Sul server ne resta solo l'impronta. Contratto in `docs/api/credenziali-e-contratto.md`.
- Una credenziale non è mai una sessione: `requireAuth` la rifiuta, e ogni operazione nuova è vietata finché non la si apre di proposito.
- `events.ts` controlla ogni carta in arrivo, da chiunque: una sola carta senza nome avrebbe fermato la sincronizzazione su tutti i telefoni.
- `collectionCards` ricostruisce le carte dal registro `changes` con la regola dell'app (vince `updatedAt` più recente). Se cambia la regola in `upsertCards`, va cambiata anche lì.
- L'accesso scaduto non dice più «Controlla la connessione» (`src/auth/expired.ts`).
- Script del database: prima quello online (`prod-006`, `prod-007`), poi l'unione in `main`, perché Vercel pubblica subito.
- `scripts/release-android.sh` prepara APK di prova e AAB.

## Aggiornamento 2026-12-27 — Storico delle modifiche alla collezione

- Collezione › Modifiche, e «Modifiche a questa carta» nel dettaglio: che cosa è cambiato, quando è arrivato online e chi è stato. Solo con un account.
- `history.ts` applica la stessa regola di `collectionCards`: una modifica che l'app non ha tenuto non compare.
- Chi ha scritto si ricava da `changes.source_event_id` → `sync_events.device_id` → `api_tokens`. Le modifiche precedenti non hanno origine.
- `prod-008` va applicato **prima** dell'unione in `main`: senza la colonna `pushEvents` fallisce e nessun telefono sincronizza.

## Aggiornamento 2026-12-27 — Accesso per gli agenti (MCP)

- `/mcp` in `apps/api/src/mcp/`: lettura, ricerca, modifiche; scrittura in due passi, anteprima e conferma. Vedi `docs/api/mcp.md`.
- Il codice di conferma è una firma (`seal` in `auth/jwt.ts`): nessuna tabella e nessuno stato sul server.
- Profilo › Accessi alla collezione mostra l'indirizzo da dare all'assistente.
- Nessuno script del database.
