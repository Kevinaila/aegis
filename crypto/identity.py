"""
Aegis Protocol - Cryptographic Identity & Signing Module
Provides Ed25519 key generation, signing, and verification,
plus SHA256 hashing utilities for prompts, outputs, and models.
"""

import hashlib
import json
import os
import base64
from pathlib import Path

from cryptography.hazmat.primitives.asymmetric.ed25519 import (
    Ed25519PrivateKey,
    Ed25519PublicKey,
)
from cryptography.hazmat.primitives.serialization import (
    Encoding,
    PublicFormat,
    PrivateFormat,
    NoEncryption,
)
from cryptography.exceptions import InvalidSignature


class AgentIdentity:
    """Represents the cryptographic identity of an Aegis agent."""

    def __init__(self, private_key: Ed25519PrivateKey | None = None):
        if private_key:
            self._private_key = private_key
        else:
            self._private_key = Ed25519PrivateKey.generate()
        self._public_key = self._private_key.public_key()

    @property
    def public_key_bytes(self) -> bytes:
        """Return the Ed25519 public key as raw bytes."""
        return self._public_key.public_bytes(Encoding.Raw, PublicFormat.Raw)

    @property
    def public_key_hex(self) -> str:
        return self.public_key_bytes.hex()

    @property
    def private_key_bytes(self) -> bytes:
        return self._private_key.private_bytes(Encoding.Raw, PrivateFormat.Raw, NoEncryption())

    def sign(self, data: bytes) -> bytes:
        """Sign data with the agent's private key. Returns raw signature bytes."""
        return self._private_key.sign(data)

    @classmethod
    def from_private_key_bytes(cls, key_bytes: bytes) -> "AgentIdentity":
        private_key = Ed25519PrivateKey.from_private_bytes(key_bytes)
        return cls(private_key=private_key)

    @classmethod
    def from_private_key_hex(cls, hex_str: str) -> "AgentIdentity":
        return cls.from_private_key_bytes(bytes.fromhex(hex_str))

    def save(self, filepath: str):
        """Persist the private key to disk (hex-encoded)."""
        Path(filepath).parent.mkdir(parents=True, exist_ok=True)
        with open(filepath, "w") as f:
            f.write(self.private_key_bytes.hex())

    @classmethod
    def load(cls, filepath: str) -> "AgentIdentity":
        with open(filepath, "r") as f:
            return cls.from_private_key_hex(f.read().strip())


def verify_signature(public_key_bytes: bytes, data: bytes, signature: bytes) -> bool:
    """Verify an Ed25519 signature against a known public key."""
    try:
        pub_key = Ed25519PublicKey.from_public_bytes(public_key_bytes)
        pub_key.verify(signature, data)
        return True
    except InvalidSignature:
        return False


def sha256_hash(data: str | bytes) -> str:
    """Produce a deterministic SHA256 hash of data, returned as hex string."""
    if isinstance(data, str):
        data = data.encode("utf-8")
    return hashlib.sha256(data).hexdigest()


def compute_prompt_hash(prompt: str) -> str:
    return sha256_hash(f"PROMPT:{prompt}")


def compute_output_hash(output: str) -> str:
    return sha256_hash(f"OUTPUT:{output}")


def compute_model_hash(model_id: str) -> str:
    return sha256_hash(f"MODEL:{model_id}")


def sign_result(identity: AgentIdentity, result_data: dict) -> dict:
    """
    Attach a cryptographic signature to a result dictionary.
    The signature covers the canonical JSON of the result data.
    """
    canonical = json.dumps(result_data, sort_keys=True).encode("utf-8")
    signature = identity.sign(canonical)
    return {
        **result_data,
        "agent_public_key": identity.public_key_hex,
        "agent_signature": base64.b64encode(signature).decode("utf-8"),
    }


if __name__ == "__main__":
    # Demo usage
    identity = AgentIdentity()
    print("Public Key:", identity.public_key_hex)

    output = "The dataset shows a high-risk anomaly at index 42."
    output_hash = compute_output_hash(output)
    prompt_hash = compute_prompt_hash("Evaluate research dataset risk profile")
    model_hash = compute_model_hash("gpt-4o-mini")

    payload = {
        "output": output,
        "output_hash": output_hash,
        "prompt_hash": prompt_hash,
        "model_hash": model_hash,
    }
    signed = sign_result(identity, payload)
    print("Signed payload:", json.dumps(signed, indent=2))

    # Verify
    sig_bytes = base64.b64decode(signed["agent_signature"])
    canonical = json.dumps(payload, sort_keys=True).encode("utf-8")
    valid = verify_signature(identity.public_key_bytes, canonical, sig_bytes)
    print("Signature valid:", valid)
