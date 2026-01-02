# Aegis Protocol (AEGIS)

**Verifiable Confidential AI Agents** — A robust implementation of the **NDAI (Non-Deterministic AI)** research model, enabling secure, private, and verifiable AI computations through Trusted Execution Environments (TEE) and Blockchain anchoring.

---

## 🛡️ Core Pillars

| Pillar | Implementation | Description |
|---|---|---|
| **Confidentiality** | TEE Simulation | User prompts and model weights are processed within a secure enclave, never exposed in plaintext. |
| **Integrity** | SHA-256 Commitments | Cryptographic hashes of the model, prompt, and output are bound together in a single attestation. |
| **Authenticity** | Ed25519 Signatures | Every output is signed by a unique, enclave-held agent identity that cannot be spoofed. |
| **Verification** | Smart Contracts | Attestations are anchored on the Sepolia testnet, providing a permanent, immutable record of execution. |

---

## 🏗️ Architecture & Flow

The Aegis Protocol orchestrates a complex workflow from the user's browser to the blockchain.

### System Diagram
```mermaid
sequenceDiagram
    participant U as User (Frontend)
    participant B as Backend Gateway
    participant T as TEE Simulator
    participant AI as Gemini AI (LLM)
    participant C as Smart Contracts (Sepolia)

    U->>B: Encrypted Prompt
    B->>T: Secure Execution Request
    T->>T: Generate Prompt Hash
    T->>AI: Inference (Plaintext in Enclave)
    AI-->>T: Result
    T->>T: Generate Output/Model Hash
    T->>T: Sign Attestation (Enclave Key)
    T-->>B: Signed Proof + Result
    B->>C: Anchor Proof on Sepolia
    C-->>B: TX Receipt
    B-->>U: Final Result + Verification Data
```

---

## 📂 Project Structure

- `frontend/`: Next.js 15 application using Tailwind CSS and Lucide icons.
- `backend/`: FastAPI gateway for task orchestration and validation.
- `agents/`: Core logic for agent identity and Gemini AI integration.
- `tee_simulator/`: Python-based simulation of Intel SGX/ARM TrustZone enclaves.
- `crypto/`: Ed25519 identity management and cryptographic primitive handling.
- `contracts/`: Solidity smart contracts for decentralized proof verification.
- `scripts/`: Deployment and automation utilities.

---

## ⛓️ Smart Contract Registry (Sepolia)

Current deployments anchored on the Ethereum Sepolia Testnet:

| Contract | Address | Purpose |
|---|---|---|
| `AgentRegistry` | `0xd97375817a7e0ae518998515678E6FE23883ec29` | DID registry for Agent public keys and permissions. |
| `ExecutionVerifier` | `0x31E3DEe40CBEDF2cD8746dC33f6F7A3Fd10a390e` | On-chain verification and storage of execution proofs. |
| `IdentityManager` | `0xA61CA2131795958a220AA57369be29bf7b1EB3D1` | Reputation tracking and activity history. |

---

## 🚀 Quick Start

### 1. Prerequisites
- Node.js (v18+)
- Python (3.12+)
- [Gemini API Key](https://aistudio.google.com/app/apikey)
- An Ethereum wallet with Sepolia ETH (for on-chain interactions)

### 2. Environment Setup
Create a `.env` file in the root directory:
```bash
GEMINI_API_KEY=your_api_key_here
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/...
PRIVATE_KEY=your_private_key_here
```

### 3. Launch Services
```bash
# Start Frontend, Backend, and TEE Simulator
chmod +x scripts/start.sh
./scripts/start.sh
```
- **Frontend**: [http://localhost:3000](http://localhost:3000)
- **Backend API**: [http://localhost:8000/docs](http://localhost:8000/docs)

---

## 🧪 Verification & Testing

### Test Suite Execution
We maintain 100% passing status across the core modules:
```bash
# Run all Python & E2E tests
pytest tests/ -v
```

### Manual Verification
1.  Submit a task via the UI.
2.  View the **Attestation Proof** (Base64 signature + Hashes).
3.  Cross-reference the **Transaction Hash** on [Sepolia Etherscan](https://sepolia.etherscan.io).

---

## 🛠️ Implementation Status

- [x] TEE Simulation Layer
- [x] Cryptographic Identity (Ed25519)
- [x] Gemini AI Integration
- [x] Smart Contract Deployment (Sepolia)
- [x] Full-stack Orchestration
- [ ] Multi-agent Swarm Verification (Upcoming)
- [ ] Hardware-based Remote Attestation (Intel SGX)
