// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

contract IdentityManager is Ownable {
    struct Reputation {
        uint256 totalExecutions;
        uint256 successfulVerifications;
        uint256 score; 
    }

    mapping(address => Reputation) public agentReputation;

    event ReputationUpdated(address indexed agent, uint256 newScore);

    constructor() Ownable(msg.sender) {}

    function recordExecution(address _agent, bool _success) external {
        // Only authorized verifiers should call this in production
        Reputation storage rep = agentReputation[_agent];
        rep.totalExecutions += 1;
        if (_success) {
            rep.successfulVerifications += 1;
        }
        
        // Simple score calculation: success rate * 100
        if (rep.totalExecutions > 0) {
            rep.score = (rep.successfulVerifications * 100) / rep.totalExecutions;
        }
        
        emit ReputationUpdated(_agent, rep.score);
    }

    function getReputation(address _agent) external view returns (Reputation memory) {
        return agentReputation[_agent];
    }
}
