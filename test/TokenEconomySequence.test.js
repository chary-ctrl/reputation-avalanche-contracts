const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

/**
 * Complete test scenario following the sequence.md diagram
 * Tests the full 65-day life cycle
 */
describe("Token Economy - Complete 65-Day Sequence", function () {
  let centomilaToken;
  let stakingContract;
  let personaContract;
  let owner;
  let alice;
  let bob;
  
  const ALICE_INITIAL = ethers.parseEther("10000");
  const BOB_INITIAL = ethers.parseEther("15000");
  const ALICE_STAKE = ethers.parseEther("5000");
  const BOB_STAKE = ethers.parseEther("8000");
  const BOB_PARTIAL_UNSTAKE = ethers.parseEther("3000");
  const ALICE_BURN = ethers.parseEther("500");
  const PERSONA_SUPPLY = ethers.parseEther("1000");
  
  const APY = 5;
  const SECONDS_PER_YEAR = 365 * 24 * 60 * 60;
  const ONE_DAY = 24 * 60 * 60; // 1 day in seconds

  beforeEach(async function () {
    [owner, alice, bob] = await ethers.getSigners();
    
    // Deploy contracts
    const CentomilaContract = await ethers.getContractFactory("CentomilaContract");
    centomilaToken = await CentomilaContract.deploy();
    await centomilaToken.waitForDeployment();
    
    const StakingContract = await ethers.getContractFactory("StakingContract");
    stakingContract = await StakingContract.deploy(await centomilaToken.getAddress());
    await stakingContract.waitForDeployment();
    
    const PersonaContract = await ethers.getContractFactory("PersonaContract");
    personaContract = await PersonaContract.deploy(await centomilaToken.getAddress());
    await personaContract.waitForDeployment();
    
    // Setup roles
    await centomilaToken.grantRole(await centomilaToken.MINTER_ROLE(), await stakingContract.getAddress());
    await centomilaToken.grantRole(await centomilaToken.MINTER_ROLE(), await personaContract.getAddress());
    await personaContract.grantRole(await personaContract.OPERATOR_ROLE(), owner.address);
    
    // Setup approvals
    await centomilaToken.connect(alice).setApprovalForAll(await stakingContract.getAddress(), true);
    await centomilaToken.connect(bob).setApprovalForAll(await stakingContract.getAddress(), true);
    
    // Fund reward pool
    await centomilaToken.mintCENT(owner.address, ethers.parseEther("10000"));
    await centomilaToken.connect(owner).setApprovalForAll(await stakingContract.getAddress(), true);
    await stakingContract.depositRewards(ethers.parseEther("10000"));
  });

  it("Should complete full 65-day sequence as per sequence.md", async function () {
    // ===== DAY 0 - Initial Token Distribution =====
    console.log("\n=== DAY 0: Initial Token Distribution ===");
    await centomilaToken.mintCENT(alice.address, ALICE_INITIAL);
    await centomilaToken.mintCENT(bob.address, BOB_INITIAL);
    
    expect(await centomilaToken.balanceOfCENT(alice.address)).to.equal(ALICE_INITIAL);
    expect(await centomilaToken.balanceOfCENT(bob.address)).to.equal(BOB_INITIAL);
    console.log("✓ Alice balance:", ethers.formatEther(await centomilaToken.balanceOfCENT(alice.address)));
    console.log("✓ Bob balance:", ethers.formatEther(await centomilaToken.balanceOfCENT(bob.address)));
    
    // ===== DAY 1 - Alice Stakes =====
    console.log("\n=== DAY 1: Alice Stakes 5,000 CENT ===");
    await stakingContract.connect(alice).stake(ALICE_STAKE);
    
    expect(await centomilaToken.balanceOfCENT(alice.address)).to.equal(ALICE_INITIAL - ALICE_STAKE);
    console.log("✓ Alice staked 5,000 CENT");
    console.log("✓ Alice remaining balance:", ethers.formatEther(await centomilaToken.balanceOfCENT(alice.address)));
    
    // ===== DAY 2 - Bob Stakes =====
    console.log("\n=== DAY 2: Bob Stakes 8,000 CENT ===");
    await time.increase(ONE_DAY);
    await stakingContract.connect(bob).stake(BOB_STAKE);
    
    expect(await centomilaToken.balanceOfCENT(bob.address)).to.equal(BOB_INITIAL - BOB_STAKE);
    console.log("✓ Bob staked 8,000 CENT");
    console.log("✓ Bob remaining balance:", ethers.formatEther(await centomilaToken.balanceOfCENT(bob.address)));
    
    // ===== DAY 3 - Create Persona Token =====
    console.log("\n=== DAY 3: Create Persona Token ===");
    await time.increase(ONE_DAY);
    await personaContract.createPersona(alice.address, bob.address, PERSONA_SUPPLY);
    
    const halfSupply = PERSONA_SUPPLY / 2n;
    expect(await centomilaToken.balanceOfCENT(alice.address)).to.equal(ALICE_INITIAL - ALICE_STAKE + halfSupply);
    expect(await centomilaToken.balanceOfCENT(bob.address)).to.equal(BOB_INITIAL - BOB_STAKE + halfSupply);
    console.log("✓ Persona token created (1,000 CENT total, 500 each)");
    console.log("✓ Alice balance:", ethers.formatEther(await centomilaToken.balanceOfCENT(alice.address)));
    console.log("✓ Bob balance:", ethers.formatEther(await centomilaToken.balanceOfCENT(bob.address)));
    
    // ===== DAY 15 - Mid Reward Snapshot =====
    console.log("\n=== DAY 15: Mid Reward Snapshot ===");
    await time.increase(12 * ONE_DAY); // Total 14 days for Alice, 13 for Bob
    
    const aliceStakeInfo15 = await stakingContract.getStakeInfo(alice.address);
    const bobStakeInfo15 = await stakingContract.getStakeInfo(bob.address);
    
    const aliceRewards15 = (ALICE_STAKE * BigInt(APY) * BigInt(14 * 24 * 60 * 60)) / (BigInt(100) * BigInt(SECONDS_PER_YEAR));
    const bobRewards15 = (BOB_STAKE * BigInt(APY) * BigInt(13 * 24 * 60 * 60)) / (BigInt(100) * BigInt(SECONDS_PER_YEAR));
    
    expect(aliceStakeInfo15.pendingRewards).to.be.closeTo(aliceRewards15, ethers.parseEther("0.1"));
    expect(bobStakeInfo15.pendingRewards).to.be.closeTo(bobRewards15, ethers.parseEther("0.1"));
    console.log("✓ Alice pending rewards:", ethers.formatEther(aliceStakeInfo15.pendingRewards));
    console.log("✓ Bob pending rewards:", ethers.formatEther(bobStakeInfo15.pendingRewards));
    
    // ===== DAY 32 - Alice Claims Rewards =====
    console.log("\n=== DAY 32: Alice Claims Rewards ===");
    await time.increase(17 * ONE_DAY); // Total 31 days for Alice
    
    const aliceBalanceBefore32 = await centomilaToken.balanceOfCENT(alice.address);
    await stakingContract.connect(alice).claimRewards();
    const aliceBalanceAfter32 = await centomilaToken.balanceOfCENT(alice.address);
    
    const aliceRewards32 = (ALICE_STAKE * BigInt(APY) * BigInt(31 * 24 * 60 * 60)) / (BigInt(100) * BigInt(SECONDS_PER_YEAR));
    expect(aliceBalanceAfter32 - aliceBalanceBefore32).to.be.closeTo(aliceRewards32, ethers.parseEther("0.1"));
    console.log("✓ Alice claimed rewards:", ethers.formatEther(aliceBalanceAfter32 - aliceBalanceBefore32));
    
    // ===== DAY 35 - Bob Partial Unstake =====
    console.log("\n=== DAY 35: Bob Unstakes 3,000 CENT ===");
    await time.increase(3 * ONE_DAY); // Total 33 days for Bob
    
    const bobBalanceBefore35 = await centomilaToken.balanceOfCENT(bob.address);
    await stakingContract.connect(bob).unstake(BOB_PARTIAL_UNSTAKE);
    const bobBalanceAfter35 = await centomilaToken.balanceOfCENT(bob.address);
    
    const bobRewards35 = (BOB_STAKE * BigInt(APY) * BigInt(33 * 24 * 60 * 60)) / (BigInt(100) * BigInt(SECONDS_PER_YEAR));
    expect(bobBalanceAfter35 - bobBalanceBefore35).to.be.closeTo(BOB_PARTIAL_UNSTAKE + bobRewards35, ethers.parseEther("0.1"));
    console.log("✓ Bob unstaked 3,000 CENT + rewards");
    console.log("✓ Bob received:", ethers.formatEther(bobBalanceAfter35 - bobBalanceBefore35));
    
    // ===== DAY 40 - Alice Burns 500 CENT =====
    console.log("\n=== DAY 40: Alice Burns 500 CENT ===");
    await time.increase(5 * ONE_DAY);
    
    const aliceBalanceBefore40 = await centomilaToken.balanceOfCENT(alice.address);
    const supplyBefore40 = await centomilaToken.totalSupply();
    await centomilaToken.connect(alice).burnCENT(ALICE_BURN);
    
    expect(await centomilaToken.balanceOfCENT(alice.address)).to.equal(aliceBalanceBefore40 - ALICE_BURN);
    expect(await centomilaToken.totalSupply()).to.equal(supplyBefore40 - ALICE_BURN);
    console.log("✓ Alice burned 500 CENT");
    console.log("✓ Alice balance:", ethers.formatEther(await centomilaToken.balanceOfCENT(alice.address)));
    
    // ===== DAY 65 - Final Exit =====
    console.log("\n=== DAY 65: Final Reward Claims & Unstake ===");
    await time.increase(25 * ONE_DAY); // Total 64 days for Alice, 63 for Bob (from original stake)
    
    // Alice claims and unstakes
    const aliceBalanceBefore65 = await centomilaToken.balanceOfCENT(alice.address);
    await stakingContract.connect(alice).claimRewards();
    await stakingContract.connect(alice).unstake(ALICE_STAKE);
    const aliceBalanceAfter65 = await centomilaToken.balanceOfCENT(alice.address);
    
    // Bob claims and unstakes remaining
    const bobRemainingStake = BOB_STAKE - BOB_PARTIAL_UNSTAKE;
    const bobBalanceBefore65 = await centomilaToken.balanceOfCENT(bob.address);
    await stakingContract.connect(bob).claimRewards();
    await stakingContract.connect(bob).unstake(bobRemainingStake);
    const bobBalanceAfter65 = await centomilaToken.balanceOfCENT(bob.address);
    
    console.log("✓ Alice final balance:", ethers.formatEther(aliceBalanceAfter65));
    console.log("✓ Bob final balance:", ethers.formatEther(bobBalanceAfter65));
    
    // ===== Final Summary =====
    console.log("\n=== Final Summary ===");
    const aliceNet = aliceBalanceAfter65 - ALICE_INITIAL;
    const bobNet = bobBalanceAfter65 - BOB_INITIAL;
    
    console.log("Alice net change:", ethers.formatEther(aliceNet));
    console.log("Bob net change:", ethers.formatEther(bobNet));
    console.log("Total supply:", ethers.formatEther(await centomilaToken.totalSupply()));
    
    // Verify final states
    const aliceStakeInfoFinal = await stakingContract.getStakeInfo(alice.address);
    const bobStakeInfoFinal = await stakingContract.getStakeInfo(bob.address);
    
    expect(aliceStakeInfoFinal.active).to.be.false;
    expect(bobStakeInfoFinal.active).to.be.false;
    expect(aliceStakeInfoFinal.amount).to.equal(0);
    expect(bobStakeInfoFinal.amount).to.equal(0);
    
    console.log("\n✓ All stakes cleared");
    console.log("✓ Sequence completed successfully!");
  });
});

