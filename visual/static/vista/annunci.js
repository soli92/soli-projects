// Le regioni live. Ogni transizione di stato passa da qui, senza spostare il focus, e
// annuncia solo i CAMBIAMENTI.

import { $, elemento } from '/vista/util.js';

// Due regioni live distinte: `annuncio` per le azioni (esito di un comando, un canale
// acceso o spento), `annuncio-fonti` per lo stato delle fonti e del collegamento. Con una
// sola, un annuncio sovrascriveva l'altro prima che fosse letto.
export function annuncia(messaggio, regione = 'annuncio') {
  const el = $(regione);
  if (el.textContent !== messaggio) el.textContent = messaggio;
}

// Esito dei comandi e fine del turno: una regione `log` VISIBILE accanto ai comandi.
// Le voci si aggiungono (le ultime tre restano), cosi' un annuncio non cancella il
// precedente e chi ingrandisce la pagina lo vede dove ha premuto.
export function esito(messaggio, problema = false) {
  const log = $('esito-comando');
  const ultimo = log.lastElementChild;
  if (ultimo && ultimo.textContent === messaggio) return;
  log.append(elemento('p', messaggio, problema ? 'ragione' : null));
  while (log.children.length > 3) log.firstElementChild.remove();
}
