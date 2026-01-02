const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("IdentityManager", function () {
  let identityManager;
  let owner, agent;

  beforeEach(async function () {
    [owner, agent] = await ethers.getSigners();
    const IdentityManager = await ethers.getContractFactory("IdentityManager");
    identityManager = await IdentityManager.deploy();
  });

  it("Should record a successful execution and update reputation", async function () {
    await expect(identityManager.recordExecution(agent.address, true))
      .to.emit(identityManager, "ReputationUpdated");

    const rep = await identityManager.getReputation(agent.address);
    expect(rep.totalExecutions).to.equal(1n);
    expect(rep.successfulVerifications).to.equal(1n);
    expect(rep.score).to.equal(100n);
  });

  it("Should record a failed execution and update reputation", async function () {
    await identityManager.recordExecution(agent.address, true);
    await identityManager.recordExecution(agent.address, false);

    const rep = await identityManager.getReputation(agent.address);
    expect(rep.totalExecutions).to.equal(2n);
    expect(rep.successfulVerifications).to.equal(1n);
    expect(rep.score).to.equal(50n);
  });
});
