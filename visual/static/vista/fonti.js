// Le fonti: una sola classificazione dello stato (`statoFonte`), usata da riga di testata,
// marcatori e annuncio, cosi' i tre contano allo stesso modo; poi la resa dei riquadri.

import { S } from '/vista/stato.js';
import { $, elemento, elementoEta } from '/vista/util.js';
import { annuncia } from '/vista/annunci.js';
import { riconciliaFigli } from '/vista/riconcilia.js';
import { aggiornaScorrevoli } from '/vista/scorrimento.js';

const IN_LETTURA = /lettura in corso/;

export function statoFonte(pannello) {
  if (!pannello.observable) {
    const attesa = pannello.readings.length > 0 &&
      pannello.readings.every((r) => !r.available && IN_LETTURA.test(r.reason || ''));
    return attesa ? 'in-lettura' : 'assente';
  }
  return pannello.readings.some((r) => r.stale) ? 'stantio' : 'ok';
}

export function fraseFonti(pannelli) {
  const stati = pannelli.map(statoFonte);
  const conta = (nome) => stati.filter((x) => x === nome).length;
  const assenti = conta('assente');
  const inLettura = conta('in-lettura');
  const stantie = conta('stantio');
  const parti = [`${pannelli.length - assenti - inLettura} osservabili su ${pannelli.length}`];
  if (assenti) parti.push(`${assenti} non osservabili`);
  if (inLettura) parti.push(`${inLettura} in lettura`);
  if (stantie) parti.push(`${stantie} con dati stantii`);
  return `Fonti: ${parti.join(', ')}.`;
}

// ── Fonti ──────────────────────────────────────────────────────────────

function renderValore(lettura) {
  const valore = lettura.value;

  if (Array.isArray(valore) && valore.length && typeof valore[0] === 'object') {
    const frammento = document.createDocumentFragment();
    // Il singolare lo dichiara il server, come il «vuoto»: dedurlo da `unit` al plurale
    // produceva «1 avvisi».
    const unita = valore.length === 1 && lettura.detail && lettura.detail.singolare
      ? lettura.detail.singolare : (lettura.unit || 'voci');
    frammento.append(elemento('p', `${valore.length} ${unita}`, 'valore'));
    const tabella = document.createElement('table');
    const colonne = Object.keys(valore[0]);
    const testa = document.createElement('thead');
    const riga = document.createElement('tr');
    colonne.forEach((c) => riga.append(elemento('th', c)));
    testa.append(riga);
    tabella.append(testa);
    const corpo = document.createElement('tbody');
    // Il taglio a 8 righe e' il default; una misura che va letta per intero lo dichiara
    // (`detail.righe: null`). Deciderlo qui nasconderebbe in silenzio meta' di un report.
    const limite = lettura.detail && 'righe' in lettura.detail ? lettura.detail.righe : 8;
    valore.slice(0, limite ?? valore.length).forEach((voce) => {
      const tr = document.createElement('tr');
      colonne.forEach((c) => tr.append(elemento('td', voce[c] ?? '—')));
      corpo.append(tr);
    });
    tabella.append(corpo);
    const scorrevole = elemento('div', null,
      valore.length > 8 && limite === null ? 'scorrevole lunga' : 'scorrevole');
    // Punto di Tab, ruolo e nome li assegna `aggiornaScorrevoli` SOLO se la regione scorre
    // davvero (2.1.1): una regione che mostra tutto non e' un punto di sosta ne' un
    // landmark.
    scorrevole.dataset.etichetta = lettura.label;
    scorrevole.append(tabella);
    frammento.append(scorrevole);
    return frammento;
  }

  if (valore && typeof valore === 'object' && !Array.isArray(valore)) {
    const dl = elemento('dl', null, 'coppie');
    for (const [k, v] of Object.entries(valore)) {
      const riga = document.createElement('div');
      riga.append(elemento('dt', k), elemento('dd', v));
      dl.append(riga);
    }
    return dl;
  }

  if (Array.isArray(valore)) {
    // Il testo del «vuoto» arriva dal server con l'accordo giusto. Comporlo qui da
    // `unit` al plurale produceva «nessuna sessioni».
    return elemento('p', valore.length ? valore.join(', ')
                                       : (lettura.vuoto || 'nessun elemento'), 'valore');
  }
  // Un collegamento lo dichiara il server (`detail.href`), mai il frontend: chi produce
  // la misura sa dove sta la sua vista completa.
  if (lettura.detail && lettura.detail.href) {
    const p = elemento('p', null, 'valore');
    const a = elemento('a', valore);
    a.href = lettura.detail.href;
    a.target = '_blank';
    a.rel = 'noopener';
    a.append(elemento('span', ' (si apre in una nuova scheda)', 'solo-lettori'));
    p.append(a);
    return p;
  }
  if (valore === null || valore === undefined) return elemento('p', '—', 'valore');
  if (typeof valore === 'number') {
    const n = Number.isInteger(valore) ? valore : valore.toFixed(2);
    return elemento('p', `${n}${lettura.unit ? ' ' + lettura.unit : ''}`, 'valore');
  }
  return elemento('p', `${valore}${lettura.unit ? ' ' + lettura.unit : ''}`, 'valore');
}

