// Guscio della plancia: cinque compartimenti scelti dal frammento dell'indirizzo, cassetto
// modale sotto i 64 rem, titolo della finestra.
//
// - `#plancia`, `#grafo-wiki`, `#flusso-agenti`, `#stato-dati`, `#reparti` aprono il proprio
//   compartimento; il cambio e' annunciato e il fuoco va sul titolo del compartimento, cosi'
//   chi usa la tastiera o un lettore di schermo riparte da li'. Un frammento che non e' un
//   compartimento ne' un elemento di un compartimento apre la Plancia e lo dice.
// - Il cassetto, quando c'e' (sotto i 64 rem di larghezza o i 35 di altezza), e' modale: il
//   resto della pagina e' `inert`, il Tab resta dentro, Esc o un tocco sul velo lo chiudono e
//   riportano il fuoco al pulsante. Scegliere una voce, anche quella gia' aperta, lo chiude.
//   Se la finestra si allarga fino all'applicazione a schermo intero, si chiude da solo.

import { aggiornaScorrevoli } from '/vista/scorrimento.js';

const $ = (id) => document.getElementById(id);
const APPLICAZIONE = '(min-width: 64rem) and (min-height: 35rem)';
const PREDEFINITO = 'plancia';
// Tutto cio' che sta fuori dal cassetto e puo' ricevere il fuoco o il puntatore.
const FUORI_DAL_CASSETTO = ['.salta', '#titolo-pagina', '#barra-canale', '#nav-btn', '#contenuto', '.pie'];
const FOCALIZZABILI = 'a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])';

let corrente = null;

const compartimento = (id) => [...document.querySelectorAll('.cmpt[data-comp-id]')]
  .find((c) => c.dataset.compId === id) || null;
const titoloDi = (cmpt) => cmpt.querySelector(':scope > h2');
const nomeDi = (cmpt) => titoloDi(cmpt).textContent.trim();

// ── Titolo della finestra ─────────────────────────────────────────────────

// Il titolo del progetto lo scrive la testata in `#titolo-pagina` (da `visual_channel.titolo`);
// qui gli si aggiunge il compartimento aperto, cosi' le schede del browser si distinguono.
function aggiornaTitoloFinestra() {
  const titolo = ($('titolo-pagina').textContent || '').trim() || 'Plancia';
  const cmpt = corrente && compartimento(corrente);
  const nome = cmpt ? nomeDi(cmpt) : '';
  document.title = nome && nome !== titolo ? `${titolo} · ${nome}` : titolo;
}

// ── Cassetto ──────────────────────────────────────────────────────────────

const cassettoAperto = () => $('barra').classList.contains('aperta');

function rendiInerte(si) {
  for (const sel of FUORI_DAL_CASSETTO) document.querySelectorAll(sel).forEach((e) => { e.inert = si; });
}

function apriCassetto() {
  $('barra').classList.add('aperta');
  $('nav-btn').setAttribute('aria-expanded', 'true');
  $('scrim').hidden = false;
  document.documentElement.classList.add('nav-aperto');
  rendiInerte(true);
  const primo = $('nav').querySelector('.nav-ul a');
  if (primo) primo.focus();
}

function chiudiCassetto(riportaFuoco) {
  const eraAperto = cassettoAperto();
  $('barra').classList.remove('aperta');
  $('nav-btn').setAttribute('aria-expanded', 'false');
  $('scrim').hidden = true;
  document.documentElement.classList.remove('nav-aperto');
  if (eraAperto) rendiInerte(false);
  if (riportaFuoco) $('nav-btn').focus();
}

// Il Tab resta nel cassetto: `inert` fa gia' il grosso, ma un browser che non lo applica non
// deve poter portare il fuoco dietro il velo.
function trattieniTab(evento) {
  const voci = [...$('nav').querySelectorAll(FOCALIZZABILI)]
    .filter((n) => n.getBoundingClientRect().width > 0 && !n.closest('[hidden]'));
  if (!voci.length) return;
  const primo = voci[0];
  const ultimo = voci[voci.length - 1];
  const attivo = document.activeElement;
  if (!$('nav').contains(attivo)) {
    evento.preventDefault();
    (evento.shiftKey ? ultimo : primo).focus();
  } else if (evento.shiftKey && attivo === primo) {
    evento.preventDefault();
    ultimo.focus();
  } else if (!evento.shiftKey && attivo === ultimo) {
    evento.preventDefault();
    primo.focus();
  }
}

// ── Compartimenti ─────────────────────────────────────────────────────────

