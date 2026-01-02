"""
Aegis Protocol Backend - API tests
"""
import base64
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))

from fastapi.testclient import TestClient
from backend.main import app

client = TestClient(app)


def _encode_prompt(text: str) -> str:
    return base64.b64encode(text.encode()).decode()


def test_root():
    r = client.get("/")
    assert r.status_code == 200
    assert r.json()["status"] == "online"


def test_agent_info():
    r = client.get("/agent_info")
    assert r.status_code == 200
    data = r.json()
    assert "public_key" in data
    assert len(data["public_key"]) == 64  # hex-encoded 32 bytes


def test_submit_task_and_verify():
    prompt = _encode_prompt("Evaluate research dataset risk profile")
    r = client.post("/submit_task", json={"encrypted_prompt": prompt})
    assert r.status_code == 200
    data = r.json()
    assert data["status"] == "completed"
    assert data["output_hash"] is not None
    assert data["attestation"] is not None
    assert data["agent_signature"] is not None

    task_id = data["task_id"]

    # Check status endpoint
    r2 = client.get(f"/task_status/{task_id}")
    assert r2.status_code == 200
    assert r2.json()["status"] == "completed"

    # Verify the attestation
    r3 = client.post("/verify_result", json={"task_id": task_id})
    assert r3.status_code == 200
    assert r3.json()["verified"] is True


def test_unknown_task():
    r = client.get("/task_status/nonexistent-id")
    assert r.status_code == 404
