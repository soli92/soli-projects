// Plancia — resa dello stato (EP-067). Nessuna dipendenza, nessun passo di build.
//
// Questa e' la shell: i moduli stanno in `vista/` (e i pannelli in `vista/pannelli/`).
//
// Tre regole che i moduli rispettano ovunque:
//   1. `available: false` NON diventa mai 0. Diventa «non osservabile» + la ragione.
//   2. Le etichette arrivano dal server, mai dal frontend. Chi produce una misura sa
//      come si chiama; chi la disegna no — e infatti la pagina ha mostrato per un po'
//      `events.by_state` a esseri umani.
//   3. Ogni transizione di stato passa da annuncia(), che scrive in una regione live
//      senza spostare il focus, e annuncia solo i CAMBIAMENTI.

'use strict';

import { INTERVALLO_MS } from '/vista/stato.js';
import { ticchettio } from '/vista/util.js';
import '/vista/scorrimento.js';
import { aggiorna } from '/vista/ciclo.js';
import { collegaEventi } from '/vista/eventi.js';
import { caricaPannelli } from '/vista/pannelli.js';

collegaEventi();

setInterval(ticchettio, 1000);

aggiorna();
setInterval(aggiorna, INTERVALLO_MS);
caricaPannelli();
