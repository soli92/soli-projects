// Navigatore vocale del prototipo (EP-117, spike 2026-11-20).
//
// Apre il prototipo in un Chromium VISIBILE e segue la trascrizione JSONL scritta da
// ascolto_spike.py: ogni segmento con il campo `navigazione` diventa un'azione sulla pagina.
// In sovrimpressione: sottotitolo dell'ultimo segmento e il comando eseguito (o perche' no).
// Il navigatore non interpreta il parlato: l'intento lo decide voice/review/logica.py (testata).
//
// Uso, dalla radice della factory, con il prototipo servito in locale:
//   node voice/review/naviga_prototipo.cjs --trascrizione <file.jsonl> \
//        [--base http://127.0.0.1:8800/genui-v2/index.html] [--r 3]
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require(path.join(process.cwd(), 'node_modules', 'playwright'));

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const FILE = arg('trascrizione');
const BASE = arg('base', 'http://127.0.0.1:8800/genui-v2/index.html');
if (!FILE) { console.error('manca --trascrizione'); process.exit(2); }

const stato = { params: { r: arg('r', '3'), pulito: '1', s: 'worst', t: 'chiaro', k: 'ok' }, hash: 'plancia' };
const url = () => BASE + '?' + new URLSearchParams(stato.params) + '#' + stato.hash;
const NOMI = { plancia: 'Plancia', 'grafo-wiki': 'Grafo della wiki', 'flusso-agenti': 'Flusso degli agenti',
  'stato-dati': 'Stato dei dati', reparti: 'Reparti' };

const OVERLAY = () => {
  if (document.getElementById('__voce')) return;
  const box = document.createElement('div');
  box.id = '__voce';
  box.setAttribute('aria-hidden', 'true');   // demo: fuori dall'albero di accessibilita'
  box.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:2147483647;' +
    'max-width:min(92vw,900px);font:500 15px/1.4 system-ui,sans-serif;pointer-events:none;';
  box.innerHTML = '<div id="__voce-az" style="display:none;margin:0 auto 6px;width:max-content;max-width:100%;' +
    'padding:6px 12px;border-radius:999px;background:#0A4EA8;color:#fff"></div>' +
    '<div id="__voce-sub" style="padding:8px 14px;border-radius:10px;background:rgba(22,24,29,.88);color:#fff">' +
    '🎙 in ascolto…</div>';
  document.documentElement.appendChild(box);
};

async function mostra(page, sub, azione) {
  await page.evaluate(OVERLAY).catch(() => {});
  await page.evaluate(([s, a]) => {
    if (s !== null) document.getElementById('__voce-sub').textContent = s;
    const el = document.getElementById('__voce-az');
    if (a) { el.textContent = a; el.style.display = 'block'; clearTimeout(window.__voceT);
      window.__voceT = setTimeout(() => { el.style.display = 'none'; }, 3500); }
  }, [sub, azione]).catch(() => {});
}

async function esegui(page, nav) {
  // Lo stato vero e' quello della pagina, non quello del navigatore: chi guarda puo' aver
  // cliccato, e «indietro» cambia il compartimento senza passare di qui.
  const h = await page.evaluate(() => location.hash.slice(1)).catch(() => '');
  if (h) stato.hash = h;
  // Un menu aperto (cassetto modale) rende inerte il resto: si chiude prima di ogni comando,
  // tranne quando il comando e' proprio aprirlo.
  const aperto = await page.getByRole('button', { name: /Compartimenti/ }).first()
    .getAttribute('aria-expanded', { timeout: 300 }).catch(() => null);
  if (aperto === 'true' && !nav.cassetto) await page.keyboard.press('Escape');
  if (nav.vai) { stato.hash = nav.vai; await page.evaluate(h => { location.hash = h; }, nav.vai);
    return '→ ' + (NOMI[nav.vai] || nav.vai); }
  if (nav.tema) { stato.params.t = nav.tema; await page.goto(url()); return 'Tema ' + nav.tema; }
  if (nav.stato) { stato.params.s = nav.stato; await page.goto(url()); return 'Stato: ' + nav.stato; }
  if (nav.canale) { stato.params.k = nav.canale; await page.goto(url()); return 'Canale: ' + nav.canale; }
  if (nav.schermo) {
    // Si ridimensiona la FINESTRA vera (CDP), non si emula una vista fissa: con una vista fissa
    // la pagina non segue piu' la finestra, e il committente ha scambiato questo per un difetto
    // del prototipo (K5, prova 13:47). La misura e' della finestra: la pagina e' un po' piu' bassa.
    const cdp = await page.context().newCDPSession(page);
    const { windowId } = await cdp.send('Browser.getWindowForTarget');
    await cdp.send('Browser.setWindowBounds', { windowId, bounds: { windowState: 'normal' } });
    await cdp.send('Browser.setWindowBounds', { windowId, bounds: { width: nav.schermo[0], height: nav.schermo[1] } });
    await page.waitForTimeout(300);
    const v = await page.evaluate(() => [innerWidth, innerHeight]);
    return 'Finestra ' + nav.schermo.join('×') + ' (pagina ' + v.join('×') + ')'; }
  if (nav.scorri) { const v = await page.evaluate(() => ({ width: innerWidth, height: innerHeight }));
    await page.mouse.move(v.width / 2, v.height / 2);
    await page.mouse.wheel(0, nav.scorri === 'su' ? -600 : 600); return nav.scorri === 'su' ? 'Scorro su' : 'Scorro giù'; }
  if (nav.indietro) { await page.goBack().catch(() => {}); return '← Indietro'; }
  if (nav.cassetto) {
    const b = page.getByRole('button', { name: /Compartimenti/ }).first();
    if (await b.isVisible({ timeout: 300 }).catch(() => false)) { await b.click({ timeout: 2000 }); return 'Menu dei compartimenti'; }
    return 'Menu non presente a questa larghezza (la navigazione è già visibile)';
  }
  return 'Comando non eseguibile';
}

