/* Mappa dei bersagli degli oracoli: dove si trova la pagina e come si chiamano i suoi elementi.

   Gli oracoli non conoscono ne' un file ne' un selettore: chiedono tutto a questa mappa.
   Per puntarli su un'altra pagina (la plancia vera, quando il guscio esiste) si cambia SOLO questo
   file o si passa --url=<base> e --bersaglio=<nome>.

   Bersagli
     prototipo  prototipo a compartimenti, <base>/index.html?r=3&pulito=1&s=<stato>   (base = .../genui-v2/)
     baseline   versione del prototipo precedente alle correzioni, <base>/misure/baseline-prima-giro-d3.html
     build      la plancia servita da visual/ (radice sintetica): <base>/#<compartimento>
     plancia    come build, ma sulla plancia attuale (tag ep-118-prima), pagina unica

   Stato (worst, riposo, wave, guasta): nel prototipo e' un parametro dell'URL; nella plancia servita
   lo stato e' quello della radice con cui si avvia il server, quindi `stati` vale ['radice'] e
   il parametro non viene mandato.

   Contratto dei selettori: `build` usa SEL_BUILD (il guscio di visual/static/index.html, con i nomi del
   prototipo per cio' che il guscio non ha ancora); `plancia` usa quelli del prototipo. Un oracolo che non trova i selettori che gli servono
   non passa e non fallisce: dichiara `non_applicabile` e nomina i selettori mancanti. */
'use strict';

// selettori (CSS). Chiave = nome logico usato dagli oracoli.
const SEL_PROTOTIPO = {
  navBtn: '#nav-btn',            // pulsante del cassetto dei compartimenti
  navCorrente: '#nav-cur',       // etichetta del compartimento corrente dentro il pulsante
  navLista: '#nav-ul',           // elenco dei compartimenti dentro il cassetto
  navChiudi: '.nav-chiudi',      // pulsante Chiudi del cassetto
  navVoce: g => `#nav-ul a[data-nav="${g}"]`,
  contenuto: '#contenuto',       // area resa inert a cassetto aperto
  scrim: '#scrim',               // velo dietro il cassetto
  compartimento: '.cmpt:not([hidden])',
  pannello: '.cmpt:not([hidden]) .pannello',
  pannelloPerNome: n => `[data-p="${n}"]`,
  areeConNome: '.cmpt:not([hidden]) [data-p]',
  dettagliRidisegno: '[data-p="res"] details, [data-p="com"] details',
  campoCerca: '#cmd-q',
  evento: '#p-sim',
  canale: k => `[data-pk=${k}]`,
  raggruppa: '[data-grp]',
  raggruppaNonPremuto: '[data-grp]:not([aria-pressed="true"])',
  gate: '.gate',
  gateRisposta: '.gate [data-risp]',
  gateRispostaValore: v => `.gate [data-risp="${v}"]`,
  gateEsito: '#gate-esito',
  gateLive: '#live-gate',
  fattiResoconto: '#re-out .fatto',
  resoconto: '#re-out',
  fattoConId: '.fatto[data-id]',
  vicTela: '#vic-tela',
  vicNodo: '.vic-n',
  vicNome: '.nm',
  vicCentro: '.vic-c-t',
  vicPag: '[data-vpag="1"]',
  vicPagIndietro: '[data-vpag="-1"]',
  vicLive: '#live-vic',
  mappaFig: '#w-fig',
  mappaArea: '#w-area',
  mappaSvg: '#w-svg',
  mappaBase: '#w-svg .w-base',
  mappaNodo: '#w-svg .wn',
  mappaEvidenza: '#w-hl',        // archi del nodo selezionato o sotto il puntatore (linee .ho uscenti, .hi entranti)
  mappaTocco: '#w-svg g.ln',
  mappaPlay: '#w-play',
  mappaConta: '#w-conta',
  mappaLive: '#w-live',
  titoloPagina: '#h-pag',
  verDett: '#ver-det',
  verTesti: '#ver-det .nota, #ver-det .ver-lista li',
  verNota: '#ver-det .nota',
  verLimitato: '.verifica .nota,.ver-lista,.mut-ris',
  livePerAnnunci: '[aria-live],[role=status],[role=alert]',
  primo: '[data-primo]',         // primo contenuto del compartimento (A8d)
  reparto: '.rep',
  candidati: '#w-cand',          // elenco dei candidati dopo un tocco su piu' nodi
  navLink: '#nav a',
  resDetails: '.re details',
  resParagrafi: '.re .re-p',
  modoAttr: 'data-wmodo',        // attributo di <html> con la forma del grafo (mappa | vicinato)
};

// Selettori del guscio della plancia servita da visual/ (visual/static/index.html). Cambiano solo
// quelli del guscio: il cassetto e' l'intero <nav id="nav"> (pulsante Chiudi, voci e posto delle
// preferenze), il compartimento corrente sta in #nav-corrente. Le chiavi dei pannelli che il guscio
// non ha ancora (Resoconto, vicinato, mappa, gate) restano quelle del prototipo: l'oracolo che le
// cerca e non le trova dichiara `non_applicabile`.
const SEL_BUILD = {
  ...SEL_PROTOTIPO,
  navCorrente: '#nav-corrente',
  navLista: '#nav',
  navChiudi: '#nav-chiudi',
  navVoce: g => `#nav-ul a[data-nav="${g}"]`,
  navLink: '#nav-ul a',
};

const COMPARTIMENTI = ['plancia', 'grafo-wiki', 'flusso-agenti', 'stato-dati', 'reparti'];
const STATI_PROTOTIPO = { worst: 'worst', riposo: 'riposo', wave: 'wave', guasta: 'guasta' };

const BERSAGLI = {
  prototipo: {
    descr: 'prototipo a compartimenti (r=3, senza ponteggio)',
    file: 'index.html', sel: SEL_PROTOTIPO, compartimenti: COMPARTIMENTI, statoDaUrl: true,
  },
  baseline: {
    descr: 'prototipo prima delle correzioni del giro D3',
    file: 'misure/baseline-prima-giro-d3.html', sel: SEL_PROTOTIPO, compartimenti: COMPARTIMENTI, statoDaUrl: true,
  },
  build: {
    descr: 'plancia servita da visual/ (radice sintetica)',
    file: '', sel: SEL_BUILD, compartimenti: COMPARTIMENTI, statoDaUrl: false,
  },
  plancia: {
    descr: 'plancia attuale, pagina unica (tag ep-118-prima)',
    file: '', sel: SEL_PROTOTIPO, compartimenti: [null], statoDaUrl: false,
  },
};

const VP = {
  '320x568': [320, 568], '375x812': [375, 812], '844x390': [844, 390], '768x1024': [768, 1024],
  '1024x768': [1024, 768], '1280x800': [1280, 800], '1440x900': [1440, 900], '1600x900': [1600, 900],
  '1920x1080': [1920, 1080], '2560x1440': [2560, 1440],
};
// i sei viewport delle matrici di V5, V9, regress (come nella verifica mirata)
const VP6 = ['320x568', '375x812', '844x390', '1024x768', '1280x800', '1920x1080'];

module.exports = { BERSAGLI, VP, VP6, COMPARTIMENTI, STATI_PROTOTIPO };
