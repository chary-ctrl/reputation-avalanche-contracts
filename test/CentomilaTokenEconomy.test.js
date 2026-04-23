const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("Centomila Token Economy - Full Life Cycle (65 Days)", function () {
  let centomilaToken;
  let stakingContract;
  let personaContract;
  let owner;
  let alice;
  let bob;
  
  const ALICE_ADDRESS = "0x742d35Cc6634C0532925a3b8D4C9db96590c4C87";
  const BOB_ADDRESS = "0x8ba1f109551bD432803012645Hac136c22C177e9";
  
  const ALICE_INITIAL = ethers.parseEther("10000");
  const BOB_INITIAL = ethers.parseEther("15000");
  const ALICE_STAKE = ethers.parseEther("5000");
  const BOB_STAKE = ethers.parseEther("8000");
  const BOB_PARTIAL_UNSTAKE = ethers.parseEther("3000");
  const ALICE_BURN = ethers.parseEther("500");
  const PERSONA_SUPPLY = ethers.parseEther("1000");
  
  const APY = 5; // 5%
  const MIN_LOCK_PERIOD = 30 * 24 * 60 * 60; // 30 days in seconds
  const SECONDS_PER_YEAR = 365 * 24 * 60 * 60;
  const ONE_DAY = 24 * 60 * 60; // 1 day in seconds

  beforeEach(async function () {
    [owner, alice, bob] = await ethers.getSigners();
    
    // Deploy CentomilaContract
    const CentomilaContract = await ethers.getContractFactory("CentomilaContract");
    centomilaToken = await CentomilaContract.deploy();
    await centomilaToken.waitForDeployment();
    
    // Deploy StakingContract
    const StakingContract = await ethers.getContractFactory("StakingContract");
    stakingContract = await StakingContract.deploy(await centomilaToken.getAddress());
    await stakingContract.waitForDeployment();
    
    // Deploy PersonaContract
    const PersonaContract = await ethers.getContractFactory("PersonaContract");
    personaContract = await PersonaContract.deploy(await centomilaToken.getAddress());
    await personaContract.waitForDeployment();
    
    // Grant MINTER_ROLE to contracts
    await centomilaToken.grantRole(await centomilaToken.MINTER_ROLE(), await stakingContract.getAddress());
    await centomilaToken.grantRole(await centomilaToken.MINTER_ROLE(), await personaContract.getAddress());
    
    // Grant OPERATOR_ROLE
    await personaContract.grantRole(await personaContract.OPERATOR_ROLE(), owner.address);
  });

  describe("Day 0 - Initial Token Distribution", function () {
    it("Should mint 10,000 CENT to Alice", async function () {
      await centomilaToken.mintCENT(alice.address, ALICE_INITIAL);
      expect(await centomilaToken.balanceOfCENT(alice.address)).to.equal(ALICE_INITIAL);
    });

    it("Should mint 15,000 CENT to Bob", async function () {
      await centomilaToken.mintCENT(bob.address, BOB_INITIAL);
      expect(await centomilaToken.balanceOfCENT(bob.address)).to.equal(BOB_INITIAL);
    });

    it("Should have correct initial balances", async function () {
      await centomilaToken.mintCENT(alice.address, ALICE_INITIAL);
      await centomilaToken.mintCENT(bob.address, BOB_INITIAL);
      
      expect(await centomilaToken.balanceOfCENT(alice.address)).to.equal(ALICE_INITIAL);
      expect(await centomilaToken.balanceOfCENT(bob.address)).to.equal(BOB_INITIAL);
      expect(await centomilaToken.totalSupply()).to.equal(ALICE_INITIAL + BOB_INITIAL);
    });
  });

  describe("Day 1 - Alice Stakes", function () {
    beforeEach(async function () {
      await centomilaToken.mintCENT(alice.address, ALICE_INITIAL);
    });

    it("Should allow Alice to stake 5,000 CENT", async function () {
      await centomilaToken.connect(alice).setApprovalForAll(await stakingContract.getAddress(), true);
      await stakingContract.connect(alice).stake(ALICE_STAKE);
      
      expect(await centomilaToken.balanceOfCENT(alice.address)).to.equal(ALICE_INITIAL - ALICE_STAKE);
      expect(await centomilaToken.balanceOfCENT(await stakingContract.getAddress())).to.equal(ALICE_STAKE);
    });

    it("Should emit Staked event", async function () {
      await centomilaToken.connect(alice).setApprovalForAll(await stakingContract.getAddress(), true);
      await expect(stakingContract.connect(alice).stake(ALICE_STAKE))
        .to.emit(stakingContract, "Staked")
        .withArgs(alice.address, ALICE_STAKE, await time.latest());
    });
  });

  describe("Day 2 - Bob Stakes", function () {
    beforeEach(async function () {
      await centomilaToken.mintCENT(bob.address, BOB_INITIAL);
    });

    it("Should allow Bob to stake 8,000 CENT", async function () {
      await centomilaToken.connect(bob).setApprovalForAll(await stakingContract.getAddress(), true);
      await stakingContract.connect(bob).stake(BOB_STAKE);
      
      expect(await centomilaToken.balanceOfCENT(bob.address)).to.equal(BOB_INITIAL - BOB_STAKE);
      expect(await centomilaToken.balanceOfCENT(await stakingContract.getAddress())).to.equal(BOB_STAKE);
    });
  });

  describe("Day 3 - Create Persona Token", function () {
    beforeEach(async function () {
      await centomilaToken.mintCENT(alice.address, ALICE_INITIAL);
      await centomilaToken.mintCENT(bob.address, BOB_INITIAL);
    });

    it("Should create Persona token shared between Alice and Bob", async function () {
      await personaContract.createPersona(alice.address, bob.address, PERSONA_SUPPLY);
      
      const halfSupply = PERSONA_SUPPLY / 2n;
      expect(await centomilaToken.balanceOfCENT(alice.address)).to.equal(ALICE_INITIAL + halfSupply);
      expect(await centomilaToken.balanceOfCENT(bob.address)).to.equal(BOB_INITIAL + halfSupply);
    });

    it("Should emit PersonaTokenMinted event", async function () {
      await expect(personaContract.createPersona(alice.address, bob.address, PERSONA_SUPPLY))
        .to.emit(personaContract, "PersonaTokenMinted");
    });
  });

  describe("Day 15 - Mid Reward Snapshot", function () {
    beforeEach(async function () {
      await centomilaToken.mintCENT(alice.address, ALICE_INITIAL);
      await centomilaToken.mintCENT(bob.address, BOB_INITIAL);
      await centomilaToken.connect(alice).setApprovalForAll(await stakingContract.getAddress(), true);
      await centomilaToken.connect(bob).setApprovalForAll(await stakingContract.getAddress(), true);
      
      // Day 1: Alice stakes
      await stakingContract.connect(alice).stake(ALICE_STAKE);
      await time.increase(ONE_DAY);
      
      // Day 2: Bob stakes
      await stakingContract.connect(bob).stake(BOB_STAKE);
    });

    it("Should calculate correct rewards for Alice after 14 days", async function () {
      await time.increase(13 * ONE_DAY); // Total 14 days for Alice
      
      const stakeInfo = await stakingContract.getStakeInfo(alice.address);
      const expectedRewards = (ALICE_STAKE * BigInt(APY) * BigInt(14 * 24 * 60 * 60)) / (BigInt(100) * BigInt(SECONDS_PER_YEAR));
      
      expect(stakeInfo.pendingRewards).to.be.closeTo(expectedRewards, ethers.parseEther("0.01"));
    });

    it("Should calculate correct rewards for Bob after 13 days", async function () {
      await time.increase(12 * ONE_DAY); // Total 13 days for Bob
      
      const stakeInfo = await stakingContract.getStakeInfo(bob.address);
      const expectedRewards = (BOB_STAKE * BigInt(APY) * BigInt(13 * 24 * 60 * 60)) / (BigInt(100) * BigInt(SECONDS_PER_YEAR));
      
      expect(stakeInfo.pendingRewards).to.be.closeTo(expectedRewards, ethers.parseEther("0.01"));
    });
  });

  describe("Day 32 - Alice Claims Rewards", function () {
    beforeEach(async function () {
      await centomilaToken.mintCENT(alice.address, ALICE_INITIAL);
      await centomilaToken.connect(alice).setApprovalForAll(await stakingContract.getAddress(), true);
      await stakingContract.connect(alice).stake(ALICE_STAKE);
      
      // Deposit rewards to pool
      await centomilaToken.mintCENT(owner.address, ethers.parseEther("1000"));
      await centomilaToken.connect(owner).setApprovalForAll(await stakingContract.getAddress(), true);
      await stakingContract.depositRewards(ethers.parseEther("1000"));
    });

    it("Should allow Alice to claim rewards after 31 days", async function () {
      await time.increase(31 * ONE_DAY);
      
      const rewardsBefore = await centomilaToken.balanceOfCENT(alice.address);
      await stakingContract.connect(alice).claimRewards();
      const rewardsAfter = await centomilaToken.balanceOfCENT(alice.address);
      
      const expectedRewards = (ALICE_STAKE * BigInt(APY) * BigInt(31 * 24 * 60 * 60)) / (BigInt(100) * BigInt(SECONDS_PER_YEAR));
      
      expect(rewardsAfter - rewardsBefore).to.be.closeTo(expectedRewards, ethers.parseEther("0.01"));
    });

    it("Should emit RewardsClaimed event", async function () {
      await time.increase(31 * ONE_DAY);
      await expect(stakingContract.connect(alice).claimRewards())
        .to.emit(stakingContract, "RewardsClaimed");
    });
  });

  describe("Day 35 - Bob Partial Unstake", function () {
    beforeEach(async function () {
      await centomilaToken.mintCENT(bob.address, BOB_INITIAL);
      await centomilaToken.connect(bob).setApprovalForAll(await stakingContract.getAddress(), true);
      await stakingContract.connect(bob).stake(BOB_STAKE);
      
      // Deposit rewards to pool
      await centomilaToken.mintCENT(owner.address, ethers.parseEther("1000"));
      await centomilaToken.connect(owner).setApprovalForAll(await stakingContract.getAddress(), true);
      await stakingContract.depositRewards(ethers.parseEther("1000"));
      
      await time.increase(35 * ONE_DAY);
    });

    it("Should allow Bob to unstake 3,000 CENT and claim rewards", async function () {
      const balanceBefore = await centomilaToken.balanceOfCENT(bob.address);
      
      await stakingContract.connect(bob).unstake(BOB_PARTIAL_UNSTAKE);
      
      const balanceAfter = await centomilaToken.balanceOfCENT(bob.address);
      const stakeInfo = await stakingContract.getStakeInfo(bob.address);
      
      expect(balanceAfter - balanceBefore).to.be.gt(BOB_PARTIAL_UNSTAKE); // Includes rewards
      expect(stakeInfo.amount).to.equal(BOB_STAKE - BOB_PARTIAL_UNSTAKE);
    });

    it("Should emit Unstaked and RewardsClaimed events", async function () {
      await expect(stakingContract.connect(bob).unstake(BOB_PARTIAL_UNSTAKE))
        .to.emit(stakingContract, "Unstaked")
        .and.to.emit(stakingContract, "RewardsClaimed");
    });
  });

  describe("Day 40 - Alice Burns CENT", function () {
    beforeEach(async function () {
      await centomilaToken.mintCENT(alice.address, ALICE_INITIAL);
    });

    it("Should allow Alice to burn 500 CENT", async function () {
      const balanceBefore = await centomilaToken.balanceOfCENT(alice.address);
      const supplyBefore = await centomilaToken.totalSupply();
      
      await centomilaToken.connect(alice).burnCENT(ALICE_BURN);
      
      expect(await centomilaToken.balanceOfCENT(alice.address)).to.equal(balanceBefore - ALICE_BURN);
      expect(await centomilaToken.totalSupply()).to.equal(supplyBefore - ALICE_BURN);
    });

    it("Should emit CENTBurned event", async function () {
      await expect(centomilaToken.connect(alice).burnCENT(ALICE_BURN))
        .to.emit(centomilaToken, "CENTBurned")
        .withArgs(alice.address, ALICE_BURN);
    });
  });

  describe("Day 65 - Final Exit", function () {
    beforeEach(async function () {
      // Initial distribution
      await centomilaToken.mintCENT(alice.address, ALICE_INITIAL);
      await centomilaToken.mintCENT(bob.address, BOB_INITIAL);
      
      // Staking setup
      await centomilaToken.connect(alice).setApprovalForAll(await stakingContract.getAddress(), true);
      await centomilaToken.connect(bob).setApprovalForAll(await stakingContract.getAddress(), true);
      
      // Day 1: Alice stakes
      await stakingContract.connect(alice).stake(ALICE_STAKE);
      await time.increase(ONE_DAY);
      
      // Day 2: Bob stakes
      await stakingContract.connect(bob).stake(BOB_STAKE);
      
      // Deposit rewards to pool
      await centomilaToken.mintCENT(owner.address, ethers.parseEther("1000"));
      await centomilaToken.connect(owner).setApprovalForAll(await stakingContract.getAddress(), true);
      await stakingContract.depositRewards(ethers.parseEther("1000"));
      
      // Fast forward to day 65
      await time.increase(63 * ONE_DAY);
    });

    it("Should allow Alice to claim final rewards and unstake", async function () {
      const aliceBalanceBefore = await centomilaToken.balanceOfCENT(alice.address);
      
      // Claim rewards
      await stakingContract.connect(alice).claimRewards();
      
      // Unstake
      await stakingContract.connect(alice).unstake(ALICE_STAKE);
      
      const aliceBalanceAfter = await centomilaToken.balanceOfCENT(alice.address);
      const expectedRewards = (ALICE_STAKE * BigInt(APY) * BigInt(64 * 24 * 60 * 60)) / (BigInt(100) * BigInt(SECONDS_PER_YEAR));
      
      expect(aliceBalanceAfter - aliceBalanceBefore).to.be.closeTo(ALICE_STAKE + expectedRewards, ethers.parseEther("1"));
    });

    it("Should allow Bob to claim final rewards and unstake", async function () {
      const bobBalanceBefore = await centomilaToken.balanceOfCENT(bob.address);
      
      // Claim rewards
      await stakingContract.connect(bob).claimRewards();
      
      // Unstake remaining amount (after partial unstake on day 35)
      const remainingStake = BOB_STAKE - BOB_PARTIAL_UNSTAKE;
      await stakingContract.connect(bob).unstake(remainingStake);
      
      const bobBalanceAfter = await centomilaToken.balanceOfCENT(bob.address);
      
      expect(bobBalanceAfter).to.be.gt(bobBalanceBefore);
    });
  });

  describe("Edge Cases and Security", function () {
    it("Should prevent unstaking before minimum lock period", async function () {
      await centomilaToken.mintCENT(alice.address, ALICE_INITIAL);
      await centomilaToken.connect(alice).setApprovalForAll(await stakingContract.getAddress(), true);
      await stakingContract.connect(alice).stake(ALICE_STAKE);
      
      await time.increase(29 * ONE_DAY);
      
      await expect(stakingContract.connect(alice).unstake(ALICE_STAKE))
        .to.be.revertedWith("Minimum lock period not met");
    });

    it("Should prevent unstaking more than staked amount", async function () {
      await centomilaToken.mintCENT(alice.address, ALICE_INITIAL);
      await centomilaToken.connect(alice).setApprovalForAll(await stakingContract.getAddress(), true);
      await stakingContract.connect(alice).stake(ALICE_STAKE);
      
      await time.increase(31 * ONE_DAY);
      
      await expect(stakingContract.connect(alice).unstake(ALICE_STAKE + ethers.parseEther("1")))
        .to.be.revertedWith("Insufficient staked amount");
    });

    it("Should prevent claiming rewards without active stake", async function () {
      await expect(stakingContract.connect(alice).claimRewards())
        .to.be.revertedWith("No active stake");
    });
  });
});

