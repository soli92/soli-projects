/* Misura A8a-A8j sulla plancia a compartimenti (criteri US-451 AC11; C9 per A8i).
   Uso: node misura-a8.js --bersaglio=<prototipo|baseline|build|plancia> --url=<base> [--stato=worst|riposo|wave|guasta] [--out=<file.json>]
   Il bersaglio, l'URL e i selettori vengono da ../oracoli/bersagli.js (una sola mappa per oracoli e misure).
   Stato (worst, riposo, wave, guasta): sul prototipo e' un parametro dell'URL; sulla plancia servita e' quello della radice sintetica con
   cui si avvia il server (il parametro --stato serve solo a nominare il file: va avviata una radice per stato).
   Ogni numero e' una misura sul DOM reale; nessuna soglia viene ritoccata per far passare.
   A8i adeguato a C9: da 768 px di lato corto in su la mappa e' visibile e il vicinato no; sotto 768 px il vicinato. */
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
const { BERSAGLI } = require('../oracoli/bersagli.js');
const arg = {}; process.argv.slice(2).forEach(x => { const m = /^--([^=]+)=(.*)$/.exec(x); if (m) arg[m[1]] = m[2]; });
const BERS = arg.bersaglio || 'prototipo', B = BERSAGLI[BERS];
if (!B) throw new Error('bersaglio sconosciuto: ' + BERS);
if (!arg.url) throw new Error('manca --url=<base>');
const BASE = arg.url.replace(/([^/])$/, '$1/') + B.file;
const SEL = B.sel, R = arg.r || '3';
const VP = [[320,568],[375,812],[844,390],[768,1024],[1024,768],[1280,800],[1440,900],[1920,1080],[2560,1440]];
const COMP = B.compartimenti[0] === null ? [null] : B.compartimenti;
const STATO = arg.stato || 'worst';
const out = { bersaglio: BERS, url: BASE, stato: STATO, statoDaUrl: B.statoDaUrl };
const visible = `function vis(e){var r=e.getBoundingClientRect();if(r.width<=0||r.height<=0)return false;var s=getComputedStyle(e);if(s.visibility==='hidden'||s.display==='none')return false;return true}`;

async function ctxPage(b, w, h, coarse) {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: !!coarse, isMobile: !!coarse, deviceScaleFactor: 1 });
  const p = await c.newPage();
  p.on('pageerror', e => (out.erroriPagina = out.erroriPagina || []).push(e.message));
  return { c, p };
}
async function apri(p, _r, comp, extra) {
  const h = comp ? '#' + comp : '';
  const q = B.statoDaUrl ? `?r=${R}&s=${STATO}&pulito=1${extra || ''}` : '';
  await p.goto(BASE + q + h);
  await p.waitForFunction(() => document.documentElement.hasAttribute('data-pronto'), null, { timeout: 4000 }).catch(() => { out.senzaDataPronto = true; });
  await p.waitForTimeout(150);
}
// nomi dei nodi della mappa, per verificare quale pagina apre un tocco: dal DOM, altrimenti dal sorgente servito
let NOMI = null;
async function leggiNomi() {
  const b = await chromium.launch(); const c = await b.newContext(); const p = await c.newPage();
  await apri(p, 'd', COMP[0] || 'plancia');
  NOMI = await p.evaluate(() => (window.WD && window.WD.names) || null).catch(() => null);
  await b.close();
  if (!NOMI) { try { const t = await (await fetch(BASE)).text(); const m = /var WD=(\{[^\n]*\});/.exec(t); if (m) NOMI = JSON.parse(m[1]).names; } catch (e) { /* sorgente non leggibile */ } }
}
const DIRS = ['d'];
const A = {};
function put(k, r, key, val) { ((A[k] = A[k] || {})[r] = A[k][r] || {})[key] = val; }

