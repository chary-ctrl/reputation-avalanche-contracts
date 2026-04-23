const hre = require("hardhat");
const fs = require("fs");
const path = require("path");
const { getAccounts } = require("./get-accounts");

const deploymentsPath = path.join(__dirname, "..", "deployments.json");

async function demoFuji() {
  console.log("\n🎬 Fuji Testnet Demo\n");
  console.log("=".repeat(70));
  
  // Load deployments
  if (!fs.existsSync(deploymentsPath)) {
    console.log("❌ deployments.json not found.");
    return;
  }
  
  const deployments = JSON.parse(fs.readFileSync(deploymentsPath, "utf8"));
  const network = deployments.networks.fuji;
  
  if (!network || !network.contracts) {
    console.log("❌ No Fuji deployments found.");
    return;
  }
  
  // Load accounts
  console.log("\n📋 Loading accounts...");
  const accounts = await getAccounts();
  const main = accounts.deployer;
  const alice = accounts.alice;
  
  const tokenAddress = network.contracts.CentomilaContractV2?.address;
  const stakingAddress = network.contracts.StakingContractV2?.address;
  const personaAddress = network.contracts.PersonaContractV2?.address;
  
  console.log("\n📋 Contract Addresses:");
  console.log(`   Token: ${tokenAddress}`);
  console.log(`   Staking: ${stakingAddress}`);
  console.log(`   Persona: ${personaAddress}`);
  
  // Attach to contracts
  const CentomilaContractV2 = await hre.ethers.getContractFactory("CentomilaContractV2");
  const token = CentomilaContractV2.attach(tokenAddress);
  
  console.log("\n" + "=".repeat(70));
  console.log("1️⃣  Basic Contract Info");
  console.log("=".repeat(70));
  
  try {
    const tokenId = await token.CENT_TOKEN_ID();
    const decimals = await token.DECIMALS();
    const totalSupply = await token.totalSupply();
    
    console.log(`✅ Token ID: ${tokenId}`);
    console.log(`✅ Decimals: ${decimals}`);
    console.log(`✅ Total Supply: ${hre.ethers.formatEther(totalSupply)} CENT`);
  } catch (error) {
    console.log(`❌ Error: ${error.message}`);
  }
  
  console.log("\n" + "=".repeat(70));
  console.log("2️⃣  Mint Tokens to Alice");
  console.log("=".repeat(70));
  
  try {
    const mintAmount = hre.ethers.parseEther("1000");
    console.log(`📤 Minting ${hre.ethers.formatEther(mintAmount)} CENT to Alice...`);
    
    const tx = await token.mintCENT(alice.address, mintAmount);
    console.log(`   Transaction: ${tx.hash}`);
    
    const receipt = await tx.wait();
    console.log(`   ✅ Confirmed in block ${receipt.blockNumber}`);
    
    const balance = await token.balanceOfCENT(alice.address);
    console.log(`   ✅ Alice balance: ${hre.ethers.formatEther(balance)} CENT`);
  } catch (error) {
    console.log(`❌ Error: ${error.message}`);
  }
  
  console.log("\n" + "=".repeat(70));
  console.log("3️⃣  Alice Stakes Tokens");
  console.log("=".repeat(70));
  
  try {
    const StakingContractV2 = await hre.ethers.getContractFactory("StakingContractV2");
    const staking = StakingContractV2.attach(stakingAddress);
    
    const stakeAmount = hre.ethers.parseEther("500");
    console.log(`📤 Alice staking ${hre.ethers.formatEther(stakeAmount)} CENT...`);
    
    // Approve first
    const approveTx = await token.connect(alice).setApprovalForAll(stakingAddress, true);
    await approveTx.wait();
    console.log(`   ✅ Approval confirmed`);
    
    // Stake
    const stakeTx = await staking.connect(alice).stake(stakeAmount);
    console.log(`   Transaction: ${stakeTx.hash}`);
    
    const stakeReceipt = await stakeTx.wait();
    console.log(`   ✅ Confirmed in block ${stakeReceipt.blockNumber}`);
    
    const stakeInfo = await staking.getStakeInfo(alice.address);
    console.log(`   ✅ Staked amount: ${hre.ethers.formatEther(stakeInfo.amount)} CENT`);
  } catch (error) {
    console.log(`❌ Error: ${error.message}`);
  }
  
  console.log("\n" + "=".repeat(70));
  console.log("4️⃣  Create Profile");
  console.log("=".repeat(70));
  
  try {
    const PersonaContractV2 = await hre.ethers.getContractFactory("PersonaContractV2");
    const persona = PersonaContractV2.attach(personaAddress);
    
    console.log(`📤 Alice creating profile...`);
    
    const profileTx = await persona.connect(alice).createProfile(
      "Alice",
      "Blockchain Developer",
      "ipfs://alice-avatar"
    );
    console.log(`   Transaction: ${profileTx.hash}`);
    
    const profileReceipt = await profileTx.wait();
    console.log(`   ✅ Confirmed in block ${profileReceipt.blockNumber}`);
    
    const profile = await persona.getProfile(alice.address);
    console.log(`   ✅ Profile created: ${profile.name} - ${profile.bio}`);
  } catch (error) {
    console.log(`❌ Error: ${error.message}`);
  }
  
  console.log("\n" + "=".repeat(70));
  console.log("📊 Final Summary");
  console.log("=".repeat(70));
  
  try {
    const finalSupply = await token.totalSupply();
    const aliceBalance = await token.balanceOfCENT(alice.address);
    
    console.log(`\n💰 Token Contract:`);
    console.log(`   Total Supply: ${hre.ethers.formatEther(finalSupply)} CENT`);
    console.log(`   Alice Balance: ${hre.ethers.formatEther(aliceBalance)} CENT`);
    
    const StakingContractV2 = await hre.ethers.getContractFactory("StakingContractV2");
    const staking = StakingContractV2.attach(stakingAddress);
    const totalStaked = await staking.totalStaked();
    
    console.log(`\n💎 Staking Contract:`);
    console.log(`   Total Staked: ${hre.ethers.formatEther(totalStaked)} CENT`);
    
  } catch (error) {
    console.log(`   Error: ${error.message}`);
  }
  
  console.log("\n" + "=".repeat(70));
  console.log("✅ Demo Complete!");
  console.log("=".repeat(70));
  console.log("\nView contracts on Snowtrace:");
  console.log(`Token:   https://testnet.snowtrace.io/address/${tokenAddress}`);
  console.log(`Staking: https://testnet.snowtrace.io/address/${stakingAddress}`);
  console.log(`Persona: https://testnet.snowtrace.io/address/${personaAddress}`);
}

demoFuji()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Error:", error.message);
    process.exit(1);
  });