function apri(id, { fuoco = false, nota = false } = {}) {
  const cmpt = compartimento(id);
  const cambia = corrente !== id;
  const primaVolta = corrente === null;
  document.querySelectorAll('.cmpt[data-comp-id]').forEach((c) => { c.hidden = c !== cmpt; });
  document.querySelectorAll('[data-nav]').forEach((a) => {
    if (a.dataset.nav === id) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  const nome = nomeDi(cmpt);
  $('nav-corrente').textContent = nome;
  const avviso = $('cmp-avviso');
  avviso.hidden = !nota;
  avviso.textContent = nota ? 'Il compartimento richiesto non esiste: è aperta la Plancia.' : '';
  corrente = id;
  chiudiCassetto(false);
  aggiornaTitoloFinestra();
  if ((cambia && !primaVolta) || nota) {
    $('annuncio-compartimento').textContent =
      `Compartimento: ${nome}${nota ? ' (il compartimento richiesto non esiste)' : ''}`;
  }
  if (cambia && !primaVolta) {
    window.scrollTo(0, 0);
    cmpt.querySelectorAll('.pannello').forEach((p) => { p.scrollTop = 0; });
  }
  // Un compartimento nascosto misura zero: le soste dei suoi pannelli si decidono quando e' aperto.
  aggiornaScorrevoli();
  if (fuoco) titoloDi(cmpt).focus({ preventScroll: true });
}

function frammento() {
  const grezzo = (location.hash || '').replace(/^#/, '');
  try { return decodeURIComponent(grezzo); } catch (_) { return grezzo; }  // `%` malformato
}

function daFrammento({ fuoco = false } = {}) {
  const voce = frammento();
  if (!voce || voce === 'contenuto') return apri(corrente || PREDEFINITO, { fuoco });
  if (compartimento(voce)) return apri(voce, { fuoco });
  // Un frammento con parametri (`#grafo=<id>`) e' un collegamento diretto per un pannello della
  // Plancia: lo legge quel pannello, qui non si riscrive.
  if (voce.includes('=')) return apri(corrente || PREDEFINITO, { fuoco: false });
  // Un'ancora dentro un compartimento (per esempio una sezione della Plancia) apre quel
  // compartimento; il browser porta poi la vista sull'ancora.
  const dentro = document.getElementById(voce)?.closest('.cmpt[data-comp-id]');
  if (dentro) return apri(dentro.dataset.compId, { fuoco: false });
  apri(PREDEFINITO, { fuoco, nota: true });
  history.replaceState(null, '', `#${PREDEFINITO}`);
}

// ── Ascoltatori ───────────────────────────────────────────────────────────

$('nav-btn').addEventListener('click', () => (cassettoAperto() ? chiudiCassetto(false) : apriCassetto()));
$('nav-chiudi').addEventListener('click', () => chiudiCassetto(true));
$('scrim').addEventListener('click', () => chiudiCassetto(true));

$('nav').addEventListener('click', (evento) => {
  const voce = evento.target.closest('a[data-nav]');
  if (!voce || evento.button !== 0 || evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return;
  evento.preventDefault();
  const id = voce.dataset.nav;
  if (location.hash !== `#${id}`) history.pushState(null, '', `#${id}`);
  // Anche la voce gia' aperta passa da qui: chiude il cassetto e porta il fuoco sul titolo.
  apri(id, { fuoco: true });
});

document.addEventListener('keydown', (evento) => {
  if (!cassettoAperto()) return;
  if (evento.key === 'Escape') {
    evento.preventDefault();
    chiudiCassetto(true);
  } else if (evento.key === 'Tab') {
    trattieniTab(evento);
  }
}, true);

window.addEventListener('hashchange', () => daFrammento({ fuoco: true }));
window.addEventListener('popstate', () => daFrammento({ fuoco: true }));

// Nell'applicazione a schermo intero il cassetto non esiste: se era aperto si chiude, e
// `aria-expanded` non resta a dire il contrario.
function chiudiSeApplicazione() {
  if (cassettoAperto() && matchMedia(APPLICAZIONE).matches) chiudiCassetto(false);
}
matchMedia(APPLICAZIONE).addEventListener('change', chiudiSeApplicazione);
window.addEventListener('resize', chiudiSeApplicazione);

// Il titolo del progetto arriva con la prima lettura: la finestra lo segue.
new MutationObserver(aggiornaTitoloFinestra)
  .observe($('titolo-pagina'), { childList: true, characterData: true, subtree: true });

// `data-pronto` sulla radice dopo il primo ciclo di lettura, riuscito o no: chi misura la
// pagina (oracoli, misure) aspetta questo segnale invece di un tempo fisso.
const primaLettura = new MutationObserver(() => {
  document.documentElement.setAttribute('data-pronto', '');
  primaLettura.disconnect();
});
primaLettura.observe($('aggiornamento'), { childList: true, characterData: true, subtree: true });

daFrammento({ fuoco: false });
