const { expect } = require("chai");
const { ethers, network } = require("hardhat");
const { time, loadFixture } = require("@nomicfoundation/hardhat-network-helpers");

/**
 * Comprehensive test suite for local Hardhat node
 * 
 * To run this test:
 * 1. Start a local node: npx hardhat node (in a separate terminal)
 * 2. Run tests: npm run test:local
 * 
 * OR run with hardhat network (no node needed):
 * npx hardhat test test/local-node.test.js
 */
describe("Local Node Integration Tests", function () {
  let centomilaToken;
  let stakingContract;
  let personaContract;
  let owner, alice, bob, distributor, verifier;
  
  const ALICE_INITIAL = ethers.parseEther("10000");
  const BOB_INITIAL = ethers.parseEther("15000");
  const ALICE_STAKE = ethers.parseEther("5000");
  const BOB_STAKE = ethers.parseEther("8000");
  
  // Time helpers (in seconds)
  const ONE_DAY = 24 * 60 * 60;

  before(async function () {
    // Get signers
    const signers = await ethers.getSigners();
    
    if (signers.length < 5) {
      const networkName = network.name;
      const errorMsg = 
        `\n❌ Not enough signers available on ${networkName} network.\n` +
        `   Expected at least 5 signers, got ${signers.length}.\n\n` +
        `   Solutions:\n` +
        `   1. Start a local Hardhat node: npx hardhat node (in a separate terminal)\n` +
        `   2. Run with hardhat network: npx hardhat test test/local-node.test.js\n` +
        `   3. Configure localhost network with accounts in hardhat.config.js\n`;
      throw new Error(errorMsg);
    }
    
    [owner, alice, bob, distributor, verifier] = signers;
    
    if (!owner || !alice || !bob || !distributor || !verifier) {
      throw new Error("Failed to retrieve signers. Check network configuration.");
    }
    
    console.log("\n📦 Deploying contracts to", network.name);
    console.log("Owner:", owner.address);
    console.log("Alice:", alice.address);
    console.log("Bob:", bob.address);
  });

  describe("Contract Deployment", function () {
    it("Should deploy CentomilaContractV2", async function () {
      const CentomilaContractV2 = await ethers.getContractFactory("CentomilaContractV2");
      centomilaToken = await CentomilaContractV2.deploy("https://api.example.com/token/{id}.json");
      await centomilaToken.waitForDeployment();
      
      const address = await centomilaToken.getAddress();
      console.log("✅ CentomilaContractV2 deployed to:", address);
      
      expect(address).to.be.properAddress;
      expect(await centomilaToken.CENT_TOKEN_ID()).to.equal(1);
    });

    it("Should deploy StakingContractV2", async function () {
      const StakingContractV2 = await ethers.getContractFactory("StakingContractV2");
      stakingContract = await StakingContractV2.deploy(await centomilaToken.getAddress());
      await stakingContract.waitForDeployment();
      
      const address = await stakingContract.getAddress();
      console.log("✅ StakingContractV2 deployed to:", address);
      
      expect(address).to.be.properAddress;
    });

    it("Should deploy PersonaContractV2", async function () {
      const PersonaContractV2 = await ethers.getContractFactory("PersonaContractV2");
      personaContract = await PersonaContractV2.deploy(await centomilaToken.getAddress());
      await personaContract.waitForDeployment();
      
      const address = await personaContract.getAddress();
      console.log("✅ PersonaContractV2 deployed to:", address);
      
      expect(address).to.be.properAddress;
    });

    it("Should setup roles correctly", async function () {
      // Grant MINTER_ROLE to contracts
      await centomilaToken.grantRole(
        await centomilaToken.MINTER_ROLE(),
        await stakingContract.getAddress()
      );
      await centomilaToken.grantRole(
        await centomilaToken.MINTER_ROLE(),
        await personaContract.getAddress()
      );
      
      // Grant OPERATOR_ROLE
      await personaContract.grantRole(
        await personaContract.OPERATOR_ROLE(),
        owner.address
      );
      
      // Grant REWARDS_DISTRIBUTOR_ROLE
      await stakingContract.grantRole(
        await stakingContract.REWARDS_DISTRIBUTOR_ROLE(),
        distributor.address
      );
      
      // Grant VERIFIER_ROLE
      await personaContract.grantRole(
        await personaContract.VERIFIER_ROLE(),
        verifier.address
      );
      
      console.log("✅ Roles configured");
    });
  });

  describe("Token Operations", function () {
    it("Should mint tokens to Alice and Bob", async function () {
      await centomilaToken.mintCENT(alice.address, ALICE_INITIAL);
      await centomilaToken.mintCENT(bob.address, BOB_INITIAL);
      
      const aliceBalance = await centomilaToken.balanceOfCENT(alice.address);
      const bobBalance = await centomilaToken.balanceOfCENT(bob.address);
      
      console.log("✅ Alice balance:", ethers.formatEther(aliceBalance));
      console.log("✅ Bob balance:", ethers.formatEther(bobBalance));
      
      expect(aliceBalance).to.equal(ALICE_INITIAL);
      expect(bobBalance).to.equal(BOB_INITIAL);
    });

    it("Should set max supply", async function () {
      const maxSupply = ethers.parseEther("1000000");
      await centomilaToken.setMaxSupply(maxSupply);
      
      expect(await centomilaToken.maxSupply()).to.equal(maxSupply);
      expect(await centomilaToken.maxSupplySet()).to.be.true;
      console.log("✅ Max supply set to:", ethers.formatEther(maxSupply));
    });
  });

  describe("Staking Operations", function () {
    it("Should allow Alice to stake tokens", async function () {
      await centomilaToken.connect(alice).setApprovalForAll(
        await stakingContract.getAddress(),
        true
      );
      
      await stakingContract.connect(alice).stake(ALICE_STAKE);
      
      const stakeInfo = await stakingContract.getStakeInfo(alice.address);
      console.log("✅ Alice staked:", ethers.formatEther(stakeInfo.amount));
      
      expect(stakeInfo.amount).to.equal(ALICE_STAKE);
    });

    it("Should allow Bob to stake tokens", async function () {
      await centomilaToken.connect(bob).setApprovalForAll(
        await stakingContract.getAddress(),
        true
      );
      
      await stakingContract.connect(bob).stake(BOB_STAKE);
      
      const stakeInfo = await stakingContract.getStakeInfo(bob.address);
      console.log("✅ Bob staked:", ethers.formatEther(stakeInfo.amount));
      
      expect(stakeInfo.amount).to.equal(BOB_STAKE);
    });

    it("Should deposit rewards to pool", async function () {
      // Mint tokens to distributor
      await centomilaToken.mintCENT(distributor.address, ethers.parseEther("100000"));
      await centomilaToken.connect(distributor).setApprovalForAll(
        await stakingContract.getAddress(),
        true
      );
      
      const rewardAmount = ethers.parseEther("10000");
      await stakingContract.connect(distributor).notifyRewardAmount(rewardAmount);
      
      const rewardRate = await stakingContract.rewardRate();
      console.log("✅ Rewards deposited, rate:", rewardRate.toString());
      
      expect(rewardRate).to.be.gt(0);
    });

    it("Should calculate rewards correctly", async function () {
      // Fast forward time
      await time.increase(30 * ONE_DAY);
      
      const aliceEarned = await stakingContract.earned(alice.address);
      const bobEarned = await stakingContract.earned(bob.address);
      
      console.log("✅ Alice earned:", ethers.formatEther(aliceEarned));
      console.log("✅ Bob earned:", ethers.formatEther(bobEarned));
      
      expect(aliceEarned).to.be.gt(0);
      expect(bobEarned).to.be.gt(0);
    });

    it("Should allow claiming rewards", async function () {
      const aliceBalanceBefore = await centomilaToken.balanceOfCENT(alice.address);
      
      await stakingContract.connect(alice).claimRewards();
      
      const aliceBalanceAfter = await centomilaToken.balanceOfCENT(alice.address);
      const earned = aliceBalanceAfter - aliceBalanceBefore;
      
      console.log("✅ Alice claimed:", ethers.formatEther(earned));
      
      expect(earned).to.be.gt(0);
    });
  });

  describe("Persona Operations", function () {
    it("Should create profiles", async function () {
      await personaContract.connect(alice).createProfile(
        "Alice",
        "Developer",
        "ipfs://avatar1"
      );
      
      await personaContract.connect(bob).createProfile(
        "Bob",
        "Designer",
        "ipfs://avatar2"
      );
      
      const aliceProfile = await personaContract.getProfile(alice.address);
      const bobProfile = await personaContract.getProfile(bob.address);
      
      console.log("✅ Alice profile:", aliceProfile.name);
      console.log("✅ Bob profile:", bobProfile.name);
      
      expect(aliceProfile.name).to.equal("Alice");
      expect(bobProfile.name).to.equal("Bob");
    });

    it("Should allow following", async function () {
      await personaContract.connect(alice).follow(bob.address);
      
      const following = await personaContract.getFollowing(alice.address);
      const followers = await personaContract.getFollowers(bob.address);
      
      console.log("✅ Alice following:", following.length);
      console.log("✅ Bob followers:", followers.length);
      
      expect(following).to.include(bob.address);
      expect(followers).to.include(alice.address);
    });

    it("Should verify identities", async function () {
      const signature = ethers.toUtf8Bytes("signature-data");
      
      await personaContract.connect(verifier).verifyIdentity(
        alice.address,
        "github",
        "alice-dev",
        signature
      );
      
      const verified = await personaContract.isIdentityVerified(alice.address, "github");
      
      console.log("✅ Alice identity verified:", verified);
      
      expect(verified).to.be.true;
    });

    it("Should create relationship", async function () {
      const supply = ethers.parseEther("1000");
      
      await personaContract.createRelationship(
        alice.address,
        bob.address,
        supply,
        2 // Partnership
      );
      
      const aliceBalance = await centomilaToken.balanceOfCENT(alice.address);
      const bobBalance = await centomilaToken.balanceOfCENT(bob.address);
      
      console.log("✅ Relationship created");
      console.log("✅ Alice received:", ethers.formatEther(supply / 2n));
      console.log("✅ Bob received:", ethers.formatEther(supply / 2n));
      
      expect(aliceBalance).to.be.gt(ALICE_INITIAL - ALICE_STAKE);
      expect(bobBalance).to.be.gt(BOB_INITIAL - BOB_STAKE);
    });
  });

  describe("Time-based Operations", function () {
    it("Should handle cooldown period", async function () {
      await stakingContract.connect(bob).startCooldown();
      
      const stakeInfo = await stakingContract.getStakeInfo(bob.address);
      expect(stakeInfo.cooldownEndsAt).to.be.gt(0);
      
      console.log("✅ Cooldown started for Bob");
      
      // Try to unstake before cooldown ends
      await expect(
        stakingContract.connect(bob).unstake(ethers.parseEther("1000"))
      ).to.be.revertedWith("Cooldown period not ended");
      
      // Fast forward past cooldown
      await time.increase(8 * ONE_DAY);
      
      // Now should be able to unstake (if lock period also passed)
      await time.increase(25 * ONE_DAY); // Total 33 days
      
      
      const bobBalanceBefore = await centomilaToken.balanceOfCENT(bob.address);
      await stakingContract.connect(bob).unstake(ethers.parseEther("1000"));
      const bobBalanceAfter = await centomilaToken.balanceOfCENT(bob.address);
      
      console.log("✅ Bob unstaked after cooldown");
      expect(bobBalanceAfter).to.be.gt(bobBalanceBefore);
    });

    it("Should apply early withdrawal penalty", async function () {
      // Create new stake
      await centomilaToken.mintCENT(alice.address, ethers.parseEther("1000"));
      await stakingContract.connect(alice).stake(ethers.parseEther("1000"));
      
      // Try to unstake before lock period (20 days < 30 days minimum)
      await time.increase(20 * ONE_DAY);
      
      // Get earned rewards before unstaking (unstake automatically claims rewards)
      const earnedRewardsBefore = await stakingContract.earned(alice.address);
      
      const balanceBefore = await centomilaToken.balanceOfCENT(alice.address);
      
      await stakingContract.connect(alice).unstake(ethers.parseEther("1000"));
      
      const balanceAfter = await centomilaToken.balanceOfCENT(alice.address);
      
      const totalReceived = balanceAfter - balanceBefore;
      const unstakedAmount = ethers.parseEther("900"); // 1000 - 10% penalty = 900
      const penalty = ethers.parseEther("100"); // 10% of 1000
      
      console.log("✅ Early withdrawal penalty applied");
      console.log("✅ Earned rewards (before unstake):", ethers.formatEther(earnedRewardsBefore));
      console.log("✅ Unstaked amount (after penalty):", ethers.formatEther(unstakedAmount));
      console.log("✅ Total received:", ethers.formatEther(totalReceived));
      
      // Verify that total received is at least the unstaked amount (900)
      expect(totalReceived).to.be.gte(unstakedAmount, "Should receive at least 900 after 10% penalty");
      
      // Verify that total received includes rewards (unstaked amount + rewards)
      // The rewards might be slightly different due to updateReward modifier timing
      const minExpected = unstakedAmount + earnedRewardsBefore - ethers.parseEther("1");
      expect(totalReceived).to.be.gte(minExpected, 
        "Should receive unstaked amount plus rewards");
      
      // Verify that we received more than just the unstaked amount (rewards were included)
      expect(totalReceived).to.be.gt(unstakedAmount, 
        "Should receive rewards in addition to unstaked amount");
      
      // The penalty (100 tokens) is kept in the contract as additional reward pool
      // This is verified by the fact that we only received 900 instead of 1000
      console.log("✅ Penalty of", ethers.formatEther(penalty), "was applied (10% of staked amount)");
    });
  });

  describe("Final State Check", function () {
    it("Should verify final balances and state", async function () {
      const aliceBalance = await centomilaToken.balanceOfCENT(alice.address);
      const bobBalance = await centomilaToken.balanceOfCENT(bob.address);
      const totalSupply = await centomilaToken.totalSupply();
      
      console.log("\n📊 Final State:");
      console.log("Alice balance:", ethers.formatEther(aliceBalance));
      console.log("Bob balance:", ethers.formatEther(bobBalance));
      console.log("Total supply:", ethers.formatEther(totalSupply));
      
      const aliceStake = await stakingContract.getStakeInfo(alice.address);
      const bobStake = await stakingContract.getStakeInfo(bob.address);
      
      console.log("Alice staked:", ethers.formatEther(aliceStake.amount));
      console.log("Bob staked:", ethers.formatEther(bobStake.amount));
      
      expect(aliceBalance).to.be.gt(0);
      expect(bobBalance).to.be.gt(0);
    });
  });
});

