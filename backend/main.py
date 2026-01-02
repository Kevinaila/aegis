"""
Aegis Protocol Backend — FastAPI Application
"""
import base64
import sys
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

# Add project root to path
sys.path.insert(0, str(Path(__file__).parent.parent))

# Load environment variables
load_dotenv()

from agents.orchestrator import AgentOrchestrator
from backend.chain import ChainClient
from tee_simulator.enclave import verify_attestation

app = FastAPI(
    title="Aegis Protocol API",
    description="Confidential AI Agent execution with cryptographic attestation and on-chain anchoring",
    version="1.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# In-memory stores & Clients
# ---------------------------------------------------------------------------
_tasks: dict[str, dict] = {}
_AGENT_ID = "aegis-agent-alpha-v1"
_MODEL_ID = "gemini-1.5-flash"

AGENT_KEY_PATH = Path(__file__).parent / "agent.key"
orchestrator = AgentOrchestrator(str(AGENT_KEY_PATH), model_id=_MODEL_ID)

# Initialize ChainClient (optional if RPC is not configured for some reason)
chain_client = None
try:
    chain_client = ChainClient()
except Exception as e:
    print(f"⚠️ ChainClient failed to initialize: {e}")


# ---------------------------------------------------------------------------
# Pydantic models
# ---------------------------------------------------------------------------
class TaskSubmitRequest(BaseModel):
    encrypted_prompt: str          # base64-encoded prompt
    model_id: Optional[str] = "gemini-1.5-flash"


class TaskStatusResponse(BaseModel):
    task_id: str
    status: str
    result: Optional[str] = None
    output_hash: Optional[str] = None
    attestation: Optional[dict] = None
    agent_signature: Optional[str] = None
    agent_public_key: Optional[str] = None
    on_chain_tx: Optional[str] = None


class VerifyRequest(BaseModel):
    task_id: str


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------
@app.get("/")
def root():
    return {
        "name": "Aegis Protocol API", 
        "version": "1.1.0", 
        "status": "online",
        "chain_connected": chain_client is not None
    }


@app.post("/submit_task", response_model=TaskStatusResponse)
async def submit_task(request: TaskSubmitRequest):
    """Submit an encrypted task to the confidential AI agent."""
    task_id = str(uuid.uuid4())
    _tasks[task_id] = {"status": "processing", "created_at": datetime.now(timezone.utc).isoformat()}

    try:
        # Run workflow via Orchestrator
        # This handles: TEE Enclave -> AI Inference -> Output Hash -> Attestation -> Agent Signature
        result = orchestrator.execute_task(
            task_id=task_id,
            encrypted_prompt=request.encrypted_prompt
        )

        on_chain_tx = None
        if chain_client:
            try:
                # Anchor proof on-chain
                on_chain_tx = chain_client.submit_proof(
                    model_hash=result["model_hash"],
                    prompt_hash=result["prompt_hash"],
                    output_hash=result["output_hash"],
                    attestation_signature=result["attestation"]["enclave_signature"]
                )
            except Exception as chain_err:
                print(f"❌ On-chain anchoring failed: {chain_err}")

        _tasks[task_id] = {
            "status": "completed",
            "task_id": task_id,
            "result": result["result"],
            "output_hash": result["output_hash"],
            "prompt_hash": result["prompt_hash"],
            "model_hash": result["model_hash"],
            "attestation": result["attestation"],
            "agent_signature": result["agent_signature"],
            "agent_public_key": result["agent_public_key"],
            "on_chain_tx": on_chain_tx,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }

        return TaskStatusResponse(
            task_id=task_id,
            status="completed",
            result=result["result"],
            output_hash=result["output_hash"],
            attestation=result["attestation"],
            agent_signature=result["agent_signature"],
            agent_public_key=result["agent_public_key"],
            on_chain_tx=on_chain_tx
        )

    except Exception as e:
        _tasks[task_id]["status"] = "error"
        _tasks[task_id]["error"] = str(e)
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/task_status/{task_id}", response_model=TaskStatusResponse)
def get_task_status(task_id: str):
    """Get the status and result of a submitted task."""
    task = _tasks.get(task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    return TaskStatusResponse(
        task_id=task_id,
        status=task["status"],
        result=task.get("result"),
        output_hash=task.get("output_hash"),
        attestation=task.get("attestation"),
        agent_signature=task.get("agent_signature"),
        agent_public_key=task.get("agent_public_key"),
        on_chain_tx=task.get("on_chain_tx")
    )


@app.get("/agent_info")
def agent_info():
    """Return the active agent's public identity."""
    return {
        "agent_id": _AGENT_ID,
        "public_key": orchestrator.identity.public_key_hex,
        "model": orchestrator.model_id,
        "chain_verifier": chain_client.verifier_address if chain_client else None,
        "total_tasks": len(_tasks),
        "completed_tasks": sum(1 for t in _tasks.values() if t.get("status") == "completed"),
    }


@app.post("/verify_result")
def verify_result(request: VerifyRequest):
    """Verify that a task's attestation proof is cryptographically valid."""
    task = _tasks.get(request.task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    if task.get("status") != "completed":
        raise HTTPException(status_code=400, detail="Task not yet completed")

    attestation = task["attestation"]
    is_valid = verify_attestation(attestation)

    return {
        "task_id": request.task_id,
        "verified": is_valid,
        "attestation": attestation,
        "agent_public_key": task.get("agent_public_key"),
        "on_chain_tx": task.get("on_chain_tx"),
        "message": "Attestation cryptographically valid" if is_valid else "Attestation INVALID",
    }


@app.get("/tasks")
def list_tasks():
    """List all tasks (for debug/demo)."""
    return {"tasks": list(_tasks.values())}
