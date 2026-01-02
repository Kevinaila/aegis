"""
Aegis Protocol — Agent Orchestrator
Handles the confidential AI workflow: 
receive task -> decrypt -> prompt -> inference -> sign -> attest
"""

import base64
import json
import os
import sys
from pathlib import Path
from typing import Optional, Callable

# Add project root to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from crypto.identity import (
    AgentIdentity,
    compute_model_hash,
    compute_output_hash,
    compute_prompt_hash,
    sign_result,
)
from tee_simulator.enclave import run_confidential_task

def get_gemini_inference(model_id: str, prompt: str) -> str:
    """Gemini AI inference integration."""
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return "[MOCK-AI] No API key found. Simulation fallback active."
    
    try:
        import google.generativeai as genai
        genai.configure(api_key=api_key)
        model = genai.GenerativeModel(model_id or "gemini-1.5-flash")
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        return f"[MOCK-AI] Error calling Gemini: {str(e)}"

class AgentOrchestrator:
    def __init__(self, identity_path: str, model_id: str = "gemini-1.5-flash"):
        self.identity = AgentIdentity.load(identity_path) if Path(identity_path).exists() else AgentIdentity()
        if not Path(identity_path).exists():
            self.identity.save(identity_path)
            
        self.model_id = model_id
        
    def execute_task(self, task_id: str, encrypted_prompt: str) -> dict:
        """
        Executes a confidential task using the TEE simulator and Gemini AI.
        """
        # Run inside TEE simulator
        tee_result = run_confidential_task(
            task_id=task_id,
            encrypted_prompt=encrypted_prompt,
            model_id=self.model_id,
            run_inference_fn=get_gemini_inference,
        )
        
        # Agent co-signs the output
        agent_signed = sign_result(self.identity, {
            "task_id": task_id,
            "output_hash": tee_result["output_hash"],
            "attestation_id": tee_result["attestation"]["enclave_id"],
        })
        
        return {
            **tee_result,
            "agent_signature": agent_signed["agent_signature"],
            "agent_public_key": agent_signed["agent_public_key"],
        }
