# Oracoli della plancia (V1-V14, G6, C9)

Oracoli di accettazione della plancia a compartimenti, parametrizzati sull'URL e su una mappa dei selettori.

```bash
# prototipo e baseline: servire .../03-prototipo e puntare a genui-v2/
node tools/a11y/oracoli/esegui-tutti.js --bersaglio=prototipo --url=http://127.0.0.1:18840/genui-v2/
node tools/a11y/oracoli/esegui-tutti.js --bersaglio=baseline  --url=http://127.0.0.1:18840/genui-v2/
# plancia servita da visual/ (radice sintetica)
node tools/a11y/oracoli/esegui-tutti.js --bersaglio=build --url=http://127.0.0.1:18842/
```

Ogni oracolo si lancia anche da solo (`node tools/a11y/oracoli/v1.js --bersaglio=... --url=...`) e scrive
`esiti/<bersaglio>/<oracolo>.json` con una riga per cella: `id`, `esito`, `valori`, `soglia`.

Esiti: `pass`, `fail`, `informativo`, `non_applicabile`. Quest'ultimo vuol dire che i selettori che servono
all'oracolo non ci sono nella pagina (sono elencati): **non e' un passaggio**.

I selettori stanno tutti in `bersagli.js`; per adattare gli oracoli a un'altra pagina si cambia quel file,
non gli oracoli. Il bersaglio `baseline` e' la versione del prototipo precedente alle correzioni: ogni oracolo
deve vedere li' il difetto che dichiara.
