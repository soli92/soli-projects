/* Regressioni cercate dalla verifica mirata, una riga per ipotesi (id REG-*).
   REG-tabindex   i pannelli con tabindex="0" scorrono davvero e non hanno controlli: nessuna sosta di Tab inutile.
                  Selettore richiesto: pannello. Passa se ogni pannello tabindex=0 e' scorrevole e senza figli focalizzabili.
                  (Un pannello che scorre di pochi px resta una sosta quasi inutile: riportato in `soste_quasi_inutili`.)
   REG-overflowX  0 celle con scroll orizzontale e 0 pageerror (6 viewport x compartimenti x stati).
   REG-annunci    25 s fermo con il fuoco nel campo di ricerca: 0 cambi nelle regioni live e il fuoco non si muove
                  (riposo e worst). Selettori richiesti: campoCerca.
   REG-cassetto-* a cassetto aperto a 375x812 con tocco: axe senza violazioni; il tocco sullo sfondo chiude e riporta il fuoco
                  al pulsante; la scelta di una voce lascia overflow visibile, 0 inert, velo nascosto; Shift+Tab dal primo
                  elemento resta dentro. Selettori richiesti: navBtn, navLista, contenuto, scrim.
   REG-raggruppa  un click reale su un pulsante di raggruppamento lascia il fuoco sul pulsante premuto (aria-pressed=true). */