(async () => {
  await leggiNomi();
  const b = await chromium.launch();
  for (const r of DIRS) {
    for (const coarse of [false, true]) {
      for (const [w, h] of VP) {
        const { c, p } = await ctxPage(b, w, h, coarse);
        for (const comp of COMP) {
          await apri(p, r, comp);
          const m = await p.evaluate(`(function(){${visible}
            var de=document.documentElement,res={};
            res.sw=de.scrollWidth;res.iw=innerWidth;res.bsw=document.body.scrollWidth;res.sh=de.scrollHeight;
            var sc=[],clip=[];
            document.querySelectorAll('body *').forEach(function(e){
              if(!vis(e))return;var s=getComputedStyle(e);
              if(e.closest('svg')&&e.tagName!=='svg')return;
              if(e.scrollWidth>e.clientWidth+1&&e.clientWidth>2){
                if(/(auto|scroll)/.test(s.overflowX)&&!e.hasAttribute('data-scorre'))sc.push(e.tagName+'.'+(typeof e.className==='string'?e.className:'')+'#'+e.id);
                else if(/(hidden|clip)/.test(s.overflowX)&&e.tagName!=='svg'&&e.tagName!=='BUTTON'&&!/ellipsis/.test(s.textOverflow))clip.push(e.tagName+'.'+(typeof e.className==='string'?e.className:'')+'#'+e.id)}});
            res.scrollers=sc.slice(0,5);res.nscroll=sc.length;res.clip=clip.slice(0,5);res.nclip=clip.length;
            var top=0,bot=0,cr=[];
            document.querySelectorAll('header,nav,div,p,ul').forEach(function(e){var s=getComputedStyle(e);if(s.position!=='sticky'&&s.position!=='fixed')return;
              if(!vis(e)||e.closest('dialog'))return;var rr=e.getBoundingClientRect();
              if(rr.bottom<0||rr.top>innerHeight||rr.height<=0)return;
              cr.push(e.id||e.className);if(rr.top<innerHeight/2)top=Math.max(top,rr.bottom);else bot=Math.max(bot,innerHeight-rr.top)});
            res.chrome=Math.round(top+bot);res.chromeEls=cr;
            var pr=[].slice.call(document.querySelectorAll('${SEL.compartimento} ${SEL.primo}')).filter(vis)[0];
            res.primoTop=pr?Math.round(pr.getBoundingClientRect().top):null;
            var pn=[].slice.call(document.querySelectorAll('${SEL.pannello}')).filter(vis);
            res.paneH=pn.map(function(e){return e.scrollHeight});
            res.paneScroll=pn.some(function(e){return /(auto|scroll)/.test(getComputedStyle(e).overflowY)&&e.scrollHeight>e.clientHeight+1});
            var L=[],R=0,Lm=1e9;pn.forEach(function(e){var rr=e.getBoundingClientRect();Lm=Math.min(Lm,rr.left);R=Math.max(R,rr.right);L.push(Math.round(rr.left/8))});
            res.union=pn.length?+((R-Lm)/innerWidth).toFixed(3):0;res.cols=new Set(L).size;
            var rp=[].slice.call(document.querySelectorAll('${SEL.compartimento} ${SEL.reparto}')).filter(vis);res.repCols=new Set(rp.map(function(e){return Math.round(e.getBoundingClientRect().left/8)})).size;
            var small=[],all=0;
            document.querySelectorAll('a[href],button,input,select,summary,[tabindex="0"]').forEach(function(e){
              if(!vis(e)||e.classList.contains('salta')||e.closest('.solo-lettori'))return;var rr=e.getBoundingClientRect();
              all++;if(rr.width<43.5||rr.height<43.5)small.push(e.tagName+'.'+(typeof e.className==='string'?e.className:'')+' '+Math.round(rr.width)+'x'+Math.round(rr.height))});
            res.tt=all;res.small=small.slice(0,6);res.nsmall=small.length;
            res.modoW=de.getAttribute('data-wmodo');
            return res})()`);
          (out.raw = out.raw || {})[`r${r}|${w}x${h}|${comp || 'pagina'}|${coarse ? 'coarse' : 'fine'}`] = m;
        }
        await c.close();
      }
    }
  }
  // ---- A8e: lunghezza di riga (dettagli aperti), Plancia ----
  for (const r of DIRS) for (const [w, h] of VP) {
    if (![375, 768, 1280, 1920, 2560].includes(w)) continue;
    const { c, p } = await ctxPage(b, w, h, false);
    await apri(p, r, 'plancia');
    const m = await p.evaluate(`(function(){
      document.querySelectorAll('${SEL.resDetails}').forEach(function(d){d.open=true});
      var ps=[].slice.call(document.querySelectorAll('${SEL.resParagrafi}'));
      function median(a){a=a.slice().sort(function(x,y){return x-y});return a.length?a[Math.floor(a.length/2)]:null}
      var all=[];
      ps.forEach(function(p){var lines={},order=[];var w=document.createTreeWalker(p,NodeFilter.SHOW_TEXT),n;
        while(n=w.nextNode()){var t=n.nodeValue,re=/\\S+\\s*/g,mm;while(mm=re.exec(t)){var rg=document.createRange();rg.setStart(n,mm.index);rg.setEnd(n,mm.index+mm[0].length);var rr=rg.getClientRects();if(!rr.length)continue;var cy=(rr[0].top+rr[0].bottom)/2,y=null;for(var q=0;q<order.length;q++){if(Math.abs(order[q]-cy)<9){y=order[q];break}}if(y===null){y=cy;order.push(y);lines[y]=0}lines[y]+=mm[0].length}}
        order.sort(function(a,b){return a-b});var full=order.slice(0,-1).map(function(y){return lines[y]});
        if(full.length>=2)all.push({med:median(full),min:Math.min.apply(null,full),max:Math.max.apply(null,full)})});
      return {paragrafi:all.length,mediana:median(all.map(function(x){return x.med})),min:Math.min.apply(null,all.map(function(x){return x.min})),max:Math.max.apply(null,all.map(function(x){return x.max}))}})()`);
    put('A8e', r, `${w}`, m);
    await c.close();
  }
  // ---- A8i: grafo (tap su un nodo / vicinato / altezza visibile) ----
  for (const r of DIRS) for (const [w, h] of VP) {
    const { c, p } = await ctxPage(b, w, h, true);
    await apri(p, r, 'grafo-wiki');
    const info = await p.evaluate(`(function(){var de=document.documentElement;${visible}
      var fig=document.querySelector('${SEL.mappaFig}'),vic=document.querySelector('${SEL.vicTela}');
      var mv=!!fig&&vis(fig),vv=!!vic&&vis(vic)&&document.querySelectorAll('${SEL.vicNodo}').length>0;
      var el=[fig,vic].filter(function(e){return e&&vis(e)})[0];
      if(!el)return {modo:de.getAttribute('${SEL.modoAttr}'),assente:true,mappaVisibile:mv,vicinatoVisibile:vv,vh:innerHeight,vis:0,top:0,h:0};
      var rr=el.getBoundingClientRect();return {modo:de.getAttribute('${SEL.modoAttr}'),mappaVisibile:mv,vicinatoVisibile:vv,top:Math.round(rr.top),h:Math.round(rr.height),vis:Math.round(Math.max(0,Math.min(rr.bottom,innerHeight)-Math.max(rr.top,0))),vh:innerHeight}})()`);
    let tap = null;
    if (info.assente) {
      tap = { tipo: 'assente', ok: false };
    } else if (info.vicinatoVisibile && !info.mappaVisibile) {
      const first = await p.$(SEL.vicNodo);
      await first.scrollIntoViewIfNeeded();
      const nome = await first.$eval(SEL.vicNome, e => e.textContent);
      const bb = await first.boundingBox();
      await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2);
      await p.waitForTimeout(150);
      const centro = await p.$eval(SEL.vicCentro, e => e.textContent);
      tap = { tipo: 'vicinato', ok: centro === nome, nome, centro, dimBottone: [Math.round(bb.width), Math.round(bb.height)] };
    } else {
      await p.evaluate(`document.querySelector('${SEL.mappaArea}').scrollIntoView({block:'center'})`);
      await p.waitForTimeout(100);
      const pts = await p.evaluate(`(function(){var out=[],cs=document.querySelectorAll('${SEL.mappaNodo}');for(var i=7;i<cs.length;i+=13){var r=cs[i].getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;if(x>4&&x<innerWidth-4&&y>4&&y<innerHeight-4)out.push([i,x,y])}return out})()`);
      let pick = 0, cand = 0, tot = 0, unreachable = 0;
      for (const [i, x, y] of pts) {
        tot++;
        await p.evaluate(`(function(){var c=document.querySelector('${SEL.candidati}');c.hidden=true;c.innerHTML=''})()`);
        await p.touchscreen.tap(x, y);
        await p.waitForTimeout(30);
        const res = await p.evaluate(`(function(){var tit=document.querySelector('${SEL.titoloPagina}').textContent.replace('Pagina: ','');
          var c=document.querySelector('${SEL.candidati}');return {tit:tit,cand:[].slice.call(c.querySelectorAll('button')).map(function(b){return b.textContent})}})()`);
        const expected = NOMI ? NOMI[i] : null;
        if (res.tit === expected) pick++;
        else if (res.cand.includes(expected)) cand++;
        else unreachable++;
      }
      tap = { tipo: 'mappa', nodiProvati: tot, selezioneDiretta: pick, viaElencoCandidati: cand, nonRaggiunti: unreachable, ok: unreachable === 0 };
    }
    put('A8i', r, `${w}x${h}`, { info, tap });
    await c.close();
  }
  // ---- A8j: zoom 200 % / 400 % + testo 200 %, e fuoco non coperto ----
  const ZOOM = [[640, 512, '200%'], [320, 256, '400%']];
  for (const r of DIRS) {
    for (const [w, h, lab] of ZOOM) {
      const { c, p } = await ctxPage(b, w, h, false);
      const rows = [];
      for (const comp of COMP) {
        await apri(p, r, comp);
        const m = await p.evaluate(`(function(){var de=document.documentElement;var navOk=!!document.querySelector('${SEL.navLink}');var prim=[].slice.call(document.querySelectorAll('${SEL.compartimento} ${SEL.primo}')).length;
          var cl=0;document.querySelectorAll('${SEL.compartimento} *').forEach(function(e){var s=getComputedStyle(e);if(e.tagName==='svg'||e.closest('svg'))return;if(/(hidden|clip)/.test(s.overflowX)&&e.scrollWidth>e.clientWidth+1&&e.clientWidth>2&&!/ellipsis/.test(s.textOverflow)&&e.tagName!=='BUTTON')cl++});
          return {hscroll:de.scrollWidth>innerWidth,sw:de.scrollWidth,iw:innerWidth,primo:prim,clip:cl,navLink:navOk}})()`);
        rows.push({ comp: comp || 'pagina', ...m });
      }
      await apri(p, r, 'plancia');
      let coperto = 0, passi = 0, dettagli = [];
      for (let i = 0; i < 30; i++) {
        await p.keyboard.press('Tab');
        const f = await p.evaluate(`(function(){var a=document.activeElement;if(!a||a===document.body)return null;var r=a.getBoundingClientRect();if(r.width<=0)return {skip:1};
          var cx=Math.min(Math.max(r.left+r.width/2,1),innerWidth-1),cy=Math.min(Math.max(r.top+Math.min(r.height/2,10),1),innerHeight-1);var t=document.elementFromPoint(cx,cy);
          return {cov:!(t===a||a.contains(t)||(t&&t.contains(a)&&t.tagName==='LABEL')),tag:a.tagName+'#'+a.id+'.'+(typeof a.className==='string'?a.className:''),top:Math.round(r.top),h:Math.round(r.height),by:t&&(t.id||t.className)}})()`);
        if (!f || f.skip) continue;
        passi++;
        if (f.cov) { coperto++; if (dettagli.length < 3) dettagli.push(f); }
      }
      put('A8j', r, lab, { rows, fuocoTab: { soste: passi, coperte: coperto, dettagli } });
      await c.close();
    }
    const { c, p } = await ctxPage(b, 375, 812, false);
    const rows = [];
    for (const comp of COMP) {
      await apri(p, r, comp);
      await p.evaluate(`document.documentElement.style.fontSize='200%'`);
      await p.waitForTimeout(150);
      rows.push(Object.assign({ comp: comp || 'pagina' }, await p.evaluate(`(function(){var de=document.documentElement;return {hscroll:de.scrollWidth>innerWidth,sw:de.scrollWidth,iw:innerWidth}})()`)));
    }
    put('A8j', r, 'testo200%@375', { rows });
    await c.close();
  }
  out.A = A;
  const dest = arg.out || path.join(__dirname, 'esiti', `a8-${BERS}-${STATO}.json`);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (!NOMI) out.nomiNodiNonLeggibili = true;
  fs.writeFileSync(dest, JSON.stringify(out, null, 1));
  await b.close();
  console.log('scritto', dest);
})().catch(e => { console.error(e); process.exit(1); });
