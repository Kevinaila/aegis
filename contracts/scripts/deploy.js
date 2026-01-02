const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying Aegis Protocol contracts with account:", deployer.address);

  // 1. Deploy AgentRegistry
  const AgentRegistry = await ethers.getContractFactory("AgentRegistry");
  const registry = await AgentRegistry.deploy();
  await registry.waitForDeployment();
  const registryAddr = await registry.getAddress();
  console.log("AgentRegistry deployed to:", registryAddr);

  // 2. Deploy IdentityManager
  const IdentityManager = await ethers.getContractFactory("IdentityManager");
  const identityManager = await IdentityManager.deploy();
  await identityManager.waitForDeployment();
  console.log("IdentityManager deployed to:", await identityManager.getAddress());

  // 3. Deploy ExecutionVerifier (depends on AgentRegistry)
  const enclavePublicKey = ethers.toUtf8Bytes("simulated-enclave-public-key");
  const ExecutionVerifier = await ethers.getContractFactory("ExecutionVerifier");
  const verifier = await ExecutionVerifier.deploy(registryAddr, enclavePublicKey);
  await verifier.waitForDeployment();
  console.log("ExecutionVerifier deployed to:", await verifier.getAddress());

  // Write deployment addresses to a JSON file for use by the backend
  const fs = require("fs");
  const deployments = {
    AgentRegistry: registryAddr,
    IdentityManager: await identityManager.getAddress(),
    ExecutionVerifier: await verifier.getAddress(),
    timestamp: new Date().toISOString(),
  };
  fs.writeFileSync("../scripts/deployments.json", JSON.stringify(deployments, null, 2));
  console.log("Deployment addresses saved to scripts/deployments.json");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