const { esegui, VP, VP6, AXE } = require('./lib.js');
esegui('regress', async o => {
  const st0 = o.statiDa(['worst'])[0];
  // a) tabindex e overflow orizzontale
  const ti = [], ox = [], pe = []; let celle = 0, pannelli = 0;
  for (const vpn of VP6) for (const comp of o.compartimenti(['plancia', 'grafo-wiki', 'flusso-agenti', 'stato-dati', 'reparti'])) for (const s of o.statiDa(['worst', 'guasta'])) {
    const { ctx, page } = await o.apri(s, comp, VP[vpn]); celle++;
    pannelli += await page.evaluate(sel => document.querySelectorAll(sel).length, o.q('pannello'));
    const r = await page.evaluate(sel => ({ ti: [...document.querySelectorAll(sel + '[tabindex="0"]')].map(p => ({ n: p.dataset.p, kids: [...p.querySelectorAll('a[href],button,input,select,textarea,summary,[tabindex]:not([tabindex="-1"])')].filter(n => n.offsetParent && !n.closest('[inert]') && n.getAttribute('aria-disabled') !== 'true').length, sc: p.scrollHeight > p.clientHeight + 1, px: p.scrollHeight - p.clientHeight })), ox: document.documentElement.scrollWidth > innerWidth + 1 }), o.q('pannello'));
    const cell = [vpn, comp || 'pagina', s].join('|');
    r.ti.forEach(x => ti.push({ cella: cell, ...x })); if (r.ox) ox.push(cell); page.errs.forEach(e => pe.push(cell + ': ' + e)); await ctx.close();
  }
  const tiMale = ti.filter(x => x.kids > 0 || !x.sc);
  if (pannelli === 0) o.nonApplicabile('REG-tabindex', 'tutte', ['pannello (' + o.q('pannello') + ')'], 'nessun pannello nella pagina');
  else o.riga('REG-tabindex', 'tutte', tiMale.length === 0 ? 'pass' : 'fail', { pannelli_tabindex: ti.length, con_controlli_o_non_scorrevoli: tiMale, soste_quasi_inutili: ti.filter(x => x.sc && x.px < 16).map(x => x.cella + ' ' + x.n + ' ' + x.px + 'px') }, { con_controlli_o_non_scorrevoli: 0 });
  o.riga('REG-overflowX', 'tutte', ox.length === 0 && pe.length === 0 ? 'pass' : 'fail', { celle, overflowX: ox, pageerrors: pe.slice(0, 5) }, { overflowX: 0, pageerrors: 0 });
  // b) annunci a riposo
  for (const s of o.statiDa(['riposo', 'worst'])) {
    const { ctx, page } = await o.apri(s, 'plancia', VP['1280x800']);
    const mc = await o.mancanti(page, ['campoCerca']);
    if (mc.length) { o.nonApplicabile('REG-annunci', s, mc); await ctx.close(); continue; }
    await page.evaluate(sel => { window.__a = []; new MutationObserver(m => m.forEach(x => { const t = x.target.nodeType === 3 ? x.target.parentElement : x.target; const lr = t && t.closest && t.closest('[aria-live],[role=status],[role=alert]'); if (lr) window.__a.push(lr.id); })).observe(document.body, { subtree: true, childList: true, characterData: true }); }, o.q('livePerAnnunci'));
    await page.focus(o.q('campoCerca')); await page.waitForTimeout(25000);
    const r = { cambi_live: await page.evaluate(() => window.__a), fuoco_dopo_25s: await page.evaluate(() => document.activeElement.id) };
    o.riga('REG-annunci', s, r.cambi_live.length === 0 && r.fuoco_dopo_25s === o.q('campoCerca').replace('#', '') ? 'pass' : 'fail', r, { cambi_live: 0 }); await ctx.close();
  }
  // c) cassetto con tocco
  {
    const { ctx, page } = await o.apri(st0, 'plancia', VP['375x812'], { touch: true });
    const mc = await o.mancanti(page, ['navBtn', 'navLista', 'contenuto']);
    if (mc.length) { for (const id of ['REG-cassetto-axe', 'REG-cassetto-tocco', 'REG-cassetto-voce', 'REG-cassetto-shifttab']) o.nonApplicabile(id, '375x812', mc); }
    else {
      const NB = o.q('navBtn'), NL = o.q('navLista');
      await page.tap(NB); await page.waitForTimeout(250); await page.evaluate(AXE());
      const ax = await page.evaluate(async () => { const r = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] } }); return r.violations.map(v => v.id + ':' + v.nodes.length); });
      o.riga('REG-cassetto-axe', '375x812', ax.length === 0 ? 'pass' : 'fail', { violazioni: ax }, { violazioni: 0 });
      await page.touchscreen.tap(360, 400); await page.waitForTimeout(300);
      const t = await page.evaluate(nb => ({ exp: document.querySelector(nb).getAttribute('aria-expanded'), ae: document.activeElement.id }), NB);
      o.riga('REG-cassetto-tocco', '375x812', t.exp === 'false' && t.ae === NB.replace('#', '') ? 'pass' : 'fail', t, { exp: 'false', fuoco: NB.replace('#', '') });
      await page.tap(NB); await page.waitForTimeout(250);
      await page.evaluate(sel => document.querySelector(sel).click(), o.q('navVoce', 'reparti')); await page.waitForTimeout(300);
      const v = await page.evaluate(([ct, sc]) => ({ ov: getComputedStyle(document.documentElement).overflow, inert: document.querySelectorAll('[inert]').length, scrimHidden: document.querySelector(sc) ? document.querySelector(sc).hidden : null, ae: document.activeElement.id }), [o.q('contenuto'), o.q('scrim')]);
      o.riga('REG-cassetto-voce', '375x812', v.ov === 'visible' && v.inert === 0 && v.scrimHidden !== false ? 'pass' : 'fail', v, { overflow: 'visible', inert: 0, velo: 'nascosto' });
      await page.tap(NB); await page.waitForTimeout(250); await page.keyboard.press('Shift+Tab');
      const sh = await page.evaluate(nl => document.activeElement.closest(nl) ? 'dentro' : 'fuori', NL);
      o.riga('REG-cassetto-shifttab', '375x812', sh === 'dentro' ? 'pass' : 'fail', { shiftTab_dal_primo: sh }, { fuoco: 'dentro' });
    }
    await ctx.close();
  }
  // d) raggruppamento con click reale
  {
    const { ctx, page } = await o.apri(st0, 'plancia', VP['1280x800']);
    const mc = await o.mancanti(page, ['raggruppa']);
    if (mc.length) o.nonApplicabile('REG-raggruppa', '1280x800', mc);
    else {
      await page.click(o.q('raggruppaNonPremuto')); await page.waitForTimeout(200);
      const f = await page.evaluate(() => ({ tag: document.activeElement.tagName, testo: (document.activeElement.textContent || '').slice(0, 20), pressed: document.activeElement.getAttribute('aria-pressed') }));
      o.riga('REG-raggruppa', '1280x800', f.tag === 'BUTTON' && f.pressed === 'true' ? 'pass' : 'fail', f, { fuoco: 'sul pulsante premuto, aria-pressed=true' });
    }
    await ctx.close();
  }
});
