const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time, loadFixture } = require("@nomicfoundation/hardhat-network-helpers");

describe("StakingContractV2 - Comprehensive Tests", function () {
  const ONE_DAY = 24 * 60 * 60; // 1 day in seconds
  
  async function deployFixture() {
    const [owner, alice, bob, distributor] = await ethers.getSigners();
    
    const CentomilaContractV2 = await ethers.getContractFactory("CentomilaContractV2");
    const token = await CentomilaContractV2.deploy("https://api.example.com/token/{id}.json");
    await token.waitForDeployment();
    
    const StakingContractV2 = await ethers.getContractFactory("StakingContractV2");
    const staking = await StakingContractV2.deploy(await token.getAddress());
    await staking.waitForDeployment();
    
    // Grant roles
    await token.grantRole(await token.MINTER_ROLE(), await staking.getAddress());
    await staking.grantRole(await staking.REWARDS_DISTRIBUTOR_ROLE(), distributor.address);
    
    // Mint tokens
    await token.mintCENT(alice.address, ethers.parseEther("10000"));
    await token.mintCENT(bob.address, ethers.parseEther("10000"));
    await token.mintCENT(distributor.address, ethers.parseEther("100000"));
    
    // Approve
    await token.connect(alice).setApprovalForAll(await staking.getAddress(), true);
    await token.connect(bob).setApprovalForAll(await staking.getAddress(), true);
    await token.connect(distributor).setApprovalForAll(await staking.getAddress(), true);
    
    return { token, staking, owner, alice, bob, distributor };
  }

  describe("Deployment", function () {
    it("Should deploy with correct initial state", async function () {
      const { staking } = await loadFixture(deployFixture);
      
      expect(await staking.APY()).to.equal(5);
      expect(await staking.MIN_LOCK_PERIOD()).to.equal(30 * 24 * 60 * 60);
      expect(await staking.COOLDOWN_PERIOD()).to.equal(7 * 24 * 60 * 60);
      expect(await staking.EARLY_WITHDRAWAL_PENALTY()).to.equal(10);
    });
  });

  describe("Staking", function () {
    it("Should stake tokens correctly", async function () {
      const { token, staking, alice } = await loadFixture(deployFixture);
      
      const amount = ethers.parseEther("1000");
      await staking.connect(alice).stake(amount);
      
      const stakeInfo = await staking.getStakeInfo(alice.address);
      expect(stakeInfo.amount).to.equal(amount);
      expect(stakeInfo.canUnstake).to.be.false;
    });

    it("Should update time-weighted stake", async function () {
      const { staking, alice } = await loadFixture(deployFixture);
      
      const amount = ethers.parseEther("1000");
      await staking.connect(alice).stake(amount);
      
      await time.increase(10 * ONE_DAY);
      
      // Add more stake to trigger time-weighted update
      await staking.connect(alice).stake(ethers.parseEther("100"));
      
      const stakeInfo = await staking.getStakeInfo(alice.address);
      expect(stakeInfo.timeWeightedAmount).to.be.gt(0);
    });

    it("Should prevent staking zero amount", async function () {
      const { staking, alice } = await loadFixture(deployFixture);
      
      await expect(staking.connect(alice).stake(0))
        .to.be.revertedWith("Amount must be greater than 0");
    });

    it("Should prevent staking without approval", async function () {
      const { token, staking, alice } = await loadFixture(deployFixture);
      
      // Revoke approval
      await token.connect(alice).setApprovalForAll(await staking.getAddress(), false);
      
      await expect(staking.connect(alice).stake(ethers.parseEther("1000")))
        .to.be.revertedWithCustomError(token, "ERC1155MissingApprovalForAll");
    });
  });

  describe("Rewards - Synthetix Pattern", function () {
    it("Should calculate reward per token correctly", async function () {
      const { staking, alice, distributor } = await loadFixture(deployFixture);
      
      await staking.connect(alice).stake(ethers.parseEther("1000"));
      
      const reward = ethers.parseEther("100");
      await staking.connect(distributor).notifyRewardAmount(reward);
      
      await time.increase(ONE_DAY);
      
      const rewardPerToken = await staking.rewardPerToken();
      expect(rewardPerToken).to.be.gt(0);
    });

    it("Should calculate earned rewards correctly", async function () {
      const { staking, alice, distributor } = await loadFixture(deployFixture);
      
      await staking.connect(alice).stake(ethers.parseEther("1000"));
      
      const reward = ethers.parseEther("1000");
      await staking.connect(distributor).notifyRewardAmount(reward);
      
      await time.increase(30 * ONE_DAY);
      
      const earned = await staking.earned(alice.address);
      expect(earned).to.be.gt(0);
    });

    it("Should update reward period correctly", async function () {
      const { staking, distributor } = await loadFixture(deployFixture);
      
      const reward = ethers.parseEther("1000");
      await staking.connect(distributor).notifyRewardAmount(reward);
      
      const periodFinish = await staking.periodFinish();
      expect(periodFinish).to.be.gt(await time.latest());
    });
  });

  describe("Cooldown - Aave Pattern", function () {
    it("Should start cooldown correctly", async function () {
      const { staking, alice } = await loadFixture(deployFixture);
      
      await staking.connect(alice).stake(ethers.parseEther("1000"));
      await staking.connect(alice).startCooldown();
      
      const stakeInfo = await staking.getStakeInfo(alice.address);
      expect(stakeInfo.cooldownEndsAt).to.be.gt(0);
    });

    it("Should prevent unstaking before cooldown ends", async function () {
      const { staking, alice } = await loadFixture(deployFixture);
      
      await staking.connect(alice).stake(ethers.parseEther("1000"));
      await time.increase(31 * ONE_DAY);
      await staking.connect(alice).startCooldown();
      
      await expect(staking.connect(alice).unstake(ethers.parseEther("1000")))
        .to.be.revertedWith("Cooldown period not ended");
    });

    it("Should allow unstaking after cooldown ends", async function () {
      const { staking, alice } = await loadFixture(deployFixture);
      
      await staking.connect(alice).stake(ethers.parseEther("1000"));
      await time.increase(31 * ONE_DAY);
      await staking.connect(alice).startCooldown();
      await time.increase(8 * ONE_DAY);
      
      await expect(staking.connect(alice).unstake(ethers.parseEther("1000")))
        .to.not.be.reverted;
    });
  });

  describe("Early Withdrawal Penalty - Aave Pattern", function () {
    it("Should apply penalty for early withdrawal", async function () {
      const { token, staking, alice } = await loadFixture(deployFixture);
      
      const amount = ethers.parseEther("1000");
      await staking.connect(alice).stake(amount);
      await time.increase(20 * ONE_DAY); // Less than 30 days
      
      const balanceBefore = await token.balanceOfCENT(alice.address);
      await staking.connect(alice).unstake(amount);
      const balanceAfter = await token.balanceOfCENT(alice.address);
      
      const received = balanceAfter - balanceBefore;
      const expected = amount - (amount * 10n / 100n); // 10% penalty
      
      expect(received).to.be.closeTo(expected, ethers.parseEther("0.01"));
    });

    it("Should not apply penalty after lock period", async function () {
      const { token, staking, alice } = await loadFixture(deployFixture);
      
      const amount = ethers.parseEther("1000");
      await staking.connect(alice).stake(amount);
      await time.increase(31 * ONE_DAY);
      
      const balanceBefore = await token.balanceOfCENT(alice.address);
      await staking.connect(alice).unstake(amount);
      const balanceAfter = await token.balanceOfCENT(alice.address);
      
      expect(balanceAfter - balanceBefore).to.equal(amount);
    });
  });

  describe("Claiming Rewards", function () {
    it("Should claim rewards correctly", async function () {
      const { token, staking, alice, distributor } = await loadFixture(deployFixture);
      
      await staking.connect(alice).stake(ethers.parseEther("1000"));
      
      const reward = ethers.parseEther("1000");
      await staking.connect(distributor).notifyRewardAmount(reward);
      
      await time.increase(30 * ONE_DAY);
      
      const balanceBefore = await token.balanceOfCENT(alice.address);
      await staking.connect(alice).claimRewards();
      const balanceAfter = await token.balanceOfCENT(alice.address);
      
      expect(balanceAfter).to.be.gt(balanceBefore);
    });

    it("Should prevent claiming without active stake", async function () {
      const { staking, alice } = await loadFixture(deployFixture);
      
      await expect(staking.connect(alice).claimRewards())
        .to.be.revertedWith("No active stake");
    });
  });

  describe("Unstaking", function () {
    it("Should unstake correctly after lock period", async function () {
      const { token, staking, alice } = await loadFixture(deployFixture);
      
      const amount = ethers.parseEther("1000");
      await staking.connect(alice).stake(amount);
      await time.increase(31 * ONE_DAY);
      
      const balanceBefore = await token.balanceOfCENT(alice.address);
      await staking.connect(alice).unstake(amount);
      const balanceAfter = await token.balanceOfCENT(alice.address);
      
      expect(balanceAfter - balanceBefore).to.equal(amount);
    });

    it("Should prevent unstaking before lock period (early withdrawal with penalty)", async function () {
      const { staking, alice } = await loadFixture(deployFixture);
      
      await staking.connect(alice).stake(ethers.parseEther("1000"));
      await time.increase(29 * ONE_DAY);
      
      // Early withdrawal should work but with penalty
      await expect(staking.connect(alice).unstake(ethers.parseEther("1000")))
        .to.not.be.reverted;
    });

    it("Should allow partial unstaking", async function () {
      const { staking, alice } = await loadFixture(deployFixture);
      
      await staking.connect(alice).stake(ethers.parseEther("1000"));
      await time.increase(31 * ONE_DAY);
      
      await staking.connect(alice).unstake(ethers.parseEther("500"));
      
      const stakeInfo = await staking.getStakeInfo(alice.address);
      expect(stakeInfo.amount).to.equal(ethers.parseEther("500"));
    });
  });

  describe("Edge Cases", function () {
    it("Should handle zero total staked in reward calculation", async function () {
      const { staking } = await loadFixture(deployFixture);
      
      const rewardPerToken = await staking.rewardPerToken();
      expect(rewardPerToken).to.equal(0);
    });

    it("Should handle reward period extension", async function () {
      const { staking, distributor } = await loadFixture(deployFixture);
      
      const reward1 = ethers.parseEther("1000");
      await staking.connect(distributor).notifyRewardAmount(reward1);
      
      await time.increase(365 * ONE_DAY);
      
      const reward2 = ethers.parseEther("2000");
      await staking.connect(distributor).notifyRewardAmount(reward2);
      
      const periodFinish = await staking.periodFinish();
      expect(periodFinish).to.be.gt(await time.latest());
    });
  });
});

