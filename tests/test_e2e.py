"""
Aegis Protocol — End-to-End Integration Test
Runs a full demo flow: submit task → verify attestation
"""
import base64
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))

from fastapi.testclient import TestClient
from backend.main import app
from tee_simulator.enclave import verify_attestation

client = TestClient(app)


def test_e2e_demo_flow():
    """
    Full demo flow:
    1. Encrypt prompt client-side
    2. Submit to agent API
    3. Agent executes in TEE
    4. TEE signs output
    5. Client verifies attestation
    """
    # Step 1: Encrypt prompt (client-side)
    prompt = "Evaluate research dataset risk profile"
    encrypted_prompt = base64.b64encode(prompt.encode()).decode()

    # Step 2: Submit task
    r = client.post("/submit_task", json={"encrypted_prompt": encrypted_prompt})
    assert r.status_code == 200, f"Submission failed: {r.text}"
    task_data = r.json()
    task_id = task_data["task_id"]

    # Step 3: Check task status
    r2 = client.get(f"/task_status/{task_id}")
    assert r2.json()["status"] == "completed"

    # Step 4: Verify attestation via API
    r3 = client.post("/verify_result", json={"task_id": task_id})
    assert r3.status_code == 200
    verify_data = r3.json()
    assert verify_data["verified"] is True

    # Step 5: Also verify attestation directly (cryptographic verification)
    attestation = task_data["attestation"]
    assert verify_attestation(attestation), "Direct cryptographic verification failed!"

    print("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    print("  ✅  AEGIS PROTOCOL E2E DEMO SUCCESSFUL  ")
    print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    print(f"  Task ID:      {task_id}")
    print(f"  Output Hash:  {task_data['output_hash']}")
    print(f"  Enclave ID:   {attestation['enclave_id']}")
    print(f"  Verified:     {verify_data['verified']}")
    print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")