(async () => {
  const browser = await chromium.launch({ headless: process.argv.includes('--headless'), args: ['--window-size=1280,880'] });
  // viewport: null -> la pagina segue la finestra vera (ridimensionarla a mano funziona)
  const page = await browser.newPage({ viewport: null });
  page.on('load', () => page.evaluate(OVERLAY).catch(() => {}));
  await page.goto(url());
  await mostra(page, '🎙 Pronto. Di\' «prometeus, inizia la review».', null);
  let letti = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8').split('\n').filter(Boolean).length : 0;
  console.log(`navigatore pronto: ${url()} (salto ${letti} segmenti gia' presenti)`);
  let occupato = false;
  // Comandi dati fuori sessione: il loro testo non si scrive, ma l'esito si', nello stato.
  const STATO = FILE + '.stato.json';
  let fuoriVisti = -1;
  setInterval(async () => {
    try {
      const st = JSON.parse(fs.readFileSync(STATO, 'utf8'));
      const c = st.comandi_fuori_sessione || [], tot = st.comandi_fuori_totale || 0;   // totale: la lista e' tagliata a 10
      if (fuoriVisti < 0) { fuoriVisti = tot; return; }
      if (tot > fuoriVisti && c.length) { const u = c[c.length - 1]; fuoriVisti = tot;
        console.log('fuori sessione', JSON.stringify(u));
        await mostra(page, '🎙 (fuori sessione: il testo non viene scritto)', 'Ignorato: ' + u.comando + ' — ' + u.effetto); }
    } catch { /* stato non ancora scritto */ }
  }, 500);
  setInterval(async () => {
    if (occupato || !fs.existsSync(FILE)) return;
    const righe = fs.readFileSync(FILE, 'utf8').split('\n').filter(Boolean);
    if (righe.length <= letti) return;
    occupato = true;
    try {
      for (const r of righe.slice(letti)) {
        letti++;
        let s; try { s = JSON.parse(r); } catch { continue; }
        const sub = `🎙 ${s.id} · ${s.testo || '(scartato: ' + (s.motivo || '') + ')'}`;
        let az = null;
        // Si mostra l'EFFETTO scritto dall'ascolto, non il comando: un comando ignorato non e' un'azione.
        if (s.effetto) az = s.effetto.charAt(0).toUpperCase() + s.effetto.slice(1) + (s.interruttore ? ' (interruttore)' : '');
        else if (s.navigazione) { try { az = await esegui(page, s.navigazione); } catch (e) { az = 'Errore: ' + e.message; } }
        console.log(`${s.id} ${s.comando || '-'} ${JSON.stringify(s.navigazione || null)} → ${az || ''}`);
        if (s.navigazione && s.navigazione.scorri) await page.waitForTimeout(900);   // lo scroll e' animato: misurato subito vale 0
        if (s.navigazione) try { console.log(`   url ${page.url()} pagina ${JSON.stringify(await page.evaluate(() => [innerWidth, innerHeight]))} scrollY ${await page.evaluate(() => Math.round(Math.max(scrollY, ...[...document.querySelectorAll('*')].map(e => e.scrollTop))))}`); } catch (e) { console.log('   (stato non leggibile: ' + e.message + ')'); }
        await mostra(page, sub, az);
      }
    } finally { occupato = false; }
  }, 250);
  browser.on('disconnected', () => process.exit(0));
})();
