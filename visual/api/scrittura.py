"""Verbi di POST. Tre, e tutti e tre finiscono in `FactoryRuntime.submit()` o nel ciclo di
vita del canale vocale.

Nessuno di essi tocca un file della factory: la plancia CHIEDE alla sessione di agire, non
agisce. E' il vincolo di US-288, verificato dall'AST e non affidato a questo commento.
"""
from __future__ import annotations

import json


def _voce(h) -> None:
    # Accendere un sintetizzatore non e' scrivere sullo stato della factory:
    # e' il ciclo di vita di un consumatore locale. US-288 resta intatta.
    lunghezza = int(h.headers.get("Content-Length") or 0)
    try:
        corpo = json.loads(h.rfile.read(lunghezza) or b"{}")
    except json.JSONDecodeError:
        return h._json({"errore": "corpo non JSON"}, 400)
    voce = h.plancia.voce
    esito = voce.attiva() if corpo.get("attiva") else voce.disattiva()
    return h._json(esito, 200 if esito.get("disponibile") else 503)


def _invia_o_rispondi(h, route: str) -> None:
    lunghezza = int(h.headers.get("Content-Length") or 0)
    if lunghezza > 64_000:
        return h._json({"errore": "richiesta troppo grande"}, 413)
    try:
        corpo = json.loads(h.rfile.read(lunghezza) or b"{}")
    except json.JSONDecodeError:
        return h._json({"errore": "corpo non JSON"}, 400)

    testo = str(corpo.get("testo") or "").strip()
    if not testo:
        return h._json({"errore": "campo `testo` mancante o vuoto"}, 400)

    submitter = h.plancia.submitter
    esito = (submitter.rispondi(testo) if route == "/api/rispondi"
             else submitter.invia(testo, conferma=bool(corpo.get("conferma"))))
    codici = {"conferma-richiesta": 409, "non-disponibile": 503, "occupato": 409,
              "nessun-gate": 409}
    return h._json(esito, codici.get(esito["stato"], 202))


ROTTE_POST = {
    "/api/voce": _voce,
    "/api/invia": lambda h: _invia_o_rispondi(h, "/api/invia"),
    "/api/rispondi": lambda h: _invia_o_rispondi(h, "/api/rispondi"),
}
