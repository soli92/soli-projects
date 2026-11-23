"""Stato dei dati: una riga per fonte, con uno stato esplicito.

Funzioni pure: ricevono la lista dei pannelli (la forma di `panels` in `/api/state` e dei
messaggi `pannello` del canale push) e restituiscono il payload. Lo stesso calcolo serve la
rotta HTTP e il client che riceve i pannelli dal canale: nessun secondo percorso di lettura.

Stati di una fonte:

- `letta`       almeno una lettura disponibile e nessuna stantia;
- `stantia`     disponibile ma letta da piu' di `stale_after_seconds`: porta l'eta';
- `guasta`      nessuna lettura disponibile e la fonte non e' spenta: porta la ragione;
- `spenta`      la capability e' spenta nella configurazione: porta la ragione, NON e' un guasto;
- `in_lettura`  la prima lettura non e' ancora arrivata (solo dal canale push).

Spento non e' guasto: i due conteggi sono separati. `guasti.n` non e' mai un «0» quando
qualche fonte e' ancora in lettura: `guasti.completo` lo dichiara.
"""
from __future__ import annotations

from typing import Iterable, Mapping

LETTA, STANTIA, GUASTA, SPENTA, IN_LETTURA = "letta", "stantia", "guasta", "spenta", "in_lettura"
STATI = (LETTA, STANTIA, GUASTA, SPENTA, IN_LETTURA)

#: La parola che una persona legge, dichiarata qui: la vista non la compone.
PAROLE = {LETTA: "leggibile", STANTIA: "stantia", GUASTA: "non osservabile",
          SPENTA: "spenta", IN_LETTURA: "in lettura"}

#: Pannello -> blocco di `factory.config.yaml` che lo accende. Una capability spenta rende il
#: pannello non osservabile per scelta, non per guasto. Elenco dichiarato, non dedotto dal
#: testo di una ragione.
CAPABILITY_DEI_PANNELLI = {"cost_alert": "cost_alert"}


def spente_da_config(pannelli: Iterable[Mapping], attive: Iterable[str]) -> dict:
    """`{chiave pannello: ragione}` per i pannelli la cui capability non e' tra le attive."""
    attive = set(attive)
    spente = {}
    for p in pannelli:
        blocco = CAPABILITY_DEI_PANNELLI.get(p.get("key"))
        if blocco and blocco not in attive:
            spente[p["key"]] = (f"capability «{blocco}» spenta: `enabled` non è true "
                                f"in factory.config.yaml")
    return spente


def _spento_dichiarato(p: Mapping, spente: Mapping) -> str | None:
    """Ragione di spegnimento se il pannello e' spento e non osservabile; altrimenti None."""
    if p.get("observable"):
        return None
    if p.get("key") in spente:
        return spente[p["key"]]
    letture = p.get("readings") or []
    if p.get("spento") is True or (letture and all(r.get("spento") is True for r in letture)):
        return next((r.get("reason") for r in letture if r.get("reason")), "spenta")
    return None


def classifica(p: Mapping, spente: Mapping | None = None) -> dict:
    """Stato esplicito di un pannello: `{stato, ragione, capability_spenta}`."""
    spente = spente or {}
    letture = p.get("readings") or []
    ragione_spento = _spento_dichiarato(p, spente)
    if ragione_spento is not None:
        return {"stato": SPENTA, "ragione": ragione_spento}
    if p.get("in_lettura") is True and not p.get("observable"):
        return {"stato": IN_LETTURA,
                "ragione": next((r.get("reason") for r in letture if r.get("reason")), None)}
    if not p.get("observable"):
        ragioni = [r.get("reason") for r in letture if r.get("reason")]
        return {"stato": GUASTA, "ragione": "; ".join(dict.fromkeys(ragioni)) or "nessuna ragione dichiarata"}
    if any(r.get("available") and r.get("stale") for r in letture):
        eta = max(r.get("age_seconds") or 0 for r in letture if r.get("available") and r.get("stale"))
        return {"stato": STANTIA, "ragione": f"stantio: lettura di {max(1, round(eta / 60))} min fa"}
    return {"stato": LETTA, "ragione": None}


def riga(p: Mapping, spente: Mapping | None = None) -> dict:
    letture = p.get("readings") or []
    c = classifica(p, spente)
    utili = [r for r in letture if r.get("available")] or letture
    etas = [r["age_seconds"] for r in utili if r.get("age_seconds") is not None]
    dati = [r["data_age_seconds"] for r in utili if r.get("data_age_seconds") is not None]
    non_disp = [r for r in letture if not r.get("available")]
    return {
        "key": p.get("key"),
        "titolo": p.get("titolo"),
        "source": p.get("source"),
        "stato": c["stato"],
        "parola": PAROLE[c["stato"]],
        "ragione": c["ragione"],
        # la lettura piu' vecchia tra quelle che contano: non si annuncia fresca una fonte
        # di cui una parte e' vecchia
        "age_seconds": max(etas) if etas else None,
        "data_age_seconds": max(dati) if dati else None,
        "letture": len(letture),
        "letture_non_disponibili": len(non_disp),
        # fonte leggibile solo in parte: le ragioni delle letture mancanti, verbatim
        "parziale": c["stato"] in (LETTA, STANTIA) and bool(non_disp),
        "ragioni_letture_mancanti": [r.get("reason") for r in non_disp] if c["stato"] in (LETTA, STANTIA) else [],
    }


def stato_dei_dati(pannelli: Iterable[Mapping], spente: Mapping | None = None) -> dict:
    """Il payload: righe, e guasti e spenti contati a parte."""
    righe = [riga(p, spente) for p in pannelli]
    per_stato = {s: [r["key"] for r in righe if r["stato"] == s] for s in STATI}
    return {
        "righe": righe,
        "fonti": len(righe),
        "per_stato": {s: len(k) for s, k in per_stato.items()},
        # separati: spento non e' guasto. `completo` falso = c'e' ancora qualcuno in lettura,
        # e allora «0 guasti» non e' una misura ma un'assenza di lettura.
        "guasti": {"n": len(per_stato[GUASTA]), "fonti": per_stato[GUASTA],
                   "completo": not per_stato[IN_LETTURA]},
        "spenti": {"n": len(per_stato[SPENTA]), "fonti": per_stato[SPENTA]},
        "stantie": {"n": len(per_stato[STANTIA]), "fonti": per_stato[STANTIA]},
        "in_lettura": {"n": len(per_stato[IN_LETTURA]), "fonti": per_stato[IN_LETTURA]},
        "parole": PAROLE,
    }
