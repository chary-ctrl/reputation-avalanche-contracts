# Test Scenarios Script

Comprehensive test scenarios script that validates all contract functionality after deployment.

## 🎯 Usage

After deploying to testnet, run:

```bash
# Test on localhost
npx hardhat run scripts/test-scenarios.js --network localhost

# Test on Fuji testnet
npx hardhat run scripts/test-scenarios.js --network fuji

# Test on Avalanche mainnet
npx hardhat run scripts/test-scenarios.js --network avalanche

# Test on Sepolia testnet
npx hardhat run scripts/test-scenarios.js --network sepolia
```

## 📋 Test Scenarios

The script tests 12 comprehensive scenarios:

### 1. Initial Token Distribution
- Mints tokens to multiple users
- Verifies balances and total supply

### 2. Staking Flow
- Users stake tokens
- Verifies staking amounts and total staked

### 3. Reward Distribution
- Deposits rewards to staking contract
- Verifies reward pool and rate calculation

### 4. Profile Creation & Social Graph
- Creates user profiles
- Builds follow/unfollow relationships
- Verifies social graph connections

### 5. Relationship Creation
- Creates partnerships and mutual relationships
- Distributes relationship tokens
- Verifies relationship counts

### 6. Reward Claiming
- Accumulates rewards over time
- Users claim their earned rewards
- Verifies reward distribution

### 7. Cooldown & Unstaking
- Starts cooldown period
- Waits for cooldown to complete
- Unstakes tokens successfully

### 8. Early Withdrawal Penalty
- Stakes tokens
- Attempts early withdrawal
- Verifies 10% penalty is applied

### 9. Reputation Updates
- Updates relationship reputation scores
- Verifies profile reputation calculations

### 10. Batch Operations
- Batch mints multiple token types
- Verifies batch operation efficiency

### 11. Token Burning
- Burns tokens
- Verifies supply reduction
- Tracks total burned amount

### 12. Identity Verification
- Verifies user identities
- Links external platform accounts
- Updates profile verification status

## 📊 Output

The script provides:
- ✅/❌ Status for each scenario
- Detailed logs of each operation
- Final summary with pass/fail counts
- Final contract state overview

## ⚠️ Notes

- On localhost/hardhat, the script can manipulate time for testing
- On testnet/mainnet, time-based scenarios will use actual block times
- Some scenarios may be skipped if prerequisites aren't met
- The script uses test accounts from Hardhat's default accounts

## 🔧 Prerequisites

Before running on testnet:
1. Deploy contracts using `deploy-token-economy.js`
2. Ensure test accounts have sufficient native tokens for gas
3. Ensure deployer has necessary roles

## 📈 Expected Results

All 12 scenarios should pass for a successful deployment:
- ✅ 12/12 scenarios passing = Contracts working correctly
- ⚠️ Any failures indicate issues that need investigation

