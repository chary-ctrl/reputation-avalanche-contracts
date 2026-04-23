const hre = require("hardhat");
const fs = require("fs");
const path = require("path");
const { getAccounts } = require("./get-accounts");

const deploymentsPath = path.join(__dirname, "..", "deployments.json");

async function testDeployedContracts(networkName) {
  console.log(`\n🧪 Testing deployed contracts on ${networkName.toUpperCase()}\n`);
  console.log("=".repeat(60));
  
  // Load deployments
  if (!fs.existsSync(deploymentsPath)) {
    console.log("❌ deployments.json not found. Deploy contracts first.");
    return;
  }
  
  const deployments = JSON.parse(fs.readFileSync(deploymentsPath, "utf8"));
  const network = deployments.networks[networkName];
  
  if (!network || !network.contracts || Object.keys(network.contracts).length === 0) {
    console.log(`❌ No deployments found for network: ${networkName}`);
    return;
  }
  
  // Use accounts from .env
  console.log("\n📋 Loading accounts from .env file...");
  const accounts = await getAccounts();
  const deployer = accounts.deployer;
  const alice = accounts.alice;
  const bob = accounts.bob;
  
  if (!alice || !bob) {
    console.log("❌ Missing required accounts in .env file");
    console.log("Required: ALICE_PRIVATE_KEY, BOB_PRIVATE_KEY");
    return;
  }
  console.log(`\n📝 Test Accounts:`);
  console.log(`  Deployer: ${deployer.address}`);
  console.log(`  Alice: ${alice.address}`);
  console.log(`  Bob: ${bob.address}`);
  
  // Get contract addresses
  const tokenAddress = network.contracts.CentomilaContractV2?.address;
  const stakingAddress = network.contracts.StakingContractV2?.address;
  const personaAddress = network.contracts.PersonaContractV2?.address;
  
  if (!tokenAddress || !stakingAddress || !personaAddress) {
    console.log("❌ Missing contract addresses");
    return;
  }
  
  console.log(`\n📋 Contract Addresses:`);
  console.log(`  Token: ${tokenAddress}`);
  console.log(`  Staking: ${stakingAddress}`);
  console.log(`  Persona: ${personaAddress}`);
  
  // Attach to contracts
  const CentomilaContractV2 = await hre.ethers.getContractFactory("CentomilaContractV2");
  const StakingContractV2 = await hre.ethers.getContractFactory("StakingContractV2");
  const PersonaContractV2 = await hre.ethers.getContractFactory("PersonaContractV2");
  
  const token = CentomilaContractV2.attach(tokenAddress);
  const staking = StakingContractV2.attach(stakingAddress);
  const persona = PersonaContractV2.attach(personaAddress);
  
  const results = {
    token: { passed: 0, failed: 0, tests: [] },
    staking: { passed: 0, failed: 0, tests: [] },
    persona: { passed: 0, failed: 0, tests: [] }
  };
  
  // Test 1: Token Contract
  console.log("\n" + "=".repeat(60));
  console.log("1️⃣  Testing CentomilaContractV2");
  console.log("=".repeat(60));
  
  try {
    const tokenId = await token.CENT_TOKEN_ID();
    const decimals = await token.DECIMALS();
    const totalSupply = await token.totalSupply();
    
    console.log(`✓ Token ID: ${tokenId}`);
    console.log(`✓ Decimals: ${decimals}`);
    console.log(`✓ Total Supply: ${hre.ethers.formatEther(totalSupply)} CENT`);
    results.token.tests.push({ name: "Basic Info", status: "✓" });
    results.token.passed++;
  } catch (error) {
    console.log(`✗ Error reading token info: ${error.message}`);
    results.token.tests.push({ name: "Basic Info", status: "✗", error: error.message });
    results.token.failed++;
  }
  
  // Test 2: Mint tokens
  try {
    const mintAmount = hre.ethers.parseEther("1000");
    const tx = await token.mintCENT(alice.address, mintAmount);
    await tx.wait();
    const balance = await token.balanceOfCENT(alice.address);
    console.log(`✓ Minted ${hre.ethers.formatEther(mintAmount)} CENT to Alice`);
    console.log(`✓ Alice balance: ${hre.ethers.formatEther(balance)} CENT`);
    results.token.tests.push({ name: "Mint Tokens", status: "✓" });
    results.token.passed++;
  } catch (error) {
    console.log(`✗ Error minting: ${error.message}`);
    results.token.tests.push({ name: "Mint Tokens", status: "✗", error: error.message });
    results.token.failed++;
  }
  
  // Test 3: Staking Contract
  console.log("\n" + "=".repeat(60));
  console.log("2️⃣  Testing StakingContractV2");
  console.log("=".repeat(60));
  
  try {
    const apy = await staking.APY();
    const minLock = await staking.MIN_LOCK_PERIOD();
    const cooldown = await staking.COOLDOWN_PERIOD();
    const totalStaked = await staking.totalStaked();
    
    console.log(`✓ APY: ${apy}%`);
    const minLockDays = Number(minLock) / (24 * 60 * 60);
    const cooldownDays = Number(cooldown) / (24 * 60 * 60);
    console.log(`✓ Min Lock Period: ${minLock} seconds (${minLockDays} days)`);
    console.log(`✓ Cooldown Period: ${cooldown} seconds (${cooldownDays} days)`);
    console.log(`✓ Total Staked: ${hre.ethers.formatEther(totalStaked)} CENT`);
    results.staking.tests.push({ name: "Basic Info", status: "✓" });
    results.staking.passed++;
  } catch (error) {
    console.log(`✗ Error reading staking info: ${error.message}`);
    results.staking.tests.push({ name: "Basic Info", status: "✗", error: error.message });
    results.staking.failed++;
  }
  
  // Test 4: Stake tokens
  try {
    const stakeAmount = hre.ethers.parseEther("500");
    await token.connect(alice).setApprovalForAll(stakingAddress, true);
    const tx = await staking.connect(alice).stake(stakeAmount);
    await tx.wait();
    const stakeInfo = await staking.getStakeInfo(alice.address);
    console.log(`✓ Staked ${hre.ethers.formatEther(stakeAmount)} CENT`);
    console.log(`✓ Staked Amount: ${hre.ethers.formatEther(stakeInfo.amount)} CENT`);
    results.staking.tests.push({ name: "Stake Tokens", status: "✓" });
    results.staking.passed++;
  } catch (error) {
    console.log(`✗ Error staking: ${error.message}`);
    results.staking.tests.push({ name: "Stake Tokens", status: "✗", error: error.message });
    results.staking.failed++;
  }
  
  // Test 5: Persona Contract
  console.log("\n" + "=".repeat(60));
  console.log("3️⃣  Testing PersonaContractV2");
  console.log("=".repeat(60));
  
  try {
    const minSupply = await persona.MIN_RELATIONSHIP_SUPPLY();
    console.log(`✓ Min Relationship Supply: ${minSupply} wei`);
    results.persona.tests.push({ name: "Basic Info", status: "✓" });
    results.persona.passed++;
  } catch (error) {
    console.log(`✗ Error reading persona info: ${error.message}`);
    results.persona.tests.push({ name: "Basic Info", status: "✗", error: error.message });
    results.persona.failed++;
  }
  
  // Test 6: Create profiles
  try {
    await persona.connect(alice).createProfile("Alice", "Developer", "ipfs://alice");
    await persona.connect(bob).createProfile("Bob", "Designer", "ipfs://bob");
    const aliceProfile = await persona.getProfile(alice.address);
    const bobProfile = await persona.getProfile(bob.address);
    console.log(`✓ Created profiles`);
    console.log(`  Alice: ${aliceProfile.name} - ${aliceProfile.bio}`);
    console.log(`  Bob: ${bobProfile.name} - ${bobProfile.bio}`);
    results.persona.tests.push({ name: "Create Profiles", status: "✓" });
    results.persona.passed++;
  } catch (error) {
    console.log(`✗ Error creating profiles: ${error.message}`);
    results.persona.tests.push({ name: "Create Profiles", status: "✗", error: error.message });
    results.persona.failed++;
  }
  
  // Test 7: Follow
  try {
    // Check if already following
    const followingBefore = await persona.getFollowing(alice.address);
    const isFollowing = followingBefore.includes(bob.address);
    
    if (!isFollowing) {
      await persona.connect(alice).follow(bob.address);
    }
    
    const following = await persona.getFollowing(alice.address);
    const followers = await persona.getFollowers(bob.address);
    console.log(`✓ Follow system working`);
    console.log(`  Alice following: ${following.length}, Bob followers: ${followers.length}`);
    if (isFollowing) {
      console.log(`  (Alice already following Bob from previous test)`);
    }
    results.persona.tests.push({ name: "Follow System", status: "✓" });
    results.persona.passed++;
  } catch (error) {
    console.log(`✗ Error following: ${error.message}`);
    results.persona.tests.push({ name: "Follow System", status: "✗", error: error.message });
    results.persona.failed++;
  }
  
  // Summary
  console.log("\n" + "=".repeat(60));
  console.log("📊 Test Summary");
  console.log("=".repeat(60));
  
  const totalPassed = results.token.passed + results.staking.passed + results.persona.passed;
  const totalFailed = results.token.failed + results.staking.failed + results.persona.failed;
  
  console.log(`\nCentomilaContractV2: ${results.token.passed} passed, ${results.token.failed} failed`);
  console.log(`StakingContractV2: ${results.staking.passed} passed, ${results.staking.failed} failed`);
  console.log(`PersonaContractV2: ${results.persona.passed} passed, ${results.persona.failed} failed`);
  console.log(`\nTotal: ${totalPassed} passed, ${totalFailed} failed`);
  
  if (totalFailed === 0) {
    console.log("\n✅ All tests passed!");
  } else {
    console.log("\n⚠️  Some tests failed. Check the output above.");
  }
}

// CLI usage
const networkName = process.argv[2] || "localhost";

testDeployedContracts(networkName)
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

  BatchMinted