"""
Aegis Protocol - TEE Simulator

Simulates a Trusted Execution Environment (SGX/SEV-like) for verifiable
confidential AI inference. In production, this module would be replaced by
a real enclave SDK (e.g., Open Enclave, Gramine).
"""

import base64
import json
import os
import sys
import uuid
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent / "crypto"))
from identity import AgentIdentity, compute_model_hash, compute_output_hash, compute_prompt_hash, verify_signature


# ---------------------------------------------------------------------------
# Enclave state — mirrors sealed secret storage
# ---------------------------------------------------------------------------

_ENCLAVE_KEY_PATH = Path(__file__).parent / ".enclave_key"
_ENCLAVE_ID = str(uuid.uuid5(uuid.NAMESPACE_DNS, "aegis-tee-simulator-v1"))


def _load_or_create_enclave_identity() -> AgentIdentity:
    """Load or create a deterministic enclave key that survives restarts."""
    if _ENCLAVE_KEY_PATH.exists():
        return AgentIdentity.load(str(_ENCLAVE_KEY_PATH))
    identity = AgentIdentity()
    identity.save(str(_ENCLAVE_KEY_PATH))
    return identity


# The enclave identity is sealed at module-load time — equivalent to SGX sealing
_ENCLAVE_IDENTITY: AgentIdentity = _load_or_create_enclave_identity()


# ---------------------------------------------------------------------------
# Context manager representing enclave entry/exit
# ---------------------------------------------------------------------------

class EnclaveContext:
    """
    Context manager that simulates entering and exiting a secure enclave.

    Inside the enclave (within the `with` block):
    - Execution is logged as isolated.
    - The enclave private key is accessible.
    - External network calls should not be made (enforced by convention here).
    """

    def __init__(self, task_id: str):
        self.task_id = task_id
        self._active = False

    def __enter__(self):
        self._active = True
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        self._active = False
        return False  # Don't suppress exceptions

    def assert_active(self):
        if not self._active:
            raise RuntimeError("Operation attempted outside enclave context!")


def enter_enclave(task_id: str) -> EnclaveContext:
    """Enter the simulated secure enclave and return a context."""
    return EnclaveContext(task_id)


# ---------------------------------------------------------------------------
# Core TEE functions
# ---------------------------------------------------------------------------

def execute_task(ctx: EnclaveContext, prompt: str, model_id: str, run_inference_fn) -> dict:
    """
    Execute an AI inference task inside the enclave context.

    Args:
        ctx: Active EnclaveContext
        prompt: The plaintext prompt (decrypted inside enclave)
        model_id: Identifier for the AI model used
        run_inference_fn: Callable(model_id, prompt) -> str  (the AI call)

    Returns:
        Raw execution result dict (unsigned at this point)
    """
    ctx.assert_active()

    output = run_inference_fn(model_id, prompt)

    return {
        "task_id": ctx.task_id,
        "prompt_hash": compute_prompt_hash(prompt),
        "model_hash": compute_model_hash(model_id),
        "output": output,
        "output_hash": compute_output_hash(output),
    }


def produce_attestation(ctx: EnclaveContext, execution_result: dict) -> dict:
    """
    Sign the execution result with the enclave's sealed key and produce
    a verifiable attestation proof.

    Returns:
        attestation dict containing hashes and enclave signature
    """
    ctx.assert_active()

    attestation_payload = {
        "enclave_id": _ENCLAVE_ID,
        "model_hash": execution_result["model_hash"],
        "prompt_hash": execution_result["prompt_hash"],
        "output_hash": execution_result["output_hash"],
        "task_id": execution_result["task_id"],
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }

    # Sign only the core attestation payload (no keys or signatures in the signed data)
    canonical = json.dumps(attestation_payload, sort_keys=True).encode("utf-8")
    signature = _ENCLAVE_IDENTITY.sign(canonical)

    return {
        **attestation_payload,
        "enclave_public_key": _ENCLAVE_IDENTITY.public_key_hex,
        "enclave_signature": base64.b64encode(signature).decode("utf-8"),
    }


def exit_enclave(ctx: EnclaveContext):
    """Explicitly exit the enclave context (also handled by context manager)."""
    ctx._active = False


# ---------------------------------------------------------------------------
# High-level convenience function
# ---------------------------------------------------------------------------

def run_confidential_task(task_id: str, encrypted_prompt: str, model_id: str, run_inference_fn) -> dict:
    """
    Full TEE execution pipeline:
    1. Enter enclave
    2. 'Decrypt' prompt (b64decode for simulation)
    3. Execute inference
    4. Produce attestation
    5. Exit enclave

    Returns complete signed execution record.
    """
    # Simulate decryption inside the enclave
    try:
        plaintext_prompt = base64.b64decode(encrypted_prompt.encode()).decode("utf-8")
    except Exception:
        plaintext_prompt = encrypted_prompt  # Fallback for plaintext inputs

    with enter_enclave(task_id) as ctx:
        execution = execute_task(ctx, plaintext_prompt, model_id, run_inference_fn)
        attestation = produce_attestation(ctx, execution)

    return {
        "task_id": task_id,
        "result": execution["output"],
        "output_hash": execution["output_hash"],
        "prompt_hash": execution["prompt_hash"],
        "model_hash": execution["model_hash"],
        "attestation": attestation,
    }


def verify_attestation(attestation: dict) -> bool:
    """Verify that an attestation's enclave_signature is valid."""
    sig = base64.b64decode(attestation["enclave_signature"])
    public_key_bytes = bytes.fromhex(attestation["enclave_public_key"])
    # Reconstruct only the fields that were originally signed
    signed_fields = {"enclave_id", "model_hash", "prompt_hash", "output_hash", "task_id", "timestamp"}
    payload = {k: v for k, v in attestation.items() if k in signed_fields}
    canonical = json.dumps(payload, sort_keys=True).encode("utf-8")
    return verify_signature(public_key_bytes, canonical, sig)


if __name__ == "__main__":
    def dummy_inference(model_id, prompt):
        return f"[{model_id}] Analysis complete: The dataset indicates elevated risk."

    result = run_confidential_task(
        task_id=str(uuid.uuid4()),
        encrypted_prompt=base64.b64encode(b"Evaluate research dataset risk profile").decode(),
        model_id="aegis-agent-v1",
        run_inference_fn=dummy_inference,
    )
    print(json.dumps(result, indent=2))
    print("Attestation valid:", verify_attestation(result["attestation"]))
