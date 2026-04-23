const { expect } = require("chai");
const { ethers, network } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

/**
 * Integration tests for full token economy flow
 * Tests all contracts working together
 */
describe("Full Integration Tests", function () {
  const ONE_DAY = 24 * 60 * 60; // 1 day in seconds
  let centomilaToken, stakingContract, personaContract;
  let owner, alice, bob, distributor, verifier;
  
  before(async function () {
    [owner, alice, bob, distributor, verifier] = await ethers.getSigners();
    
    // Deploy all contracts
    const CentomilaContractV2 = await ethers.getContractFactory("CentomilaContractV2");
    centomilaToken = await CentomilaContractV2.deploy("https://api.example.com/token/{id}.json");
    await centomilaToken.waitForDeployment();
    
    const StakingContractV2 = await ethers.getContractFactory("StakingContractV2");
    stakingContract = await StakingContractV2.deploy(await centomilaToken.getAddress());
    await stakingContract.waitForDeployment();
    
    const PersonaContractV2 = await ethers.getContractFactory("PersonaContractV2");
    personaContract = await PersonaContractV2.deploy(await centomilaToken.getAddress());
    await personaContract.waitForDeployment();
    
    // Setup roles
    await centomilaToken.grantRole(await centomilaToken.MINTER_ROLE(), await stakingContract.getAddress());
    await centomilaToken.grantRole(await centomilaToken.MINTER_ROLE(), await personaContract.getAddress());
    await personaContract.grantRole(await personaContract.OPERATOR_ROLE(), owner.address);
    await stakingContract.grantRole(await stakingContract.REWARDS_DISTRIBUTOR_ROLE(), distributor.address);
    await personaContract.grantRole(await personaContract.VERIFIER_ROLE(), verifier.address);
  });

  it("Should complete full token economy flow", async function () {
    console.log("\n=== Full Integration Test Flow ===\n");
    
    // 1. Mint tokens
    console.log("1. Minting tokens...");
    await centomilaToken.mintCENT(alice.address, ethers.parseEther("10000"));
    await centomilaToken.mintCENT(bob.address, ethers.parseEther("10000"));
    console.log("✅ Tokens minted");
    
    // 2. Create profiles
    console.log("\n2. Creating profiles...");
    await personaContract.connect(alice).createProfile("Alice", "Dev", "ipfs://1");
    await personaContract.connect(bob).createProfile("Bob", "Designer", "ipfs://2");
    console.log("✅ Profiles created");
    
    // 3. Verify identities
    console.log("\n3. Verifying identities...");
    await personaContract.connect(verifier).verifyIdentity(
      alice.address, "github", "alice", ethers.toUtf8Bytes("sig")
    );
    console.log("✅ Identities verified");
    
    // 4. Follow each other
    console.log("\n4. Following...");
    await personaContract.connect(alice).follow(bob.address);
    await personaContract.connect(bob).follow(alice.address);
    console.log("✅ Users following each other");
    
    // 5. Stake tokens
    console.log("\n5. Staking tokens...");
    await centomilaToken.connect(alice).setApprovalForAll(await stakingContract.getAddress(), true);
    await centomilaToken.connect(bob).setApprovalForAll(await stakingContract.getAddress(), true);
    
    await stakingContract.connect(alice).stake(ethers.parseEther("5000"));
    await stakingContract.connect(bob).stake(ethers.parseEther("5000"));
    console.log("✅ Tokens staked");
    
    // 6. Deposit rewards
    console.log("\n6. Depositing rewards...");
    await centomilaToken.mintCENT(distributor.address, ethers.parseEther("100000"));
    await centomilaToken.connect(distributor).setApprovalForAll(await stakingContract.getAddress(), true);
    await stakingContract.connect(distributor).notifyRewardAmount(ethers.parseEther("10000"));
    console.log("✅ Rewards deposited");
    
    // 7. Fast forward time
    console.log("\n7. Fast forwarding 30 days...");
    await time.increase(30 * ONE_DAY);
    console.log("✅ Time advanced");
    
    // 8. Claim rewards
    console.log("\n8. Claiming rewards...");
    const aliceBalanceBefore = await centomilaToken.balanceOfCENT(alice.address);
    await stakingContract.connect(alice).claimRewards();
    const aliceBalanceAfter = await centomilaToken.balanceOfCENT(alice.address);
    console.log("✅ Rewards claimed:", ethers.formatEther(aliceBalanceAfter - aliceBalanceBefore));
    
    // 9. Create relationship
    console.log("\n9. Creating relationship...");
    await personaContract.createRelationship(
      alice.address,
      bob.address,
      ethers.parseEther("1000"),
      2 // Partnership
    );
    console.log("✅ Relationship created");
    
    // 10. Verify final state
    console.log("\n10. Verifying final state...");
    const aliceFinalBalance = await centomilaToken.balanceOfCENT(alice.address);
    const bobFinalBalance = await centomilaToken.balanceOfCENT(bob.address);
    const aliceStake = await stakingContract.getStakeInfo(alice.address);
    const bobStake = await stakingContract.getStakeInfo(bob.address);
    
    console.log("Alice balance:", ethers.formatEther(aliceFinalBalance));
    console.log("Bob balance:", ethers.formatEther(bobFinalBalance));
    console.log("Alice staked:", ethers.formatEther(aliceStake.amount));
    console.log("Bob staked:", ethers.formatEther(bobStake.amount));
    
    expect(aliceFinalBalance).to.be.gt(0);
    expect(bobFinalBalance).to.be.gt(0);
    expect(aliceStake.amount).to.equal(ethers.parseEther("5000"));
    expect(bobStake.amount).to.equal(ethers.parseEther("5000"));
    
    console.log("\n✅ Full integration test passed!");
  });
});

