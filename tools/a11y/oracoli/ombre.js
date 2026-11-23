/* Misura dell'ombra ai bordi dei pannelli scorrevoli (V4): per ogni pannello due screenshot del bordo, con e senza
   `background-image`, e differenza di pixel. Soglia 12 sul massimo scarto di canale. Usato da v4.js e v4b.js. */
const decode = require('./png.js');
const SOGLIA = 12, SCORRIMENTO_MINIMO = 16;
async function strip(page, sel, edge, hideGrad) {
  const h = await page.evaluate(([s, e, hg]) => { const p = document.querySelector(s); p.style.setProperty('background-image', hg ? 'none' : '', hg ? 'important' : ''); const r = p.getBoundingClientRect();
    return { x: r.left + 10, w: r.width - 40, y: e === 'b' ? r.bottom - 15 : r.top + 2, h: 13 }; }, [sel, edge, hideGrad]);
  return decode(await page.screenshot({ clip: { x: Math.max(0, h.x), y: Math.max(0, h.y), width: Math.max(1, h.w), height: h.h } }));
}
function diff(a, b) { let n = 0, mx = 0; for (let i = 0; i < a.data.length; i += 4) { const d = Math.max(Math.abs(a.data[i] - b.data[i]), Math.abs(a.data[i + 1] - b.data[i + 1]), Math.abs(a.data[i + 2] - b.data[i + 2])); if (d > SOGLIA) n++; if (d > mx) mx = d; } return { px: n, max: mx }; }
async function misuraPannelli(page, selPannelli) {
  const panes = await page.evaluate(sel => [...document.querySelectorAll(sel)].filter(p => p.offsetParent).map(p => ({ n: p.dataset.p, sc: p.scrollHeight > p.clientHeight + 1, max: p.scrollHeight - p.clientHeight })), selPannelli);
  const r = {};
  for (const p of panes) {
    const sel = '[data-p="' + p.n + '"]';
    await page.evaluate(s => { const e = document.querySelector(s); e.scrollTop = 0; e.style.removeProperty('background-image'); }, sel); await page.waitForTimeout(60);
    const bottom0 = diff(await strip(page, sel, 'b', false), await strip(page, sel, 'b', true));
    let topMid = null, bottomEnd = null;
    await page.evaluate(s => document.querySelector(s).style.removeProperty('background-image'), sel);
    const top0 = diff(await strip(page, sel, 't', false), await strip(page, sel, 't', true));
    if (p.sc) {
      await page.evaluate(([s, v]) => { const e = document.querySelector(s); e.style.removeProperty('background-image'); e.scrollTop = v; }, [sel, Math.min(120, p.max / 2)]); await page.waitForTimeout(60);
      topMid = diff(await strip(page, sel, 't', false), await strip(page, sel, 't', true));
      await page.evaluate(s => { const e = document.querySelector(s); e.style.removeProperty('background-image'); e.scrollTop = 1e6; }, sel); await page.waitForTimeout(60);
      bottomEnd = diff(await strip(page, sel, 'b', false), await strip(page, sel, 'b', true));
    }
    await page.evaluate(s => document.querySelector(s).style.removeProperty('background-image'), sel);
    r[p.n] = { scorre: p.sc, scorrimento_px: p.max, basso_inizio: bottom0.max, alto_inizio: top0.max, alto_dopo_scroll: topMid && topMid.max, basso_fine: bottomEnd && bottomEnd.max };
  }
  return r;
}
// verdetto per cella: i pannelli scorrevoli (>= SCORRIMENTO_MINIMO px) hanno ombra in basso a inizio corsa e in alto
// dopo lo scorrimento, e nessuna ombra in basso a fine corsa; i pannelli non scorrevoli non hanno ombre.
// I pannelli che scorrono meno di SCORRIMENTO_MINIMO px non sono giudicati (escluso, dichiarato).
function verdetto(r) {
  const sc = [], esclusi = [], senza = [], ombraFalsa = [];
  for (const [n, v] of Object.entries(r)) {
    if (v.scorre && v.scorrimento_px < SCORRIMENTO_MINIMO) { esclusi.push(n + ':' + v.scorrimento_px + 'px'); continue; }
    if (v.scorre) { if (!(v.basso_inizio > SOGLIA && v.alto_dopo_scroll > SOGLIA && v.basso_fine <= SOGLIA)) senza.push(n); sc.push(n); }
    else if (v.basso_inizio > SOGLIA || v.alto_inizio > SOGLIA) ombraFalsa.push(n);
  }
  return { ok: senza.length === 0 && ombraFalsa.length === 0 && Object.keys(r).length > 0, scorrevoli: sc, senza_ombra: senza, ombra_su_non_scorrevoli: ombraFalsa, esclusi };
}
module.exports = { misuraPannelli, verdetto, SOGLIA, SCORRIMENTO_MINIMO };
