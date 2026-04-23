# Deploy to Avalanche Fuji Testnet

This guide walks you through deploying the Centomila contracts to Avalanche Fuji testnet.

## ✅ Pre-Deployment Checklist

All scripts tested successfully on localhost:
- ✅ Deployment script
- ✅ Get addresses script  
- ✅ Test deployed contracts script
- ✅ Test scenarios script (12/12 scenarios passing)

## 🔧 Prerequisites

1. **Get Fuji Testnet AVAX**
   - Visit: https://faucet.avax.network/
   - Request testnet AVAX to your deployer address
   - You'll need ~0.5 AVAX for deployment and testing

2. **Environment Setup**
   
   Create `.env` file in contracts directory with your accounts:
   ```bash
   # Main deployer (MUST have testnet AVAX)
   MAIN_PRIVATE_KEY=your_main_private_key_here
   MAIN_PUBLIC_KEY=your_main_public_address_here
   
   # Test accounts
   ALICE_PRIVATE_KEY=your_alice_private_key_here
   ALICE_PUBLIC_KEY=your_alice_public_address_here
   BOB_PRIVATE_KEY=your_bob_private_key_here
   BOB_PUBLIC_KEY=your_bob_public_address_here
   CHARLIE_PRIVATE_KEY=your_charlie_private_key_here
   CHARLIE_PUBLIC_KEY=your_charlie_public_address_here
   DIST_PRIVATE_KEY=your_distributor_private_key_here
   DIST_PUBLIC_KEY=your_distributor_public_address_here
   
   # Optional
   FUJI_RPC_URL=https://api.avax-test.network/ext/bc/C/rpc
   METADATA_URI=https://api.centomila.com/metadata/
   ```
   
   See `ENV_SETUP.md` for detailed setup instructions.

3. **Verify Network Configuration**
   Check `hardhat.config.js` has Fuji network configured:
   ```javascript
   fuji: {
     url: process.env.FUJI_RPC_URL || "https://api.avax-test.network/ext/bc/C/rpc",
     chainId: 43113,
     accounts: PRIVATE_KEY ? [PRIVATE_KEY] : [],
     gasPrice: 225000000000
   }
   ```

## 🚀 Deployment Steps

### Step 1: Deploy Contracts

```bash
npx hardhat run scripts/deploy-token-economy.js --network fuji
```

This will:
- Deploy CentomilaContractV2
- Deploy StakingContractV2
- Deploy PersonaContractV2
- Grant necessary roles
- Save addresses to `deployments.json`

**Expected output:**
```
Deploying Centomila Token Economy with account: 0x...
Account balance: ...

1. Deploying CentomilaContractV2...
CentomilaContractV2 deployed to: 0x...

2. Deploying StakingContractV2...
StakingContractV2 deployed to: 0x...

3. Deploying PersonaContractV2...
PersonaContractV2 deployed to: 0x...

✓ Deployment addresses saved to deployments.json
```

### Step 2: Verify Addresses

```bash
node scripts/get-addresses.js fuji
```

This displays all deployed contract addresses and role assignments.

### Step 3: Test Deployed Contracts

```bash
npx hardhat run scripts/test-deployed-contracts.js --network fuji
```

This runs basic functionality tests:
- Token minting
- Staking
- Profile creation
- Follow system

### Step 4: Run Comprehensive Scenarios

```bash
npx hardhat run scripts/test-scenarios.js --network fuji
```

This runs all 12 test scenarios:
1. Initial Token Distribution
2. Staking Flow
3. Reward Distribution
4. Profile Creation & Social Graph
5. Relationship Creation
6. Reward Claiming
7. Cooldown & Unstaking
8. Early Withdrawal Penalty
9. Reputation Updates
10. Batch Operations
11. Token Burning
12. Identity Verification

**Expected:** All 12 scenarios should pass ✅

### Step 5: Verify on Snowtrace

```bash
npx hardhat run scripts/verify-contracts.js --network fuji
```

This verifies contracts on Snowtrace (Avalanche's block explorer).

**Note:** You may need to wait a few minutes after deployment for verification to work.

## 📊 View Contracts on Snowtrace

After deployment, view your contracts at:
- Snowtrace Fuji: https://testnet.snowtrace.io/

Search by contract address from `deployments.json`:
```bash
node scripts/get-addresses.js fuji
```

## 🔐 Post-Deployment Tasks

1. **Verify Role Assignments**
   ```bash
   node scripts/get-addresses.js fuji
   ```
   Check that MINTER_ROLE and OPERATOR_ROLE are correctly assigned.

2. **Test Critical Functions**
   - Mint tokens
   - Stake tokens
   - Create profiles
   - Create relationships

3. **Monitor Contract Events**
   - Set up event monitoring
   - Track transactions
   - Monitor gas usage

## 🐛 Troubleshooting

### Issue: Insufficient Funds
**Solution:** Get more testnet AVAX from faucet

### Issue: Transaction Reverted
**Solution:** 
- Check gas price in hardhat.config.js
- Verify network RPC is accessible
- Check contract addresses are correct

### Issue: Verification Failed
**Solution:**
- Wait a few minutes after deployment
- Ensure constructor arguments are correct
- Try manual verification on Snowtrace

### Issue: Test Scenarios Failing
**Solution:**
- Ensure test accounts have sufficient AVAX
- Check that contracts are deployed correctly
- Verify role assignments

## 📝 Deployment Checklist

- [ ] Get Fuji testnet AVAX
- [ ] Set PRIVATE_KEY in .env
- [ ] Deploy contracts
- [ ] Verify addresses saved
- [ ] Run basic tests
- [ ] Run comprehensive scenarios
- [ ] Verify on Snowtrace
- [ ] Test critical functions
- [ ] Document contract addresses

## 🎯 Next Steps After Fuji Deployment

Once all tests pass on Fuji:
1. Review gas costs
2. Test with real users
3. Monitor contract performance
4. Prepare for mainnet deployment

## 📞 Support

If you encounter issues:
1. Check `deployments.json` for contract addresses
2. Review transaction hashes on Snowtrace
3. Check Hardhat console for detailed error messages
4. Verify network configuration

---

**Ready to deploy?** Run:
```bash
npx hardhat run scripts/deploy-token-economy.js --network fuji
```

