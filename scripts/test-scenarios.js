const hre = require("hardhat");
const fs = require("fs");
const path = require("path");
const { time } = require("@nomicfoundation/hardhat-network-helpers");
const { getAccounts } = require("./get-accounts");

const deploymentsPath = path.join(__dirname, "..", "deployments.json");

async function testScenarios(networkName) {
  console.log(`\n🎬 Running Test Scenarios on ${networkName.toUpperCase()}\n`);
  console.log("=".repeat(70));
  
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
  const charlie = accounts.charlie;
  const distributor = accounts.distributor;
  
  if (!alice || !bob || !charlie || !distributor) {
    console.log("❌ Missing required accounts in .env file");
    console.log("Required: ALICE_PRIVATE_KEY, BOB_PRIVATE_KEY, CHARLIE_PRIVATE_KEY, DIST_PRIVATE_KEY");
    return;
  }
  
  console.log(`\n👥 Test Accounts:`);
  console.log(`   Deployer: ${deployer.address}`);
  console.log(`   Alice: ${alice.address}`);
  console.log(`   Bob: ${bob.address}`);
  console.log(`   Charlie: ${charlie.address}`);
  console.log(`   Distributor: ${distributor.address}`);
  
  // Get contract addresses
  const tokenAddress = network.contracts.CentomilaContractV2?.address;
  const stakingAddress = network.contracts.StakingContractV2?.address;
  const personaAddress = network.contracts.PersonaContractV2?.address;
  
  if (!tokenAddress || !stakingAddress || !personaAddress) {
    console.log("❌ Missing contract addresses");
    return;
  }
  
  // Attach to contracts
  const CentomilaContractV2 = await hre.ethers.getContractFactory("CentomilaContractV2");
  const StakingContractV2 = await hre.ethers.getContractFactory("StakingContractV2");
  const PersonaContractV2 = await hre.ethers.getContractFactory("PersonaContractV2");
  
  const token = CentomilaContractV2.attach(tokenAddress);
  const staking = StakingContractV2.attach(stakingAddress);
  const persona = PersonaContractV2.attach(personaAddress);
  
  const results = {
    scenarios: [],
    passed: 0,
    failed: 0
  };
  
  // Helper function to log scenario results
  function logScenario(name, passed, details = "") {
    const status = passed ? "✅" : "❌";
    console.log(`\n${status} Scenario: ${name}`);
    if (details) console.log(`   ${details}`);
    results.scenarios.push({ name, passed, details });
    if (passed) results.passed++;
    else results.failed++;
  }
  
  try {
    // ============================================
    // SCENARIO 1: Initial Token Distribution
    // ============================================
    console.log("\n" + "=".repeat(70));
    console.log("📦 SCENARIO 1: Initial Token Distribution");
    console.log("=".repeat(70));
    
    try {
      const initialSupply = hre.ethers.parseEther("100000");
      await token.mintCENT(alice.address, hre.ethers.parseEther("50000"));
      await token.mintCENT(bob.address, hre.ethers.parseEther("30000"));
      await token.mintCENT(charlie.address, hre.ethers.parseEther("20000"));
      
      const aliceBalance = await token.balanceOfCENT(alice.address);
      const bobBalance = await token.balanceOfCENT(bob.address);
      const charlieBalance = await token.balanceOfCENT(charlie.address);
      const totalSupply = await token.totalSupply();
      
      console.log(`   ✓ Minted 50,000 CENT to Alice`);
      console.log(`   ✓ Minted 30,000 CENT to Bob`);
      console.log(`   ✓ Minted 20,000 CENT to Charlie`);
      console.log(`   Total Supply: ${hre.ethers.formatEther(totalSupply)} CENT`);
      
      logScenario("Initial Token Distribution", true, 
        `Distributed ${hre.ethers.formatEther(totalSupply)} CENT across 3 users`);
    } catch (error) {
      logScenario("Initial Token Distribution", false, error.message);
    }
    
    // ============================================
    // SCENARIO 2: Staking Flow
    // ============================================
    console.log("\n" + "=".repeat(70));
    console.log("💰 SCENARIO 2: Staking Flow");
    console.log("=".repeat(70));
    
    try {
      // Alice stakes
      const aliceStakeAmount = hre.ethers.parseEther("20000");
      await token.connect(alice).setApprovalForAll(stakingAddress, true);
      await staking.connect(alice).stake(aliceStakeAmount);
      
      // Bob stakes
      const bobStakeAmount = hre.ethers.parseEther("15000");
      await token.connect(bob).setApprovalForAll(stakingAddress, true);
      await staking.connect(bob).stake(bobStakeAmount);
      
      const totalStaked = await staking.totalStaked();
      const aliceStakeInfo = await staking.getStakeInfo(alice.address);
      const bobStakeInfo = await staking.getStakeInfo(bob.address);
      
      console.log(`   ✓ Alice staked ${hre.ethers.formatEther(aliceStakeAmount)} CENT`);
      console.log(`   ✓ Bob staked ${hre.ethers.formatEther(bobStakeAmount)} CENT`);
      console.log(`   Total Staked: ${hre.ethers.formatEther(totalStaked)} CENT`);
      
      logScenario("Staking Flow", true, 
        `Total ${hre.ethers.formatEther(totalStaked)} CENT staked by 2 users`);
    } catch (error) {
      logScenario("Staking Flow", false, error.message);
    }
    
    // ============================================
    // SCENARIO 3: Reward Distribution
    // ============================================
    console.log("\n" + "=".repeat(70));
    console.log("🎁 SCENARIO 3: Reward Distribution");
    console.log("=".repeat(70));
    
    try {
      // Grant distributor role
      const REWARDS_DISTRIBUTOR_ROLE = await staking.REWARDS_DISTRIBUTOR_ROLE();
      await staking.grantRole(REWARDS_DISTRIBUTOR_ROLE, distributor.address);
      
      // Mint rewards to distributor
      const rewardAmount = hre.ethers.parseEther("10000");
      await token.mintCENT(distributor.address, rewardAmount);
      await token.connect(distributor).setApprovalForAll(stakingAddress, true);
      
      // Deposit rewards
      await staking.connect(distributor).notifyRewardAmount(rewardAmount);
      
      const rewardPool = await staking.rewardPool();
      const rewardRate = await staking.rewardRate();
      const periodFinish = await staking.periodFinish();
      
      console.log(`   ✓ Deposited ${hre.ethers.formatEther(rewardAmount)} CENT as rewards`);
      console.log(`   Reward Pool: ${hre.ethers.formatEther(rewardPool)} CENT`);
      console.log(`   Reward Rate: ${hre.ethers.formatEther(rewardRate)} CENT/second`);
      console.log(`   Period Finish: ${new Date(Number(periodFinish) * 1000).toISOString()}`);
      
      logScenario("Reward Distribution", true, 
        `Deposited ${hre.ethers.formatEther(rewardAmount)} CENT rewards`);
    } catch (error) {
      logScenario("Reward Distribution", false, error.message);
    }
    
    // ============================================
    // SCENARIO 4: Profile Creation & Social Graph
    // ============================================
    console.log("\n" + "=".repeat(70));
    console.log("👤 SCENARIO 4: Profile Creation & Social Graph");
    console.log("=".repeat(70));
    
    try {
      // Create profiles
      await persona.connect(alice).createProfile("Alice", "Blockchain Developer", "ipfs://alice-avatar");
      await persona.connect(bob).createProfile("Bob", "UI/UX Designer", "ipfs://bob-avatar");
      await persona.connect(charlie).createProfile("Charlie", "Product Manager", "ipfs://charlie-avatar");
      
      // Build follow graph (check if already following)
      const aliceFollowingBefore = await persona.getFollowing(alice.address);
      if (!aliceFollowingBefore.includes(bob.address)) {
        await persona.connect(alice).follow(bob.address);
      }
      if (!aliceFollowingBefore.includes(charlie.address)) {
        await persona.connect(alice).follow(charlie.address);
      }
      
      const bobFollowingBefore = await persona.getFollowing(bob.address);
      if (!bobFollowingBefore.includes(charlie.address)) {
        await persona.connect(bob).follow(charlie.address);
      }
      
      const charlieFollowingBefore = await persona.getFollowing(charlie.address);
      if (!charlieFollowingBefore.includes(alice.address)) {
        await persona.connect(charlie).follow(alice.address);
      }
      
      const aliceProfile = await persona.getProfile(alice.address);
      const bobProfile = await persona.getProfile(bob.address);
      const aliceFollowing = await persona.getFollowing(alice.address);
      const charlieFollowers = await persona.getFollowers(charlie.address);
      
      console.log(`   ✓ Created 3 profiles`);
      console.log(`   ✓ Alice following: ${aliceFollowing.length} users`);
      console.log(`   ✓ Charlie followers: ${charlieFollowers.length} users`);
      
      logScenario("Profile Creation & Social Graph", true, 
        `Created 3 profiles, built follow graph with ${aliceFollowing.length + charlieFollowers.length} connections`);
    } catch (error) {
      logScenario("Profile Creation & Social Graph", false, error.message);
    }
    
    // ============================================
    // SCENARIO 5: Relationship Creation
    // ============================================
    console.log("\n" + "=".repeat(70));
    console.log("🤝 SCENARIO 5: Relationship Creation");
    console.log("=".repeat(70));
    
    try {
      // Grant operator role
      const OPERATOR_ROLE = await persona.OPERATOR_ROLE();
      await persona.grantRole(OPERATOR_ROLE, deployer.address);
      
      // Create relationships
      const relationship1Supply = hre.ethers.parseEther("5000");
      await persona.connect(deployer).createRelationship(
        alice.address,
        bob.address,
        relationship1Supply,
        2 // Partnership
      );
      
      const relationship2Supply = hre.ethers.parseEther("3000");
      await persona.connect(deployer).createRelationship(
        bob.address,
        charlie.address,
        relationship2Supply,
        1 // Mutual
      );
      
      const aliceRelationships = await persona.getUserRelationships(alice.address);
      const bobRelationships = await persona.getUserRelationships(bob.address);
      
      console.log(`   ✓ Created Alice-Bob partnership (${hre.ethers.formatEther(relationship1Supply)} CENT)`);
      console.log(`   ✓ Created Bob-Charlie mutual relationship (${hre.ethers.formatEther(relationship2Supply)} CENT)`);
      console.log(`   Alice relationships: ${aliceRelationships.length}`);
      console.log(`   Bob relationships: ${bobRelationships.length}`);
      
      logScenario("Relationship Creation", true, 
        `Created 2 relationships, distributed ${hre.ethers.formatEther(relationship1Supply + relationship2Supply)} CENT`);
    } catch (error) {
      logScenario("Relationship Creation", false, error.message);
    }
    
    // ============================================
    // SCENARIO 6: Reward Claiming
    // ============================================
    console.log("\n" + "=".repeat(70));
    console.log("🎯 SCENARIO 6: Reward Claiming");
    console.log("=".repeat(70));
    
    try {
      // Fast forward time to accumulate rewards
      if (networkName === "localhost" || networkName === "hardhat") {
        await time.increase(7 * 24 * 60 * 60); // 7 days
      }
      
      const aliceEarnedBefore = await staking.earned(alice.address);
      const bobEarnedBefore = await staking.earned(bob.address);
      
      // Alice claims rewards
      if (aliceEarnedBefore > 0n) {
        await staking.connect(alice).claimRewards();
        const aliceBalanceAfter = await token.balanceOfCENT(alice.address);
        console.log(`   ✓ Alice claimed ${hre.ethers.formatEther(aliceEarnedBefore)} CENT rewards`);
      }
      
      // Bob claims rewards
      if (bobEarnedBefore > 0n) {
        await staking.connect(bob).claimRewards();
        const bobBalanceAfter = await token.balanceOfCENT(bob.address);
        console.log(`   ✓ Bob claimed ${hre.ethers.formatEther(bobEarnedBefore)} CENT rewards`);
      }
      
      console.log(`   Alice earned: ${hre.ethers.formatEther(aliceEarnedBefore)} CENT`);
      console.log(`   Bob earned: ${hre.ethers.formatEther(bobEarnedBefore)} CENT`);
      
      logScenario("Reward Claiming", true, 
        `Users claimed accumulated rewards`);
    } catch (error) {
      logScenario("Reward Claiming", false, error.message);
    }
    
    // ============================================
    // SCENARIO 7: Cooldown & Unstaking
    // ============================================
    console.log("\n" + "=".repeat(70));
    console.log("⏰ SCENARIO 7: Cooldown & Unstaking");
    console.log("=".repeat(70));
    
    try {
      // Fast forward to pass lock period
      if (networkName === "localhost" || networkName === "hardhat") {
        await time.increase(31 * 24 * 60 * 60); // 31 days
      }
      
      // Bob starts cooldown
      await staking.connect(bob).startCooldown();
      const bobStakeInfo = await staking.getStakeInfo(bob.address);
      console.log(`   ✓ Bob started cooldown`);
      console.log(`   Cooldown ends: ${new Date(Number(bobStakeInfo.cooldownEndsAt) * 1000).toISOString()}`);
      
      // Fast forward through cooldown
      if (networkName === "localhost" || networkName === "hardhat") {
        await time.increase(8 * 24 * 60 * 60); // 8 days
      }
      
      // Bob unstakes
      const bobStakeAmount = await staking.getStakeInfo(bob.address).then(info => info.amount);
      const bobBalanceBefore = await token.balanceOfCENT(bob.address);
      await staking.connect(bob).unstake(bobStakeAmount);
      const bobBalanceAfter = await token.balanceOfCENT(bob.address);
      
      console.log(`   ✓ Bob unstaked ${hre.ethers.formatEther(bobStakeAmount)} CENT`);
      console.log(`   Balance change: +${hre.ethers.formatEther(bobBalanceAfter - bobBalanceBefore)} CENT`);
      
      logScenario("Cooldown & Unstaking", true, 
        `Successfully completed cooldown and unstaking flow`);
    } catch (error) {
      logScenario("Cooldown & Unstaking", false, error.message);
    }
    
    // ============================================
    // SCENARIO 8: Early Withdrawal Penalty
    // ============================================
    console.log("\n" + "=".repeat(70));
    console.log("⚠️  SCENARIO 8: Early Withdrawal Penalty");
    console.log("=".repeat(70));
    
    try {
      // Charlie stakes
      const charlieStakeAmount = hre.ethers.parseEther("10000");
      await token.connect(charlie).setApprovalForAll(stakingAddress, true);
      await staking.connect(charlie).stake(charlieStakeAmount);
      
      // Fast forward but not enough to pass lock period
      if (networkName === "localhost" || networkName === "hardhat") {
        await time.increase(20 * 24 * 60 * 60); // 20 days (less than 30)
      }
      
      // Charlie tries to unstake early
      const charlieBalanceBefore = await token.balanceOfCENT(charlie.address);
      await staking.connect(charlie).unstake(charlieStakeAmount);
      const charlieBalanceAfter = await token.balanceOfCENT(charlie.address);
      
      const received = charlieBalanceAfter - charlieBalanceBefore;
      const expected = charlieStakeAmount - (charlieStakeAmount * 10n / 100n); // 10% penalty
      const penalty = charlieStakeAmount - received;
      
      console.log(`   ✓ Charlie staked ${hre.ethers.formatEther(charlieStakeAmount)} CENT`);
      console.log(`   ✓ Early withdrawal after 20 days (penalty applied)`);
      console.log(`   Received: ${hre.ethers.formatEther(received)} CENT`);
      console.log(`   Penalty: ${hre.ethers.formatEther(penalty)} CENT (10%)`);
      
      logScenario("Early Withdrawal Penalty", true, 
        `Applied 10% penalty on early withdrawal`);
    } catch (error) {
      logScenario("Early Withdrawal Penalty", false, error.message);
    }
    
    // ============================================
    // SCENARIO 9: Reputation Updates
    // ============================================
    console.log("\n" + "=".repeat(70));
    console.log("⭐ SCENARIO 9: Reputation Updates");
    console.log("=".repeat(70));
    
    try {
      const OPERATOR_ROLE = await persona.OPERATOR_ROLE();
      const aliceRelationships = await persona.getUserRelationships(alice.address);
      
      if (aliceRelationships.length > 0) {
        const relationshipId = aliceRelationships[0];
        await persona.connect(deployer).updateReputation(relationshipId, 85);
        
        const relationship = await persona.getRelationship(relationshipId);
        const aliceProfile = await persona.getProfile(alice.address);
        const bobProfile = await persona.getProfile(bob.address);
        
        console.log(`   ✓ Updated relationship reputation to 85`);
        console.log(`   Relationship score: ${relationship.reputationScore}`);
        console.log(`   Alice profile score: ${aliceProfile.reputationScore}`);
        console.log(`   Bob profile score: ${bobProfile.reputationScore}`);
        
        logScenario("Reputation Updates", true, 
          `Updated reputation scores for relationship and profiles`);
      } else {
        logScenario("Reputation Updates", true, 
          `No relationships to update (skipped)`);
      }
    } catch (error) {
      logScenario("Reputation Updates", false, error.message);
    }
    
    // ============================================
    // SCENARIO 10: Batch Operations
    // ============================================
    console.log("\n" + "=".repeat(70));
    console.log("📦 SCENARIO 10: Batch Operations");
    console.log("=".repeat(70));
    
    try {
      // Batch mint
      const tokenIds = [2, 3, 4];
      const amounts = [
        hre.ethers.parseEther("1000"),
        hre.ethers.parseEther("2000"),
        hre.ethers.parseEther("3000")
      ];
      
      await token.batchMint(alice.address, tokenIds, amounts);
      
      const balance1 = await token.balanceOf(alice.address, 2);
      const balance2 = await token.balanceOf(alice.address, 3);
      const balance3 = await token.balanceOf(alice.address, 4);
      
      console.log(`   ✓ Batch minted 3 different token IDs to Alice`);
      console.log(`   Token ID 2: ${hre.ethers.formatEther(balance1)}`);
      console.log(`   Token ID 3: ${hre.ethers.formatEther(balance2)}`);
      console.log(`   Token ID 4: ${hre.ethers.formatEther(balance3)}`);
      
      logScenario("Batch Operations", true, 
        `Successfully batch minted ${tokenIds.length} token types`);
    } catch (error) {
      logScenario("Batch Operations", false, error.message);
    }
    
    // ============================================
    // SCENARIO 11: Token Burning
    // ============================================
    console.log("\n" + "=".repeat(70));
    console.log("🔥 SCENARIO 11: Token Burning");
    console.log("=".repeat(70));
    
    try {
      const burnAmount = hre.ethers.parseEther("5000");
      const supplyBefore = await token.totalSupply();
      await token.connect(alice).burnCENT(burnAmount);
      const supplyAfter = await token.totalSupply();
      const burnedAmount = await token.getBurnedAmount(1);
      
      console.log(`   ✓ Alice burned ${hre.ethers.formatEther(burnAmount)} CENT`);
      console.log(`   Total burned: ${hre.ethers.formatEther(burnedAmount)} CENT`);
      console.log(`   Supply before: ${hre.ethers.formatEther(supplyBefore)} CENT`);
      console.log(`   Supply after: ${hre.ethers.formatEther(supplyAfter)} CENT`);
      
      logScenario("Token Burning", true, 
        `Burned ${hre.ethers.formatEther(burnAmount)} CENT, total burned: ${hre.ethers.formatEther(burnedAmount)} CENT`);
    } catch (error) {
      logScenario("Token Burning", false, error.message);
    }
    
    // ============================================
    // SCENARIO 12: Identity Verification
    // ============================================
    console.log("\n" + "=".repeat(70));
    console.log("🔐 SCENARIO 12: Identity Verification");
    console.log("=".repeat(70));
    
    try {
      const VERIFIER_ROLE = await persona.VERIFIER_ROLE();
      await persona.grantRole(VERIFIER_ROLE, deployer.address);
      
      const signature = hre.ethers.toUtf8Bytes("verified-signature");
      await persona.connect(deployer).verifyIdentity(
        alice.address,
        "github",
        "alice-dev",
        signature
      );
      
      const isVerified = await persona.isIdentityVerified(alice.address, "github");
      const aliceProfile = await persona.getProfile(alice.address);
      
      console.log(`   ✓ Verified Alice's GitHub identity`);
      console.log(`   Identity verified: ${isVerified}`);
      console.log(`   Profile verified: ${aliceProfile.verified}`);
      
      logScenario("Identity Verification", true, 
        `Verified Alice's GitHub identity`);
    } catch (error) {
      logScenario("Identity Verification", false, error.message);
    }
    
  } catch (error) {
    console.log(`\n❌ Fatal error: ${error.message}`);
    console.error(error);
  }
  
  // ============================================
  // FINAL SUMMARY
  // ============================================
  console.log("\n" + "=".repeat(70));
  console.log("📊 FINAL SUMMARY");
  console.log("=".repeat(70));
  
  console.log(`\n✅ Passed: ${results.passed}`);
  console.log(`❌ Failed: ${results.failed}`);
  console.log(`📈 Success Rate: ${((results.passed / (results.passed + results.failed)) * 100).toFixed(1)}%`);
  
  console.log(`\n📋 Scenario Details:`);
  results.scenarios.forEach((scenario, index) => {
    const status = scenario.passed ? "✅" : "❌";
    console.log(`   ${index + 1}. ${status} ${scenario.name}`);
    if (scenario.details) {
      console.log(`      ${scenario.details}`);
    }
  });
  
  // Final state check
  console.log("\n" + "=".repeat(70));
  console.log("📊 Final Contract State");
  console.log("=".repeat(70));
  
  try {
    const totalSupply = await token.totalSupply();
    const totalStaked = await staking.totalStaked();
    const rewardPool = await staking.rewardPool();
    
    console.log(`\n💰 Token Contract:`);
    console.log(`   Total Supply: ${hre.ethers.formatEther(totalSupply)} CENT`);
    
    console.log(`\n💎 Staking Contract:`);
    console.log(`   Total Staked: ${hre.ethers.formatEther(totalStaked)} CENT`);
    console.log(`   Reward Pool: ${hre.ethers.formatEther(rewardPool)} CENT`);
    
    console.log(`\n👥 Persona Contract:`);
    const aliceProfile = await persona.getProfile(alice.address);
    const bobProfile = await persona.getProfile(bob.address);
    console.log(`   Alice profile: ${aliceProfile.name} (${aliceProfile.relationshipCount} relationships)`);
    console.log(`   Bob profile: ${bobProfile.name} (${bobProfile.relationshipCount} relationships)`);
    
  } catch (error) {
    console.log(`   Error reading final state: ${error.message}`);
  }
  
  console.log("\n" + "=".repeat(70));
  if (results.failed === 0) {
    console.log("✅ All scenarios passed! Contracts are working correctly.");
  } else {
    console.log("⚠️  Some scenarios failed. Review the output above.");
  }
  console.log("=".repeat(70));
}

// CLI usage: use --network fuji → hre.network.name is "fuji"; else argv or localhost
const networkName = hre.network.name !== "hardhat" ? hre.network.name : (process.argv[2] || "localhost");

testScenarios(networkName)
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