// Etichetta e valore sono associati (`dl`/`dt`/`dd`) in ogni lettura, come gia' in «Task
// per stato»: una tecnologia assistiva legge «Numero sprint: 95», non due paragrafi
// vicini. L'eta' non sta qui: un riquadro ne ha una sola, nell'intestazione.
function renderLettura(lettura) {
  const blocco = elemento('div', null, 'lettura');
  const dl = elemento('dl', null, 'misura');
  const dd = elemento('dd');
  dl.append(elemento('dt', lettura.label, 'etichetta'), dd);
  blocco.append(dl);

  if (!lettura.available) {
    dd.append(elemento('p', 'non osservabile', 'valore'));
    dd.append(elemento('p', lettura.reason || 'ragione non dichiarata', 'ragione'));
    return blocco;
  }

  dd.append(renderValore(lettura));
  if (lettura.stale) dd.append(elemento('p', 'lettura stantia', 'eta'));
  return blocco;
}

export function renderFonti(pannelli) {
  const assenti = [];
  const bozza = document.createElement('div');

  for (const pannello of pannelli) {
    const sezione = document.createElement('article');
    sezione.className = 'riquadro';
    sezione.setAttribute('aria-labelledby', `titolo-${pannello.key}`);

    const testa = elemento('div', null, 'riquadro-testa');
    const titolo = elemento('h3', pannello.titolo || pannello.key);
    titolo.id = `titolo-${pannello.key}`;
    const stato = statoFonte(pannello);
    const [classe, parola] = {
      ok: ['ok', 'osservabile'],
      stantio: ['stantio', 'dato stantio'],
      'in-lettura': ['attesa', 'in lettura'],
      assente: ['assente', 'non osservabile'],
    }[stato];
    testa.append(titolo, elemento('span', parola, `marcatore ${classe}`));
    if (stato === 'assente') assenti.push(pannello.titolo || pannello.key);

    // UNA sola eta' per riquadro, quella che dice se cio' che vedi e' ancora vero: se un
    // dato porta l'eta' della sua fonte (un file fermo da ore) e' quella; altrimenti e'
    // la lettura. «Letto 0 s fa» accanto a «dato di 15 min fa» faceva chiedere quale
    // delle due fosse l'aggiornamento.
    if (pannello.observable) {
      const datate = pannello.readings.filter((l) => l.available &&
        l.data_age_seconds !== null && l.data_age_seconds !== undefined && l.data_age_seconds > 90);
      const etaLettura = Math.min(...pannello.readings.map((l) => l.age_seconds));
      testa.append(datate.length
        ? elementoEta('dato aggiornato', Math.max(...datate.map((l) => l.data_age_seconds)))
        : elementoEta('letto', etaLettura));
    }
    sezione.append(testa);
    if (pannello.descrizione) sezione.append(elemento('p', pannello.descrizione, 'riquadro-nota'));
    // La fonte sta subito sotto il titolo e dice il FILE, non la cartella.
    sezione.append(elemento('p', `Fonte: ${pannello.source}`, 'fonte'));
    pannello.readings.forEach((l) => sezione.append(renderLettura(l)));
    bozza.append(sezione);
  }
  if (!pannelli.length) bozza.append(elemento('p', 'Nessuna fonte dichiarata.', 'attesa'));
  riconciliaFigli($('riquadri'), bozza);
  aggiornaScorrevoli();

  const firma = assenti.slice().sort().join(',');
  if (firma !== S.ultimeAssenti) {
    S.ultimeAssenti = firma;
    if (assenti.length) {
      annuncia(`Fonti non osservabili (${assenti.length}): ${assenti.join(', ')}.`, 'annuncio-fonti');
    }
  }
}
