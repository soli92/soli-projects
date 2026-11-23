/* V2 - il ridisegno conserva il fuoco e i gruppi aperti; V3 - l'ordine di Tab coincide con l'ordine visivo.
   Selettori richiesti: campoCerca, evento, canale, raggruppa, dettagliRidisegno (V2); areeConNome (V3).
   V2 passa se, dopo evento, 3 cambi di canale e cambio di raggruppamento, il fuoco resta sul campo di ricerca,
   il suo valore e' conservato e, dopo l'evento, i details aperti restano aperti. Controllo: un'azione che non
   ridisegna (Shift+Tab, Tab) riporta il fuoco sul campo.
   V3 passa se, per ogni larghezza, la sequenza dei pannelli per (top, left) coincide con quella del Tab reale. */
const { esegui, VP } = require('./lib.js');
esegui('v2v3', async o => {
  // ---- V2
  for (const s of o.statiDa(['worst', 'guasta'])) for (const vpn of ['1280x800', '375x812']) {
    const cella = `${vpn}|${s}`;
    const { ctx, page } = await o.apri(s, 'plancia', VP[vpn], { noPulito: true });
    const mc = await o.mancanti(page, ['campoCerca', 'raggruppa']);
    if (mc.length) { o.nonApplicabile('V2', cella, mc); await ctx.close(); continue; }
    const cq = o.q('campoCerca'), dd = o.q('dettagliRidisegno');
    const stato = () => page.evaluate(([cq, dd]) => { const a = document.activeElement; return { ae: a.tagName + '#' + (a.id || a.getAttribute('data-grp') || ''), val: (document.querySelector(cq) || {}).value, det: [...document.querySelectorAll(dd)].map(d => d.open ? 1 : 0).join('') }; }, [cq, dd]);
    const prep = async () => { await page.locator(cq).scrollIntoViewIfNeeded(); await page.evaluate(c => { document.querySelector(c).value = ''; }, cq); await page.focus(cq); await page.keyboard.type('ab');
      await page.evaluate(dd => document.querySelectorAll(dd).forEach(d => d.open = true), dd); await page.focus(cq); };
    const r = {};
    await prep(); r.base = await stato(); await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab'); r.controllo_no_redraw = await stato();
    await prep();
    const simOn = await page.evaluate(sel => { const b = document.querySelector(sel); if (!b || b.getAttribute('aria-disabled') === 'true') return false; b.click(); return true; }, o.q('evento'));
    if (simOn) { await page.waitForTimeout(200); r.evento = await stato(); } else r.evento = 'n/a (disabilitato in ' + s + ')';
    for (const [n, k] of [['canale1', 'riconnessione'], ['canale2', 'caduto'], ['canale3', 'ok']]) {
      await prep(); await page.evaluate(sel => document.querySelector(sel).click(), o.q('canale', k)); await page.waitForTimeout(200); r[n] = await stato();
    }
    await prep(); await page.evaluate(sel => document.querySelector(sel).click(), o.q('raggruppaNonPremuto')); await page.waitForTimeout(200); r.raggruppa = await stato();
    r.errs = page.errs;
    const dopo = ['evento', 'canale1', 'canale2', 'canale3', 'raggruppa'].map(k => r[k]).filter(x => typeof x === 'object');
    const cond = {
      fuoco_su_campo: dopo.every(x => x.ae === 'INPUT#' + cq.replace('#', '')), valore_conservato: dopo.every(x => x.val === 'ab'),
      details_aperti_dopo_evento: typeof r.evento !== 'object' || !/0/.test(r.evento.det),
      controllo_fuoco_torna: r.controllo_no_redraw.ae === 'INPUT#' + cq.replace('#', ''),
    };
    o.riga('V2', cella, Object.values(cond).every(Boolean) ? 'pass' : 'fail', { condizioni: cond, ...r }, { fuoco: 'INPUT#' + cq.replace('#', '') + ' su 5 azioni', details_aperti_dopo_evento: 'tutti' });
    await ctx.close();
  }
  // ---- V3
  for (const w of [768, 1023, 1024, 1280, 1599, 1600, 1920]) {
    const cella = String(w);
    const { ctx, page } = await o.apri(o.statiDa(['worst'])[0], 'plancia', [w, w === 1024 ? 768 : 800]);
    const mc = await o.mancanti(page, ['areeConNome']);
    if (mc.length) { o.nonApplicabile('V3', cella, mc); await ctx.close(); continue; }
    const r = await page.evaluate(sel => { const P = [...document.querySelectorAll(sel)].filter(p => p.offsetParent);
      const rc = P.map(p => { const b = p.getBoundingClientRect(); return { n: p.dataset.p, t: Math.round(b.top / 6), l: Math.round(b.left), top: Math.round(b.top), left: Math.round(b.left) }; });
      return { dom: P.map(p => p.dataset.p), vis: [...rc].sort((a, b) => a.t - b.t || a.l - b.l).map(x => x.n), rect: rc.map(x => x.n + '@' + x.left + ',' + x.top) }; }, o.q('areeConNome'));
    await page.evaluate(() => { document.activeElement.blur(); scrollTo(0, 0); }); const seq = [];
    for (let i = 0; i < 60; i++) { await page.keyboard.press('Tab'); const p = await page.evaluate(() => { const a = document.activeElement; const q = a && a.closest && a.closest('[data-p]'); return q ? q.dataset.p : null; }); if (p && seq[seq.length - 1] !== p) seq.push(p); }
    r.tab = seq.filter((x, i) => seq.indexOf(x) === i);
    const coincide = JSON.stringify(r.vis) === JSON.stringify(r.tab);
    o.riga('V3', cella, coincide ? 'pass' : 'fail', r, { coincide: true });
    await ctx.close();
  }
});
