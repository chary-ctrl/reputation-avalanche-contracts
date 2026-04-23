const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", (await deployer.provider.getBalance(deployer.address)).toString());
  
  // Deploy StakeManager (using WAVAX as stake token)
  // For testnet, use WAVAX address: 0xd00ae08403B9bbb9124bB305C09058E32C39A48c
  const WAVAX_ADDRESS = process.env.WAVAX_ADDRESS || "0xd00ae08403B9bbb9124bB305C09058E32C39A48c";
  
  console.log("\n1. Deploying StakeManager...");
  const StakeManager = await hre.ethers.getContractFactory("StakeManager");
  const stakeManager = await StakeManager.deploy(WAVAX_ADDRESS);
  await stakeManager.waitForDeployment();
  console.log("StakeManager deployed to:", await stakeManager.getAddress());
  
  console.log("\n2. Deploying FeedbackWeighting...");
  const FeedbackWeighting = await hre.ethers.getContractFactory("FeedbackWeighting");
  const feedbackWeighting = await FeedbackWeighting.deploy();
  await feedbackWeighting.waitForDeployment();
  console.log("FeedbackWeighting deployed to:", await feedbackWeighting.getAddress());
  
  console.log("\n3. Deploying IdentityLinker...");
  const IdentityLinker = await hre.ethers.getContractFactory("IdentityLinker");
  const identityLinker = await IdentityLinker.deploy();
  await identityLinker.waitForDeployment();
  console.log("IdentityLinker deployed to:", await identityLinker.getAddress());
  
  console.log("\n4. Deploying ReputationRegistry...");
  const ReputationRegistry = await hre.ethers.getContractFactory("ReputationRegistry");
  const reputationRegistry = await ReputationRegistry.deploy(
    await feedbackWeighting.getAddress(),
    await identityLinker.getAddress(),
    await stakeManager.getAddress()
  );
  await reputationRegistry.waitForDeployment();
  console.log("ReputationRegistry deployed to:", await reputationRegistry.getAddress());
  
  console.log("\n=== Deployment Summary ===");
  console.log("ReputationRegistry:", await reputationRegistry.getAddress());
  console.log("FeedbackWeighting:", await feedbackWeighting.getAddress());
  console.log("IdentityLinker:", await identityLinker.getAddress());
  console.log("StakeManager:", await stakeManager.getAddress());
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

