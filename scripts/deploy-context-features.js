const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  
  console.log("Deploying Context-Based Features with account:", deployer.address);
  console.log("Account balance:", (await deployer.provider.getBalance(deployer.address)).toString());
  
  // Deploy CentomilaContract
  console.log("\n1. Deploying CentomilaContract...");
  const CentomilaContract = await hre.ethers.getContractFactory("CentomilaContract");
  const centomilaToken = await CentomilaContract.deploy();
  await centomilaToken.waitForDeployment();
  const centomilaAddress = await centomilaToken.getAddress();
  console.log("CentomilaContract deployed to:", centomilaAddress);
  
  // Deploy ContextIdentityManager
  console.log("\n2. Deploying ContextIdentityManager...");
  const ContextIdentityManager = await hre.ethers.getContractFactory("ContextIdentityManager");
  const contextManager = await ContextIdentityManager.deploy();
  await contextManager.waitForDeployment();
  const contextManagerAddress = await contextManager.getAddress();
  console.log("ContextIdentityManager deployed to:", contextManagerAddress);
  
  // Deploy FeedbackWeightingV3
  console.log("\n3. Deploying FeedbackWeightingV3...");
  const FeedbackWeightingV3 = await hre.ethers.getContractFactory("FeedbackWeightingV3");
  const feedbackWeighting = await FeedbackWeightingV3.deploy();
  await feedbackWeighting.waitForDeployment();
  const feedbackWeightingAddress = await feedbackWeighting.getAddress();
  console.log("FeedbackWeightingV3 deployed to:", feedbackWeightingAddress);
  
  // Deploy StakeManager
  console.log("\n4. Deploying StakeManager...");
  const StakeManager = await hre.ethers.getContractFactory("StakeManager");
  const stakeManager = await StakeManager.deploy(centomilaAddress);
  await stakeManager.waitForDeployment();
  const stakeManagerAddress = await stakeManager.getAddress();
  console.log("StakeManager deployed to:", stakeManagerAddress);
  
  // Deploy IdentityLinker (placeholder)
  console.log("\n5. Deploying IdentityLinker...");
  const IdentityLinker = await hre.ethers.getContractFactory("IdentityLinker");
  const identityLinker = await IdentityLinker.deploy();
  await identityLinker.waitForDeployment();
  const identityLinkerAddress = await identityLinker.getAddress();
  console.log("IdentityLinker deployed to:", identityLinkerAddress);
  
  // Deploy ReputationRegistryV3
  console.log("\n6. Deploying ReputationRegistryV3...");
  const ReputationRegistryV3 = await hre.ethers.getContractFactory("ReputationRegistryV3");
  const reputationRegistry = await ReputationRegistryV3.deploy(
    feedbackWeightingAddress,
    identityLinkerAddress,
    stakeManagerAddress,
    contextManagerAddress
  );
  await reputationRegistry.waitForDeployment();
  const reputationRegistryAddress = await reputationRegistry.getAddress();
  console.log("ReputationRegistryV3 deployed to:", reputationRegistryAddress);
  
  // Grant roles
  console.log("\n7. Setting up roles...");
  const MINTER_ROLE = await centomilaToken.MINTER_ROLE();
  await centomilaToken.grantRole(MINTER_ROLE, stakeManagerAddress);
  console.log("Granted MINTER_ROLE to StakeManager");
  
  console.log("\n=== Deployment Summary ===");
  console.log("CentomilaContract:", centomilaAddress);
  console.log("ContextIdentityManager:", contextManagerAddress);
  console.log("FeedbackWeightingV3:", feedbackWeightingAddress);
  console.log("StakeManager:", stakeManagerAddress);
  console.log("IdentityLinker:", identityLinkerAddress);
  console.log("ReputationRegistryV3:", reputationRegistryAddress);
  
  // Save deployment info
  const network = await hre.ethers.provider.getNetwork();
  const deploymentInfo = {
    network: hre.network.name,
    chainId: Number(network.chainId), // Convert BigInt to number
    contracts: {
      CentomilaContract: centomilaAddress,
      ContextIdentityManager: contextManagerAddress,
      FeedbackWeightingV3: feedbackWeightingAddress,
      StakeManager: stakeManagerAddress,
      IdentityLinker: identityLinkerAddress,
      ReputationRegistryV3: reputationRegistryAddress
    },
    deployedAt: new Date().toISOString()
  };
  
  console.log("\n=== Deployment Info ===");
  console.log(JSON.stringify(deploymentInfo, null, 2));
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

