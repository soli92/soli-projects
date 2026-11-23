"""`GET /api/fatti`: i fatti del Resoconto, verbatim dai collettori.

Sottile involucro: legge i pannelli come `/api/state` e delega a `visual.fatti`.
"""
from __future__ import annotations

from visual.fatti import fatti_dei_pannelli
from visual.stato_dati import spente_da_config


def _fatti(h) -> None:
    pannelli = h.plancia.observe()["panels"]
    try:
        attive = h.plancia.capability_attive()
    except OSError:
        attive = None
    spente = spente_da_config(pannelli, attive) if attive is not None else {}
    h._json(fatti_dei_pannelli(pannelli, spente))


ROTTE_GET = {"/api/fatti": _fatti}
