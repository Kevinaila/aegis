# Aegis Protocol System Diagram

Below is the high-level system architecture and data flow.

```mermaid
graph TD
    User([User])
    UI[Frontend Dashboard]
    API[Backend Gateway]
    Registry[(Agent Registry - Smart Contract)]
    Verifier[Execution Verifier - Smart Contract]
    Simulator[TEE Simulator - Enclave]
    AI[AI Execution Layer]
    
    User <-->|Encrypted Task| UI
    UI <-->|JSON API| API
    API <-->|Route Task| Simulator
    Simulator <-->|Deterministic Inference| AI
    Simulator -.->|Signed Attestation| API
    API -->|Submit Proof| Verifier
    Verifier -->|Check Identity| Registry
    Verifier -.->|Verified Event| API
```

## Sequence Diagram

```mermaid
sequenceDiagram
    participant U as User
    participant G as Gateway
    participant E as Enclave (TEE)
    participant BC as Blockchain
    
    U->>G: Encrypted Payload (Prompt)
    G->>E: Process Task
    Note over E: Decrypt inside Enclave
    E->>E: Execute LLM Inference
    E->>E: Sign Result (Attestation)
    E-->>G: Signed Output + Proof
    G->>BC: submitExecutionProof(proof)
    BC->>BC: Verify Sig & Registry
    G-->>U: Final Verified Result
```
