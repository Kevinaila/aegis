"""
Aegis Protocol — Blockchain Interaction Layer
Handles submitting execution proofs to the ExecutionVerifier contract on Sepolia.
"""

import json
import os
from pathlib import Path
from web3 import Web3
from eth_account import Account
from dotenv import load_dotenv

# Load environment variables from project root
env_path = Path(__file__).parent.parent / ".env"
load_dotenv(dotenv_path=env_path)

# Constants
RPC_URL = os.getenv("SEPOLIA_RPC_URL")
PRIVATE_KEY = os.getenv("PRIVATE_KEY")

# Load deployments
DEPLOYMENTS_PATH = Path(__file__).parent.parent / "scripts" / "deployments.json"

def get_contract_info():
    if not DEPLOYMENTS_PATH.exists():
        raise FileNotFoundError(f"Deployments file not found at {DEPLOYMENTS_PATH}")
    
    with open(DEPLOYMENTS_PATH, "r") as f:
        deployments = json.load(f)
    
    # Load ABI from artifacts
    # Path relative to project root: contracts/artifacts/contracts/ExecutionVerifier.sol/ExecutionVerifier.json
    abi_path = Path(__file__).parent.parent / "contracts" / "artifacts" / "contracts" / "ExecutionVerifier.sol" / "ExecutionVerifier.json"
    if not abi_path.exists():
        raise FileNotFoundError(f"ABI file not found at {abi_path}")
    
    with open(abi_path, "r") as f:
        artifact = json.load(f)
        
    return deployments["ExecutionVerifier"], artifact["abi"]

class ChainClient:
    def __init__(self):
        if not RPC_URL:
            raise ValueError("SEPOLIA_RPC_URL not set in .env")
        if not PRIVATE_KEY:
            raise ValueError("PRIVATE_KEY not set in .env")
            
        self.w3 = Web3(Web3.HTTPProvider(RPC_URL))
        if not self.w3.is_connected():
            raise ConnectionError(f"Failed to connect to RPC at {RPC_URL}")
            
        self.account = Account.from_key(PRIVATE_KEY)
        self.verifier_address, self.abi = get_contract_info()
        self.contract = self.w3.eth.contract(address=self.verifier_address, abi=self.abi)

    def submit_proof(self, model_hash: str, prompt_hash: str, output_hash: str, attestation_signature: str):
        """
        Submits an execution proof to the smart contract.
        Note: hashes are expected as hex strings (with or without 0x).
        Signature is expected as base64 string or hex.
        """
        # Convert hex strings to bytes32
        m_hash = Web3.to_bytes(hexstr=model_hash)
        p_hash = Web3.to_bytes(hexstr=prompt_hash)
        o_hash = Web3.to_bytes(hexstr=output_hash)
        
        # Attestation signature in the contract is 'bytes', so we just need the raw bytes
        import base64
        try:
            sig_bytes = base64.b64decode(attestation_signature)
        except Exception:
            sig_bytes = Web3.to_bytes(hexstr=attestation_signature)

        # Build transaction
        nonce = self.w3.eth.get_transaction_count(self.account.address)
        
        # Estimate gas
        gas_estimate = self.contract.functions.submitExecutionProof(
            m_hash, p_hash, o_hash, sig_bytes
        ).estimate_gas({'from': self.account.address})
        
        tx = self.contract.functions.submitExecutionProof(
            m_hash, p_hash, o_hash, sig_bytes
        ).build_transaction({
            'from': self.account.address,
            'nonce': nonce,
            'gas': int(gas_estimate * 1.2), # 20% buffer
            'gasPrice': self.w3.eth.gas_price
        })

        # Sign and send
        signed_tx = self.w3.eth.account.sign_transaction(tx, PRIVATE_KEY)
        tx_hash = self.w3.eth.send_raw_transaction(signed_tx.raw_transaction)
        
        return self.w3.to_hex(tx_hash)

if __name__ == "__main__":
    # Quick test of connection and contract loading
    try:
        client = ChainClient()
        print(f"Connected to Sepolia. Account: {client.account.address}")
        print(f"ExecutionVerifier at: {client.verifier_address}")
    except Exception as e:
        print(f"Error: {e}")
