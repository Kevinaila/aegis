"""
Aegis Protocol - Cryptography Module tests
"""
import base64
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent / "crypto"))
from identity import (
    AgentIdentity,
    compute_model_hash,
    compute_output_hash,
    compute_prompt_hash,
    sha256_hash,
    sign_result,
    verify_signature,
)


def test_key_generation():
    identity = AgentIdentity()
    assert len(identity.public_key_bytes) == 32


def test_sign_and_verify():
    identity = AgentIdentity()
    data = b"test payload"
    sig = identity.sign(data)
    assert verify_signature(identity.public_key_bytes, data, sig)


def test_bad_signature_rejected():
    identity = AgentIdentity()
    other = AgentIdentity()
    data = b"test payload"
    sig = identity.sign(data)
    # Verify with wrong key should fail
    assert not verify_signature(other.public_key_bytes, data, sig)


def test_sha256_hash_deterministic():
    h1 = sha256_hash("hello world")
    h2 = sha256_hash("hello world")
    assert h1 == h2
    assert len(h1) == 64  # hex digest


def test_prompt_and_output_hashes_differ():
    text = "same text"
    ph = compute_prompt_hash(text)
    oh = compute_output_hash(text)
    assert ph != oh  # prefixed differently


def test_sign_result():
    identity = AgentIdentity()
    payload = {"output": "result", "output_hash": compute_output_hash("result")}
    signed = sign_result(identity, payload)
    assert "agent_signature" in signed
    assert "agent_public_key" in signed

    sig = base64.b64decode(signed["agent_signature"])
    pub = bytes.fromhex(signed["agent_public_key"])
    canonical = json.dumps(payload, sort_keys=True).encode()
    assert verify_signature(pub, canonical, sig)


def test_save_and_load_identity(tmp_path):
    identity = AgentIdentity()
    path = str(tmp_path / "agent.key")
    identity.save(path)
    loaded = AgentIdentity.load(path)
    assert identity.public_key_hex == loaded.public_key_hex
