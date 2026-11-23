// Comandi: azioni, conferma, interruttori (voce, mascotte) e canale vocale.

import { S } from '/vista/stato.js';
import { $, elemento, eta, chiama, fraseErrore } from '/vista/util.js';
import { esito } from '/vista/annunci.js';
import { riempi } from '/vista/riconcilia.js';

const SFONDO = ['.salta', 'header', 'main', 'footer', '#dati-stantii'];

function frasePerConferma(azione, esitoServer) {
  // La conseguenza arriva dal server; il nome del comando la completa, perche' «cambia lo
  // status di una pagina» detto da solo non dice di quale operazione si parla. I
  // backtick del testo sorgente non si pronunciano: diventano virgolette.
  const testo = String(esitoServer.conseguenza).replace(/`([^`]*)`/g, '«$1»');
  return `«${azione.nome}»: ${testo}`;
}

function mostraConferma(azione, esitoServer) {
  S.inSospeso = azione;
  $('conferma-titolo').textContent = `Conferma: ${azione.nome}`;
  $('conferma-testo').textContent = frasePerConferma(azione, esitoServer);
  $('conferma-si').setAttribute('aria-label', `Procedi con ${azione.nome}`);
  $('conferma-no').setAttribute('aria-label', `Annulla ${azione.nome}`);
  $('conferma').hidden = false;
  for (const sel of SFONDO) document.querySelectorAll(sel).forEach((e) => { e.inert = true; });
  // Il focus parte da «Annulla»: l'azione difficile da annullare non deve essere quella
  // che un Invio istintivo conferma. Il dialogo si legge UNA volta, dal suo nome e dalla
  // sua descrizione: niente annuncio duplicato in una regione live.
  $('conferma-no').focus();
}

export function nascondiConferma({ tornaAlComando = true } = {}) {
  S.inSospeso = null;
  $('conferma').hidden = true;
  for (const sel of SFONDO) document.querySelectorAll(sel).forEach((e) => { e.inert = false; });
  if (tornaAlComando && S.innesco && S.innesco.isConnected) S.innesco.focus();
}

export function annullaConferma() {
  nascondiConferma();
  esito('Azione annullata.');
}

export async function esegui(azione, conferma) {
  let risposta;
  try {
    risposta = await chiama('/api/invia', { testo: azione.direttiva, conferma });
  } catch (problema) {
    if ($('conferma').hidden === false) nascondiConferma();
    esito(fraseErrore(problema, `«${azione.nome}»`), true);
    return;
  }
  const { codice, esito: esitoServer } = risposta;
  if (esitoServer.stato === 'conferma-richiesta') return mostraConferma(azione, esitoServer);
  nascondiConferma();
  const messaggi = {
    'avviato': `Avviato: ${azione.nome}. Il risultato comparirà in «Lavoro in corso», ` +
               'in alto nella pagina; ti avviso qui quando il lavoro è concluso.',
    'non-disponibile': `Comandi non disponibili: ${esitoServer.ragione}`,
    'occupato': `Non posso avviarlo adesso: ${esitoServer.ragione}`,
  };
  S.appenaAvviato = esitoServer.stato === 'avviato';
  esito(messaggi[esitoServer.stato] || `Esito ${codice}: ${esitoServer.stato}`,
        esitoServer.stato !== 'avviato');
  S.aggiorna();
}

export function renderComandi(scrittura, concorrenza) {
  const nota = $('scrittura-stato');
  nota.className = 'sezione-nota';
  nota.textContent = scrittura.scrittura_disponibile
    ? (scrittura.turno_in_corso
        ? 'Un lavoro è in corso. I comandi tornano disponibili quando finisce.'
        : 'I comandi sono disponibili. Ogni comando passa dalla sessione: la plancia non scrive nulla da sola.')
    : `Comandi non disponibili — ${scrittura.ragione_indisponibile}`;

  S.azioniCorrenti = new Map(scrittura.azioni.map((a) => [a.direttiva, a]));
  const bloccati = !scrittura.scrittura_disponibile || !!scrittura.turno_in_corso;
  riempi($('azioni'), (contenitore) => {
    for (const azione of scrittura.azioni) {
      const cella = elemento('div', null, 'comando');
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.direttiva = azione.direttiva;
      b.append(elemento('span', azione.nome));
      // Il nome accessibile e' il testo visibile e basta («Controllo di salute»): la
      // descrizione e il motivo di un eventuale blocco si leggono dopo, come descrizione.
      if (azione.difficile_da_annullare) {
        const pastiglia = elemento('span', 'conferma', 'pastiglia');
        pastiglia.setAttribute('aria-hidden', 'true');
        b.append(pastiglia);
      }
      const idDescrizione = `descrizione-${azione.direttiva.replace(/\W+/g, '')}`;
      b.setAttribute('aria-describedby', bloccati ? `${idDescrizione} scrittura-stato` : idDescrizione);
      // `aria-disabled` e non `disabled`: un pulsante disabilitato esce dall'ordine di
      // tabulazione e il fuoco che ci stava sopra va a `body`. Cosi' resta dov'e' e,
      // se lo si preme, la pagina dice perche' non succede nulla.
      if (bloccati) b.setAttribute('aria-disabled', 'true');
      const descrizione = elemento('p', azione.descrizione +
        (azione.difficile_da_annullare ? '. Chiede una conferma prima di partire.' : ''),
        'comando-descrizione');
      descrizione.id = idDescrizione;
      cella.append(b, descrizione);
      contenitore.append(cella);
    }
  });

  const avviso = $('concorrenza');
  if (concorrenza && concorrenza.avvertenza) {
    avviso.textContent = `${concorrenza.avvertenza} Osservato ${eta(concorrenza.eta_osservazione_s)}.`;
    avviso.hidden = false;
  } else {
    avviso.hidden = true;
  }
}

// Etichetta STATICA + `aria-pressed` + una pastiglia che dice lo stato a chi vede.
// Cambiare etichetta e `aria-pressed` insieme e' un antipattern noto: lo screen reader
// legge «Disattiva il canale vocale, premuto» e chi ascolta non sa piu' se e' acceso.
export function interruttore(elementoBottone, etichetta, acceso, parolaOn, parolaOff) {
  // La pastiglia e' `aria-hidden`: lo stato lo dice gia' `aria-pressed`, e lasciarla
  // leggere produceva il nome accessibile «Canale vocalespento» — due informazioni
  // attaccate, una delle quali gia' ridondante. Per chi vede resta, perche' `aria-pressed`
  // non si vede.
  const pastiglia = elemento('span', acceso ? parolaOn : parolaOff, 'pastiglia');
  pastiglia.setAttribute('aria-hidden', 'true');
  elementoBottone.replaceChildren(elemento('span', etichetta), pastiglia);
  elementoBottone.setAttribute('aria-pressed', String(acceso));
}

export function renderVoce(voce) {
  const b = $('voce-toggle');
  const bloccato = !voce.disponibile && !voce.attivo;
  interruttore(b, 'Canale vocale', voce.attivo, 'attivo', bloccato ? 'non disponibile' : 'spento');
  // Come per i comandi: `aria-disabled` lascia il pulsante nell'ordine di Tab, e il motivo
  // (la nota qui sotto) e' collegato come descrizione, non solo vicino.
  if (bloccato || S.voceInVolo) b.setAttribute('aria-disabled', 'true');
  else b.removeAttribute('aria-disabled');
  b.setAttribute('aria-describedby', 'voce-stato');

  const nota = $('voce-stato');
  if (!voce.disponibile && !voce.attivo) {
    nota.className = 'sezione-nota ragione';
    nota.textContent = `Il canale vocale non è disponibile: ${voce.ragione}.`;
  } else if (voce.attivo) {
    nota.className = 'sezione-nota';
    nota.textContent = `Voce ${voce.voce}: ${voce.pronunciati} frasi lette ad alta voce. ` +
      `I file prodotti non vengono mai letti (${voce.artefatti_non_pronunciati} finora).`;
  } else {
    nota.className = 'sezione-nota';
    nota.textContent = 'Il canale vocale legge ad alta voce le stesse frasi dello schermo. I file prodotti non vengono mai letti.';
  }
}
