const hre = require("hardhat");
const { getAccounts } = require("./get-accounts");

async function fundTestAccounts() {
  console.log("\n💰 Funding Test Accounts with AVAX\n");
  console.log("=".repeat(70));
  
  // Load accounts
  console.log("\n📋 Loading accounts from .env...");
  const accounts = await getAccounts();
  const main = accounts.deployer;
  
  if (!accounts.alice || !accounts.bob || !accounts.charlie || !accounts.distributor) {
    console.log("❌ Missing required test accounts in .env");
    return;
  }
  
  // Check main account balance
  const mainBalance = await hre.ethers.provider.getBalance(main.address);
  console.log(`\n💵 Main account balance: ${hre.ethers.formatEther(mainBalance)} AVAX`);
  
  if (mainBalance < hre.ethers.parseEther("0.1")) {
    console.log("⚠️  WARNING: Main account has low balance!");
    console.log("   Get more testnet AVAX from: https://faucet.avax.network/");
  }
  
  // Amount to send to each account (0.1 AVAX each)
  const amountPerAccount = hre.ethers.parseEther("0.1");
  const totalNeeded = amountPerAccount * 4n; // 4 accounts
  
  console.log(`\n📤 Sending ${hre.ethers.formatEther(amountPerAccount)} AVAX to each test account...`);
  console.log(`   Total needed: ${hre.ethers.formatEther(totalNeeded)} AVAX`);
  
  if (mainBalance < totalNeeded) {
    console.log(`\n❌ Insufficient balance. Need ${hre.ethers.formatEther(totalNeeded)} AVAX, have ${hre.ethers.formatEther(mainBalance)} AVAX`);
    return;
  }
  
  const accountsToFund = [
    { name: "Alice", account: accounts.alice },
    { name: "Bob", account: accounts.bob },
    { name: "Charlie", account: accounts.charlie },
    { name: "Distributor", account: accounts.distributor }
  ];
  
  console.log("\n" + "=".repeat(70));
  
  for (const { name, account } of accountsToFund) {
    try {
      // Check current balance
      const balanceBefore = await hre.ethers.provider.getBalance(account.address);
      
      // Send AVAX
      const tx = await main.sendTransaction({
        to: account.address,
        value: amountPerAccount
      });
      
      console.log(`\n📤 Sending to ${name} (${account.address})...`);
      console.log(`   Transaction: ${tx.hash}`);
      
      // Wait for confirmation
      const receipt = await tx.wait();
      console.log(`   ✅ Confirmed in block ${receipt.blockNumber}`);
      
      // Check new balance
      const balanceAfter = await hre.ethers.provider.getBalance(account.address);
      console.log(`   Balance: ${hre.ethers.formatEther(balanceBefore)} → ${hre.ethers.formatEther(balanceAfter)} AVAX`);
      
    } catch (error) {
      console.log(`   ❌ Error funding ${name}: ${error.message}`);
    }
  }
  
  // Final summary
  console.log("\n" + "=".repeat(70));
  console.log("📊 Final Balances:\n");
  
  const mainBalanceAfter = await hre.ethers.provider.getBalance(main.address);
  console.log(`Main Account: ${hre.ethers.formatEther(mainBalanceAfter)} AVAX`);
  
  for (const { name, account } of accountsToFund) {
    const balance = await hre.ethers.provider.getBalance(account.address);
    console.log(`${name.padEnd(12)}: ${hre.ethers.formatEther(balance)} AVAX`);
  }
  
  console.log("\n" + "=".repeat(70));
  console.log("✅ Test accounts funded! Ready to run test scenarios.");
  console.log("=".repeat(70));
}

// Get network from command line or use fuji
const networkName = process.argv[2] || "fuji";

console.log(`\n🌐 Network: ${networkName.toUpperCase()}`);

fundTestAccounts()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Error:", error.message);
    process.exit(1);
  });

