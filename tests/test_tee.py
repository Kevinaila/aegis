"""
Aegis Protocol - TEE Simulator tests
"""
import sys
from pathlib import Path
import uuid

sys.path.insert(0, str(Path(__file__).parent.parent))

from tee_simulator.enclave import (
    run_confidential_task,
    verify_attestation,
    enter_enclave,
    execute_task,
    produce_attestation,
)
import base64


def dummy_inference(model_id, prompt):
    return f"AI analysis complete for: {prompt}"


def test_full_tee_pipeline():
    task_id = str(uuid.uuid4())
    encrypted_prompt = base64.b64encode(b"Evaluate risk").decode()
    result = run_confidential_task(task_id, encrypted_prompt, "aegis-v1", dummy_inference)

    assert result["task_id"] == task_id
    assert "result" in result
    assert "output_hash" in result
    assert "attestation" in result


def test_attestation_is_valid():
    task_id = str(uuid.uuid4())
    encrypted_prompt = base64.b64encode(b"Analyze dataset").decode()
    result = run_confidential_task(task_id, encrypted_prompt, "aegis-v1", dummy_inference)
    assert verify_attestation(result["attestation"])


def test_enclave_context_protects_access():
    ctx = enter_enclave("test-task")
    # Should not be active until used as context manager
    assert not ctx._active
    with ctx:
        assert ctx._active
    assert not ctx._active


def test_plaintext_fallback():
    """If prompt is not base64, should still work via fallback."""
    task_id = str(uuid.uuid4())
    result = run_confidential_task(task_id, "plain text prompt", "aegis-v1", dummy_inference)
    assert result["result"] is not None
