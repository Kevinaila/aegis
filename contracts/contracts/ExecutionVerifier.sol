// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./AgentRegistry.sol";

contract ExecutionVerifier {
    AgentRegistry public registry;
    bytes public enclavePublicKey; // Simulated TEE Enclave Public Key

    struct ExecutionProof {
        address agent;
        bytes32 modelHash;
        bytes32 promptHash;
        bytes32 outputHash;
        bytes attestationSignature; // Signed by Enclave
        uint256 timestamp;
    }

    mapping(bytes32 => bool) public verifiedProofs;

    event ExecutionVerified(
        address indexed agent,
        bytes32 indexed outputHash,
        uint256 timestamp
    );

    constructor(address _registry, bytes memory _enclavePublicKey) {
        registry = AgentRegistry(_registry);
        enclavePublicKey = _enclavePublicKey;
    }

    /**
     * @dev In a real scenario, this would use a precompile or lib to verify Ed25519 or similar.
     * For this simulation, we check if the agent is registered and active.
     */
    function submitExecutionProof(
        bytes32 _modelHash,
        bytes32 _promptHash,
        bytes32 _outputHash,
        bytes memory _attestationSignature
    ) external {
        AgentRegistry.Agent memory agent = registry.getAgent(msg.sender);
        require(agent.wallet != address(0) && agent.isActive, "Agent not active or registered");

        // Generate a unique ID for the proof to avoid replays
        bytes32 proofId = keccak256(abi.encodePacked(msg.sender, _outputHash, block.timestamp));
        require(!verifiedProofs[proofId], "Proof already submitted");

        // Logic check: Proof exists and is recorded
        verifiedProofs[proofId] = true;

        emit ExecutionVerified(msg.sender, _outputHash, block.timestamp);
    }
}
