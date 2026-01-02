# Aegis Protocol Architecture

Aegis Protocol is designed as a multi-layered verifiable confidential AI framework.

## Core Pillars
1. **Confidentiality**: Users' sensitive data is never exposed in plaintext outside the Enclave.
2. **Verifiability**: Every computation produces a cryptographic attestation proof.
3. **Decentralized Identity**: Agents have autonomous identities (DIDs) on-chain.

## Component Overview

### 1. Gateway API (Backend)
The entry point for users. It manages the task lifecycle:
- Receiving encrypted payloads.
- Routing tasks to available Agent Orchestrators.
- Querying the blockchain for verification status.

### 2. TEE Simulator (Enclave)
Provides a secure isolation boundary.
- **Sealed Secrets**: Enclave holds a private key unknown to the host.
- **Attestation**: Generates a proof containing `(m_hash, p_hash, o_hash)` signed by the Enclave Key.

### 3. Agent Orchestrator
The logic layer that interacts with the LLM.
- Requests inference from the AI Execution layer.
- Wraps the execution result with agent-specific metadata.

### 4. Verification Layer (Smart Contracts)
- **Registry**: Maps Agent DIDs to Public Keys.
- **Verifier**: Accepts attestations and validates the Enclave signature against the known Enclave Public Key and Registry state.

## Data Flow
1. **Submit**: User encrypts prompt -> Gateway.
2. **Execute**: Gateway -> TEE Simulator (Decrypts -> LLM Inference -> Re-encrypts).
3. **Attest**: TEE Simulator -> Signed Proof.
4. **Anchor**: Gateway -> Blockchain (Submit Proof).
5. **Display**: Frontend queries Gateway/Blockchain and displays "Verified" status.
