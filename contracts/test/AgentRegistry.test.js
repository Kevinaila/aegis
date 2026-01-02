const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("AgentRegistry", function () {
  let agentRegistry;
  let owner, agent;

  beforeEach(async function () {
    [owner, agent] = await ethers.getSigners();
    const AgentRegistry = await ethers.getContractFactory("AgentRegistry");
    agentRegistry = await AgentRegistry.deploy();
  });

  it("Should register a new agent", async function () {
    const publicKey = ethers.toUtf8Bytes("agent-public-key-ed25519");
    await expect(
      agentRegistry.connect(agent).registerAgent(publicKey, "ipfs://agent-metadata")
    ).to.emit(agentRegistry, "AgentRegistered");

    const info = await agentRegistry.getAgent(agent.address);
    expect(info.isActive).to.equal(true);
    expect(info.wallet).to.equal(agent.address);
  });

  it("Should not allow double registration", async function () {
    const publicKey = ethers.toUtf8Bytes("agent-public-key-ed25519");
    await agentRegistry.connect(agent).registerAgent(publicKey, "ipfs://metadata");

    await expect(
      agentRegistry.connect(agent).registerAgent(publicKey, "ipfs://metadata-2")
    ).to.be.revertedWith("Agent already registered");
  });

  it("Should allow agent to update metadata", async function () {
    const publicKey = ethers.toUtf8Bytes("agent-public-key-ed25519");
    await agentRegistry.connect(agent).registerAgent(publicKey, "ipfs://v1");
    await agentRegistry.connect(agent).updateAgentMetadata("ipfs://v2");

    const info = await agentRegistry.getAgent(agent.address);
    expect(info.metadataURI).to.equal("ipfs://v2");
  });

  it("Should allow agent to deactivate itself", async function () {
    const publicKey = ethers.toUtf8Bytes("agent-public-key-ed25519");
    await agentRegistry.connect(agent).registerAgent(publicKey, "ipfs://metadata");
    await agentRegistry.connect(agent).setAgentStatus(false);

    const info = await agentRegistry.getAgent(agent.address);
    expect(info.isActive).to.equal(false);
  });

  it("Should track total agents correctly", async function () {
    const publicKey = ethers.toUtf8Bytes("pk");
    await agentRegistry.connect(agent).registerAgent(publicKey, "ipfs://m");
    expect(await agentRegistry.getTotalAgents()).to.equal(1);
  });
});
