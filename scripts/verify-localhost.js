const hre = require("hardhat");
const { getAccounts } = require("./get-accounts");

async function main() {
  // Use accounts from .env or fallback to getSigners
  let deployer, alice, bob;
  try {
    const accounts = await getAccounts();
    deployer = accounts.deployer;
    alice = accounts.alice;
    bob = accounts.bob;
  } catch (error) {
    // Fallback to default signers if .env accounts not available
    [deployer, alice, bob] = await hre.ethers.getSigners();
  }
  
  console.log("Verifying contracts on localhost...\n");
  console.log("Deployer:", deployer.address);
  console.log("Alice:", alice.address);
  console.log("Bob:", bob.address);
  
  // Use the addresses from the deployment
  const tokenAddress = "0x9A676e781A523b5d0C0e43731313A708CB607508";
  const stakingAddress = "0x0B306BF915C4d645ff596e518fAf3F9669b97016";
  const personaAddress = "0x959922bE3CAee4b8Cd9a407cc3ac1C251C2007B1";
  
  const CentomilaContractV2 = await hre.ethers.getContractFactory("CentomilaContractV2");
  const StakingContractV2 = await hre.ethers.getContractFactory("StakingContractV2");
  const PersonaContractV2 = await hre.ethers.getContractFactory("PersonaContractV2");
  
  const token = CentomilaContractV2.attach(tokenAddress);
  const staking = StakingContractV2.attach(stakingAddress);
  const persona = PersonaContractV2.attach(personaAddress);
  
  console.log("\n=== Contract Verification ===\n");
  
  // 1. Token Contract
  console.log("1. CentomilaContractV2:");
  console.log("   - Token ID:", (await token.CENT_TOKEN_ID()).toString());
  console.log("   - Decimals:", (await token.DECIMALS()).toString());
  console.log("   - Total Supply:", hre.ethers.formatEther(await token.totalSupply()), "CENT");
  console.log("   - Max Supply Set:", await token.maxSupplySet());
  
  // 2. Mint some tokens
  console.log("\n2. Minting tokens to Alice:");
  const mintAmount = hre.ethers.parseEther("10000");
  const tx1 = await token.mintCENT(alice.address, mintAmount);
  await tx1.wait();
  console.log("   ✓ Minted", hre.ethers.formatEther(mintAmount), "CENT to Alice");
  console.log("   - Alice balance:", hre.ethers.formatEther(await token.balanceOfCENT(alice.address)), "CENT");
  console.log("   - Total Supply:", hre.ethers.formatEther(await token.totalSupply()), "CENT");
  
  // 3. Staking Contract
  console.log("\n3. StakingContractV2:");
  console.log("   - APY:", (await staking.APY()).toString(), "%");
  console.log("   - Min Lock Period:", (await staking.MIN_LOCK_PERIOD()).toString(), "seconds");
  console.log("   - Cooldown Period:", (await staking.COOLDOWN_PERIOD()).toString(), "seconds");
  console.log("   - Total Staked:", hre.ethers.formatEther(await staking.totalStaked()), "CENT");
  
  // 4. Stake tokens
  console.log("\n4. Alice staking tokens:");
  const stakeAmount = hre.ethers.parseEther("5000");
  await token.connect(alice).setApprovalForAll(stakingAddress, true);
  const tx2 = await staking.connect(alice).stake(stakeAmount);
  await tx2.wait();
  console.log("   ✓ Staked", hre.ethers.formatEther(stakeAmount), "CENT");
  
  const stakeInfo = await staking.getStakeInfo(alice.address);
  console.log("   - Staked Amount:", hre.ethers.formatEther(stakeInfo.amount), "CENT");
  console.log("   - Can Unstake:", stakeInfo.canUnstake);
  console.log("   - Pending Rewards:", hre.ethers.formatEther(stakeInfo.pendingRewards), "CENT");
  
  // 5. Persona Contract
  console.log("\n5. PersonaContractV2:");
  console.log("   - Min Relationship Supply:", (await persona.MIN_RELATIONSHIP_SUPPLY()).toString(), "wei");
  
  // 6. Create profiles
  console.log("\n6. Creating profiles:");
  await persona.connect(alice).createProfile("Alice", "Developer", "ipfs://alice-avatar");
  await persona.connect(bob).createProfile("Bob", "Designer", "ipfs://bob-avatar");
  console.log("   ✓ Alice profile created");
  console.log("   ✓ Bob profile created");
  
  const aliceProfile = await persona.getProfile(alice.address);
  const bobProfile = await persona.getProfile(bob.address);
  console.log("   - Alice:", aliceProfile.name, "-", aliceProfile.bio);
  console.log("   - Bob:", bobProfile.name, "-", bobProfile.bio);
  
  // 7. Follow
  console.log("\n7. Alice following Bob:");
  await persona.connect(alice).follow(bob.address);
  console.log("   ✓ Alice is now following Bob");
  
  const following = await persona.getFollowing(alice.address);
  const followers = await persona.getFollowers(bob.address);
  console.log("   - Alice following:", following.length, "users");
  console.log("   - Bob followers:", followers.length, "users");
  
  // 8. Create relationship
  console.log("\n8. Creating relationship:");
  const relationshipSupply = hre.ethers.parseEther("2000");
  const tx3 = await persona.connect(deployer).createRelationship(
    alice.address,
    bob.address,
    relationshipSupply,
    2 // Partnership
  );
  await tx3.wait();
  console.log("   ✓ Relationship created");
  
  const aliceBalance = await token.balanceOfCENT(alice.address);
  const bobBalance = await token.balanceOfCENT(bob.address);
  console.log("   - Alice balance:", hre.ethers.formatEther(aliceBalance), "CENT");
  console.log("   - Bob balance:", hre.ethers.formatEther(bobBalance), "CENT");
  
  // 9. Summary
  console.log("\n=== Verification Summary ===");
  console.log("✓ All contracts deployed and functional");
  console.log("✓ Token minting works");
  console.log("✓ Staking works");
  console.log("✓ Profile creation works");
  console.log("✓ Follow system works");
  console.log("✓ Relationship creation works");
  console.log("\n✅ Localhost testing complete! Ready for mainnet deployment.");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

