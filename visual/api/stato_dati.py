"""`GET /api/stato-dati`: una riga per fonte con stato esplicito (guasti e spenti separati).

Sottile involucro: legge i pannelli come `/api/state` e delega a `visual.stato_dati`.
"""
from __future__ import annotations

from visual.stato_dati import spente_da_config, stato_dei_dati


def _stato_dati(h) -> None:
    pannelli = h.plancia.observe()["panels"]
    try:
        attive = h.plancia.capability_attive()
    except OSError:
        attive = None          # config illeggibile: nessuna fonte si dichiara spenta
    spente = spente_da_config(pannelli, attive) if attive is not None else {}
    h._json(stato_dei_dati(pannelli, spente))


ROTTE_GET = {"/api/stato-dati": _stato_dati}
