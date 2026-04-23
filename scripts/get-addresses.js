const fs = require("fs");
const path = require("path");

const deploymentsPath = path.join(__dirname, "..", "deployments.json");

function getAddresses(networkName = null) {
  if (!fs.existsSync(deploymentsPath)) {
    console.log("❌ deployments.json not found. Deploy contracts first.");
    return null;
  }
  
  const deployments = JSON.parse(fs.readFileSync(deploymentsPath, "utf8"));
  
  if (networkName) {
    const network = deployments.networks[networkName];
    if (!network || !network.contracts || Object.keys(network.contracts).length === 0) {
      console.log(`❌ No deployments found for network: ${networkName}`);
      return null;
    }
    
    console.log(`\n📋 Contract Addresses for ${networkName.toUpperCase()} (Chain ID: ${network.chainId})\n`);
    console.log("=".repeat(60));
    
    for (const [contractName, contractInfo] of Object.entries(network.contracts)) {
      console.log(`\n${contractName}:`);
      console.log(`  Address: ${contractInfo.address}`);
      console.log(`  Deployed: ${contractInfo.deployedAt}`);
      console.log(`  Deployer: ${contractInfo.deployer}`);
      if (contractInfo.transactionHash) {
        console.log(`  TX Hash: ${contractInfo.transactionHash}`);
      }
      if (contractInfo.metadataURI) {
        console.log(`  Metadata URI: ${contractInfo.metadataURI}`);
      }
      if (contractInfo.tokenAddress) {
        console.log(`  Token Address: ${contractInfo.tokenAddress}`);
      }
    }
    
    if (network.roles && Object.keys(network.roles).length > 0) {
      console.log("\n" + "=".repeat(60));
      console.log("\n🔐 Role Assignments:\n");
      for (const [role, assignments] of Object.entries(network.roles)) {
        console.log(`${role}:`);
        for (const [contract, address] of Object.entries(assignments)) {
          console.log(`  ${contract}: ${address}`);
        }
      }
    }
    
    console.log("\n" + "=".repeat(60));
    return network;
  } else {
    // Show all networks
    console.log("\n📋 All Deployed Contracts\n");
    console.log("=".repeat(60));
    
    for (const [networkName, network] of Object.entries(deployments.networks)) {
      if (network.contracts && Object.keys(network.contracts).length > 0) {
        console.log(`\n🌐 ${networkName.toUpperCase()} (Chain ID: ${network.chainId})`);
        console.log("-".repeat(60));
        for (const [contractName, contractInfo] of Object.entries(network.contracts)) {
          console.log(`  ${contractName}: ${contractInfo.address}`);
        }
      }
    }
    
    console.log("\n" + "=".repeat(60));
    console.log(`\nLast Updated: ${deployments.lastUpdated}`);
    return deployments;
  }
}

// CLI usage
const args = process.argv.slice(2);
const networkName = args[0] || null;

getAddresses(networkName);

