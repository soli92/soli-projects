"""Catalogo dei comandi, derivato da CAPABILITIES.md e da .claude/commands/.

Modulo puro: nessun I/O all'import, ogni funzione riceve la radice del progetto.

Formato letto (verificato su CAPABILITIES.md reale, non assunto):

- le famiglie sono le intestazioni `## Quando ...` (il «Quando» iniziale e' tolto); le
  sezioni `## §...` portano tabelle `| Aspetto | Valore |` con righe `| Comando | `/x` ... |`,
  e anche queste riconoscono i comandi ma con la famiglia della sezione;
- nessuna riga di tabella comincia con `` | `/ ``: il comando sta nella seconda cella
  (`| Health check | `/lint` + `wiki-lint` | si | ... |`). Una cella puo' averne piu' d'uno
  (`/dev <TSK-id>`, `/storage` (alias `/minio`)) e lo stesso comando puo' comparire in piu'
  righe: vale la prima occorrenza, le altre sono dichiarate in `Catalogo.ripetuti`;
- il pipe dentro una cella e' scritto `\\|` e non separa le celle;
- l'esistenza di un comando e' un file `.claude/commands/<nome>.md`.

Cio' che il parser non riconosce non sparisce: un file in `.claude/commands/` senza riga in
CAPABILITIES.md entra nella famiglia `ALTRI` con la descrizione del suo frontmatter. Un
comando citato in CAPABILITIES.md ma senza file non e' nel catalogo (non si puo' lanciare):
e' in `Catalogo.senza_file`.
"""
from __future__ import annotations

import re
from dataclasses import dataclass
from pathlib import Path

CAPABILITIES = "CAPABILITIES.md"
COMANDI_DIR = Path(".claude") / "commands"
ALTRI = "Altri comandi"
DESCRIZIONE_MAX = 200

_HEADING = re.compile(r"^##\s+(.+?)\s*$")
_COMANDO = re.compile(r"`/([a-z][a-z0-9-]*)(?=[\s`])")
_CELLA = re.compile(r"(?<!\\)\|")


class CatalogoErrore(Exception):
    """CAPABILITIES.md o .claude/commands/ non leggibili: nessun catalogo da dare."""


@dataclass(frozen=True)
class Voce:
    famiglia: str
    nome: str          # senza barra iniziale: `lint`
    descrizione: str
    origine: str       # `CAPABILITIES.md:56` oppure `.claude/commands/<nome>.md`
    file: str          # `.claude/commands/<nome>.md`


@dataclass(frozen=True)
class Catalogo:
    voci: tuple
    senza_file: tuple  # (nome, riga) citati in CAPABILITIES.md senza file di comando
    ripetuti: tuple    # (nome, riga) occorrenze successive alla prima

    def nomi(self) -> list:
        return [v.nome for v in self.voci]

    def per_famiglia(self) -> dict:
        out: dict = {}
        for v in self.voci:
            out.setdefault(v.famiglia, []).append(v)
        return out


def _breve(testo: str) -> str:
    testo = re.sub(r"\s+", " ", testo.replace("`", "")).strip()
    if len(testo) <= DESCRIZIONE_MAX:
        return testo
    return testo[: DESCRIZIONE_MAX - 1].rstrip() + "…"


def _celle(riga: str) -> list:
    corpo = riga.strip()
    corpo = corpo[1:] if corpo.startswith("|") else corpo
    corpo = corpo[:-1] if corpo.endswith("|") and not corpo.endswith("\\|") else corpo
    return [c.replace("\\|", "|").strip() for c in _CELLA.split(corpo)]


def _separatore(celle: list) -> bool:
    return bool(celle) and all(re.fullmatch(r":?-{3,}:?", c) for c in celle if c) and any(celle)


def comandi_su_disco(root: Path) -> dict:
    """nome -> percorso relativo del file, per i `.claude/commands/*.md` (non ricorsivo)."""
    cartella = Path(root) / COMANDI_DIR
    if not cartella.is_dir():
        raise CatalogoErrore(f"cartella dei comandi assente: {COMANDI_DIR.as_posix()}")
    return {p.stem: (COMANDI_DIR / p.name).as_posix() for p in sorted(cartella.glob("*.md"))}


def descrizione_file(root: Path, rel: str) -> str:
    """`description:` del frontmatter del comando; vuota se manca (nessuna invenzione)."""
    try:
        testo = (Path(root) / rel).read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError):
        return ""
    if not testo.startswith("---"):
        return ""
    fine = testo.find("\n---", 3)
    blocco = testo[3:fine] if fine > 0 else ""
    trovato = re.search(r"^description:\s*(.+)$", blocco, re.M)
    return _breve(trovato.group(1).strip().strip("'\"")) if trovato else ""


def leggi_capabilities(testo: str) -> list:
    """Occorrenze `(famiglia, nome, descrizione, riga)` nell'ordine del documento."""
    famiglia = ""
    intestazione_tabella: list = []
    out = []
    for n, riga in enumerate(testo.splitlines(), start=1):
        h = _HEADING.match(riga)
        if h:
            titolo = h.group(1)
            famiglia = re.sub(r"^Quando\s+", "", titolo) if titolo.startswith("Quando ") \
                else titolo.lstrip("§").strip()
            intestazione_tabella = []
            continue
        if not riga.lstrip().startswith("|") or not famiglia:
            intestazione_tabella = [] if not riga.strip() else intestazione_tabella
            continue
        celle = _celle(riga)
        if _separatore(celle):
            continue
        if not intestazione_tabella:
            intestazione_tabella = [c.lower() for c in celle]
            continue
        if len(celle) < 2:
            continue
        nomi = _COMANDO.findall(celle[1])
        if not nomi:
            continue
        quando = next((i for i, c in enumerate(intestazione_tabella) if c.startswith("quando")), None)
        if quando is not None and quando < len(celle):
            desc = celle[quando]
        else:
            desc = celle[1].split("—", 1)[1] if "—" in celle[1] else ""
        for nome in dict.fromkeys(nomi):
            out.append((famiglia, nome, _breve(desc), n))
    return out


def costruisci(root: Path) -> Catalogo:
    """Catalogo completo. Errore dichiarato se CAPABILITIES.md non si legge o non ha famiglie."""
    root = Path(root)
    path = root / CAPABILITIES
    try:
        testo = path.read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError) as exc:
        raise CatalogoErrore(f"{CAPABILITIES} non leggibile: {exc}") from exc
    if not re.search(r"^## Quando ", testo, re.M):
        raise CatalogoErrore(f"{CAPABILITIES} senza intestazioni `## Quando ...`: formato non riconosciuto")
    su_disco = comandi_su_disco(root)

    voci: list = []
    visti: set = set()
    senza_file: list = []
    ripetuti: list = []
    for famiglia, nome, desc, riga in leggi_capabilities(testo):
        if nome in visti:
            ripetuti.append((nome, riga))
            continue
        if nome not in su_disco:
            senza_file.append((nome, riga))
            continue
        visti.add(nome)
        rel = su_disco[nome]
        voci.append(Voce(famiglia, nome, desc or descrizione_file(root, rel),
                         f"{CAPABILITIES}:{riga}", rel))
    for nome, rel in su_disco.items():
        if nome not in visti:
            voci.append(Voce(ALTRI, nome, descrizione_file(root, rel), rel, rel))
    return Catalogo(tuple(voci), tuple(senza_file), tuple(ripetuti))
