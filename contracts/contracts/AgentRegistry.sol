// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

contract AgentRegistry is Ownable {
    struct Agent {
        address wallet;
        string metadataURI;
        bytes publicKey; // Ed25519 public key
        bool isActive;
        uint256 registeredAt;
    }

    mapping(address => Agent) public agents;
    address[] public agentAddresses;

    event AgentRegistered(address indexed wallet, bytes publicKey);
    event AgentMetadataUpdated(address indexed wallet, string newMetadataURI);
    event AgentStatusChanged(address indexed wallet, bool isActive);

    constructor() Ownable(msg.sender) {}

    function registerAgent(bytes memory _publicKey, string memory _metadataURI) external {
        require(agents[msg.sender].wallet == address(0), "Agent already registered");
        
        agents[msg.sender] = Agent({
            wallet: msg.sender,
            metadataURI: _metadataURI,
            publicKey: _publicKey,
            isActive: true,
            registeredAt: block.timestamp
        });
        
        agentAddresses.push(msg.sender);
        emit AgentRegistered(msg.sender, _publicKey);
    }

    function updateAgentMetadata(string memory _metadataURI) external {
        require(agents[msg.sender].wallet != address(0), "Agent not registered");
        agents[msg.sender].metadataURI = _metadataURI;
        emit AgentMetadataUpdated(msg.sender, _metadataURI);
    }

    function setAgentStatus(bool _isActive) external {
        require(agents[msg.sender].wallet != address(0), "Agent not registered");
        agents[msg.sender].isActive = _isActive;
        emit AgentStatusChanged(msg.sender, _isActive);
    }

    function getAgent(address _agent) external view returns (Agent memory) {
        return agents[_agent];
    }

    function getTotalAgents() external view returns (uint256) {
        return agentAddresses.length;
    }
}
