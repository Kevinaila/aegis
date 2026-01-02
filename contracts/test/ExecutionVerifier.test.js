const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("ExecutionVerifier", function () {
  let agentRegistry, executionVerifier;
  let owner, agent;
  const enclavePublicKey = ethers.toUtf8Bytes("enclave-pub-key");

  beforeEach(async function () {
    [owner, agent] = await ethers.getSigners();
    const AgentRegistry = await ethers.getContractFactory("AgentRegistry");
    agentRegistry = await AgentRegistry.deploy();
    
    const ExecutionVerifier = await ethers.getContractFactory("ExecutionVerifier");
    executionVerifier = await ExecutionVerifier.deploy(await agentRegistry.getAddress(), enclavePublicKey);

    await agentRegistry.connect(agent).registerAgent(ethers.toUtf8Bytes("agent-pub-key"), "ipfs://metadata");
  });

  it("Should verify and record a valid execution proof", async function () {
    const modelHash = ethers.id("model-v1");
    const promptHash = ethers.id("user-prompt");
    const outputHash = ethers.id("ai-output");
    const signature = ethers.toUtf8Bytes("enclave-signature");

    await expect(executionVerifier.connect(agent).submitExecutionProof(modelHash, promptHash, outputHash, signature))
      .to.emit(executionVerifier, "ExecutionVerified");
  });

  it("Should fail if agent is not registered or active", async function () {
    const signers = await ethers.getSigners();
    const nonAgent = signers[2]; // index 2 is never registered

    await expect(executionVerifier.connect(nonAgent).submitExecutionProof(ethers.id("m"), ethers.id("p"), ethers.id("o"), "0x"))
      .to.be.revertedWith("Agent not active or registered");
  });
});
