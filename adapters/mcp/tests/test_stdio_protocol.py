"""
Test stdio con JSON-RPC scritto a mano.

Il client dell'SDK chiede sempre LATEST_PROTOCOL_VERSION: un handshake fatto con lui
non proverebbe nulla sulle altre versioni. Qui il server gira in un sottoprocesso e
parla JSON-RPC grezzo (un messaggio per riga) su stdin/stdout.
"""
import hashlib
import json
import os
import queue
import subprocess
import sys
import threading
from pathlib import Path

import pytest
import yaml
from mcp.shared.version import LATEST_PROTOCOL_VERSION, SUPPORTED_PROTOCOL_VERSIONS

ADAPTER_DIR = Path(__file__).resolve().parents[1]
SERVER = ADAPTER_DIR / "server.py"
REPO_ROOT = ADAPTER_DIR.parents[1]
UNSUPPORTED_VERSION = "1999-01-01"
TOOLS = {"query_wiki", "get_task", "lint_status"}


def _initialize(request_id: int, version: str) -> dict:
    return {
        "jsonrpc": "2.0",
        "id": request_id,
        "method": "initialize",
        "params": {
            "protocolVersion": version,
            "capabilities": {},
            "clientInfo": {"name": "raw-stdio-test", "version": "0"},
        },
    }


_INITIALIZED = {"jsonrpc": "2.0", "method": "notifications/initialized"}


def _run_session(factory_root: Path, messages: list) -> dict:
    """Invia i messaggi uno alla volta, attende ogni risposta, poi chiude stdin.

    Le richieste (con "id") aspettano la loro risposta prima della successiva: chiudere
    stdin con richieste ancora in volo farebbe terminare il server prima di rispondere.
    """
    env = {**os.environ, "FACTORY_ROOT": str(factory_root)}
    proc = subprocess.Popen(
        [sys.executable, str(SERVER)],
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        env=env,
    )
    lines: "queue.Queue[str]" = queue.Queue()
    threading.Thread(
        target=lambda: [lines.put(line) for line in proc.stdout], daemon=True
    ).start()
    responses = {}
    try:
        for message in messages:
            proc.stdin.write(json.dumps(message) + "\n")
            proc.stdin.flush()
            if "id" not in message:
                continue
            while message["id"] not in responses:
                try:
                    line = lines.get(timeout=30)
                except queue.Empty:
                    raise AssertionError(f"nessuna risposta all'id {message['id']}")
                if not line.strip():
                    continue
                reply = json.loads(line)
                if "id" in reply and ("result" in reply or "error" in reply):
                    responses[reply["id"]] = reply
    finally:
        proc.stdin.close()
        try:
            proc.wait(timeout=15)
        except subprocess.TimeoutExpired:
            proc.kill()
            proc.wait()
        proc.stderr.close()
    return responses


def _tree_hash(root: Path) -> str:
    """SHA-256 di percorsi ordinati e contenuti, senza __pycache__."""
    digest = hashlib.sha256()
    for path in sorted(p for p in root.rglob("*") if "__pycache__" not in p.parts):
        digest.update(path.relative_to(root).as_posix().encode())
        if path.is_file():
            digest.update(path.read_bytes())
    return digest.hexdigest()


@pytest.mark.parametrize("version", list(SUPPORTED_PROTOCOL_VERSIONS))
def test_initialize_negozia_la_versione_richiesta(tmp_factory, version):
    responses = _run_session(tmp_factory, [_initialize(1, version), _INITIALIZED])
    assert responses[1]["result"]["protocolVersion"] == version


def test_initialize_versione_non_supportata_risponde_latest(tmp_factory):
    assert UNSUPPORTED_VERSION not in SUPPORTED_PROTOCOL_VERSIONS
    responses = _run_session(
        tmp_factory, [_initialize(1, UNSUPPORTED_VERSION), _INITIALIZED]
    )
    assert responses[1]["result"]["protocolVersion"] == LATEST_PROTOCOL_VERSION


def test_tools_list_coincide_con_la_config(tmp_factory):
    config = yaml.safe_load((REPO_ROOT / "factory.config.yaml").read_text(encoding="utf-8"))
    declared = set(config["mcp_server"]["tools"])
    assert declared == TOOLS
    responses = _run_session(
        tmp_factory,
        [
            _initialize(1, LATEST_PROTOCOL_VERSION),
            _INITIALIZED,
            {"jsonrpc": "2.0", "id": 2, "method": "tools/list", "params": {}},
        ],
    )
    exposed = {t["name"] for t in responses[2]["result"]["tools"]}
    assert exposed == declared


def test_tools_call_non_modifica_l_albero(tmp_factory):
    before = _tree_hash(tmp_factory)
    calls = [
        ("query_wiki", {"question": "concetto"}),
        ("get_task", {"tsk_id": "TSK-001"}),
        ("lint_status", {}),
    ]
    messages = [_initialize(1, LATEST_PROTOCOL_VERSION), _INITIALIZED]
    for offset, (name, args) in enumerate(calls):
        messages.append(
            {
                "jsonrpc": "2.0",
                "id": 10 + offset,
                "method": "tools/call",
                "params": {"name": name, "arguments": args},
            }
        )
    responses = _run_session(tmp_factory, messages)
    for offset, (name, _) in enumerate(calls):
        response = responses[10 + offset]
        assert "result" in response, f"{name}: {response}"
        assert not response["result"].get("isError"), f"{name}: {response}"
    assert _tree_hash(tmp_factory) == before


def test_manifest_dichiara_le_versioni_dell_sdk():
    manifest = yaml.safe_load((ADAPTER_DIR / "manifest.yaml").read_text(encoding="utf-8"))
    assert manifest["mcp_protocol_versions"] == list(SUPPORTED_PROTOCOL_VERSIONS)
