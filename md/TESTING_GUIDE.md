# Testing Guide - Local Node & Testnet

## Quick Start

### 1. Test on Local Hardhat Node

#### Option A: Manual (Recommended for development)

```bash
# Terminal 1: Start Hardhat node
npx hardhat node

# Terminal 2: Run tests
npm run test:local
# or
npx hardhat test test/local-node.test.js --network localhost
```

#### Option B: Automated Script

```bash
# This will start node, run tests, and cleanup
bash scripts/run-local-tests.sh
```

### 2. Deploy and Test on Local Node

```bash
# Deploy contracts and run tests
bash scripts/deploy-and-test-local.sh
```

### 3. Test on Testnet (Fuji)

```bash
# Set up .env file first:
# PRIVATE_KEY=your_private_key
# FUJI_RPC_URL=https://api.avax-test.network/ext/bc/C/rpc

npm run test:testnet
# or
bash scripts/test-testnet.sh
```

## Test Suites

### 1. Local Node Tests (`test/local-node.test.js`)
- Comprehensive integration tests
- Tests all contracts together
- Time-based operations
- Full token economy flow

**Run:**
```bash
npm run test:local
```

### 2. Integration Tests (`test/integration.test.js`)
- End-to-end flow testing
- All contracts working together
- Complete user journeys

**Run:**
```bash
npm run test:integration
```

### 3. V2 Contract Tests
- `test/CentomilaContractV2.test.js` - Token contract tests
- `test/StakingContractV2.test.js` - Staking contract tests
- `test/PersonaContractV2.test.js` - Persona contract tests

**Run:**
```bash
npm run test:v2
```

### 4. Token Economy Tests
- `test/TokenEconomySequence.test.js` - Full 65-day sequence
- `test/CentomilaTokenEconomy.test.js` - Unit tests

**Run:**
```bash
npx hardhat test test/TokenEconomySequence.test.js
```

## Available Commands

```bash
# Start local Hardhat node
npm run node
# or
npx hardhat node

# Run all tests
npm run test:all

# Run local node tests
npm run test:local

# Run integration tests
npm run test:integration

# Run V2 tests only
npm run test:v2

# Run with coverage
npm run test:coverage

# Deploy to local node
npm run deploy:local

# Test on testnet
npm run test:testnet
```

## Local Node Configuration

The Hardhat node is configured with:
- **Chain ID**: 1337
- **Accounts**: 20 accounts
- **Balance**: 10,000 ETH per account
- **Mining**: Auto (instant)

## Interacting with Local Node

### Using Hardhat Console

```bash
# Connect to local node
npx hardhat console --network localhost

# In console:
const [owner, alice] = await ethers.getSigners();
const Token = await ethers.getContractFactory("CentomilaContractV2");
const token = await Token.attach("0x..."); // Use deployed address
const balance = await token.balanceOfCENT(alice.address);
console.log("Balance:", ethers.formatEther(balance));
```

### Using Scripts

```bash
# Deploy contracts
npx hardhat run scripts/deploy-token-economy.js --network localhost

# Run any script
npx hardhat run scripts/your-script.js --network localhost
```

## Testnet Configuration

### Fuji Testnet

```javascript
// hardhat.config.js
fuji: {
  url: "https://api.avax-test.network/ext/bc/C/rpc",
  chainId: 43113,
  accounts: [process.env.PRIVATE_KEY]
}
```

### Getting Testnet AVAX

1. Visit: https://faucet.avax.network/
2. Request testnet AVAX
3. Use for gas fees

## Troubleshooting

### Node Not Starting
```bash
# Check if port 8545 is in use
lsof -i :8545

# Kill process if needed
kill -9 <PID>
```

### Tests Failing on Local Node
```bash
# Restart node
pkill -f "hardhat node"
npx hardhat node

# Clear cache
npx hardhat clean
npx hardhat compile
```

### Testnet Connection Issues
```bash
# Check RPC URL
curl https://api.avax-test.network/ext/bc/C/rpc

# Verify private key is set
echo $PRIVATE_KEY
```

## Test Coverage

Run coverage report:
```bash
npm run test:coverage
```

View coverage:
- Open `coverage/index.html` in browser
- Check coverage percentages
- Identify untested code paths

## Best Practices

1. **Always test locally first** before testnet
2. **Use fixtures** for test setup (loadFixture)
3. **Clean up** after tests (if needed)
4. **Use time helpers** for time-based tests
5. **Check gas usage** with gas reporter
6. **Run all test suites** before deployment

## Example Test Flow

```javascript
// 1. Deploy contracts
const token = await CentomilaContractV2.deploy(...);

// 2. Setup roles
await token.grantRole(MINTER_ROLE, staking.address);

// 3. Mint tokens
await token.mintCENT(alice.address, amount);

// 4. Test operations
await staking.connect(alice).stake(amount);

// 5. Fast forward time
await time.increase(30 days);

// 6. Verify results
const balance = await token.balanceOfCENT(alice.address);
expect(balance).to.equal(expected);
```

## Next Steps

1. Run local tests: `npm run test:local`
2. Check coverage: `npm run test:coverage`
3. Deploy to testnet: `npm run deploy:local` (then update addresses)
4. Run testnet tests: `npm run test:testnet`
5. Review results and fix any issues

