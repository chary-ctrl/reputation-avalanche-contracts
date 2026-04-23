# Quick Start - Testing on Local Node & Testnet

## Prerequisites

```bash
# Install dependencies
npm install

# Compile contracts
npx hardhat compile
```

## 🚀 Quick Test on Local Node

### Method 1: Two Terminal Windows (Recommended)

**Terminal 1 - Start Hardhat Node:**
```bash
npx hardhat node
```

You'll see output like:
```
Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/

Accounts
========
Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 (10000 ETH)
Account #1: 0x70997970C51812dc3A010C7d01b50e0d17dc79C8 (10000 ETH)
...
```

**Terminal 2 - Run Tests:**
```bash
# Run local node integration tests
npm run test:local

# Or run all tests
npm run test:all

# Or run specific test file
npx hardhat test test/local-node.test.js --network localhost
```

### Method 2: Automated Script

```bash
# This script starts node, runs tests, and cleans up
bash scripts/run-local-tests.sh
```

## 📋 Test Commands

```bash
# Start local Hardhat node
npm run node

# Run all tests (default network)
npm run test:all

# Run tests on local node
npm run test:local

# Run integration tests
npm run test:integration

# Run V2 contract tests
npm run test:v2

# Run with coverage
npm run test:coverage

# Deploy to local node
npm run deploy:local
```

## 🧪 Test Files

1. **`test/local-node.test.js`** - Comprehensive local node tests
   - Contract deployment
   - Token operations
   - Staking operations
   - Persona operations
   - Time-based operations

2. **`test/integration.test.js`** - Full integration flow
   - End-to-end testing
   - All contracts together

3. **`test/*V2.test.js`** - Individual contract tests
   - CentomilaContractV2
   - StakingContractV2
   - PersonaContractV2

## 🌐 Testing on Testnet (Fuji)

### Setup

1. Create `.env` file:
```bash
PRIVATE_KEY=your_private_key_here
FUJI_RPC_URL=https://api.avax-test.network/ext/bc/C/rpc
```

2. Get testnet AVAX from faucet:
   - Visit: https://faucet.avax.network/
   - Request testnet AVAX

3. Run tests:
```bash
npm run test:testnet
# or
bash scripts/test-testnet.sh
```

## 📊 Example Test Output

```
🚀 Starting Local Hardhat Node Tests
=====================================
✅ Hardhat node is already running

📦 Compiling contracts...
Compiled 15 Solidity files successfully

🧪 Running tests against local node...

  Local Node Integration Tests
    Contract Deployment
      ✅ Should deploy CentomilaContractV2
      ✅ Should deploy StakingContractV2
      ✅ Should deploy PersonaContractV2
      ✅ Should setup roles correctly
    Token Operations
      ✅ Should mint tokens to Alice and Bob
      ✅ Should set max supply
    Staking Operations
      ✅ Should allow Alice to stake tokens
      ✅ Should allow Bob to stake tokens
      ✅ Should deposit rewards to pool
      ✅ Should calculate rewards correctly
      ✅ Should allow claiming rewards
    Persona Operations
      ✅ Should create profiles
      ✅ Should allow following
      ✅ Should verify identities
      ✅ Should create relationship
    Time-based Operations
      ✅ Should handle cooldown period
      ✅ Should apply early withdrawal penalty
    Final State Check
      ✅ Should verify final balances and state

  15 passing (45s)
```

## 🔧 Troubleshooting

### Port 8545 Already in Use
```bash
# Find process using port
lsof -i :8545

# Kill process
kill -9 <PID>

# Or use different port in hardhat.config.js
```

### Tests Failing
```bash
# Clear cache and recompile
npx hardhat clean
npx hardhat compile

# Restart node
pkill -f "hardhat node"
npx hardhat node
```

### Node Not Responding
```bash
# Check if node is running
curl http://127.0.0.1:8545

# Restart node
npx hardhat node
```

## 📝 Interactive Testing

### Hardhat Console

```bash
# Connect to local node
npx hardhat console --network localhost

# In console:
const [owner, alice, bob] = await ethers.getSigners();
console.log("Owner:", owner.address);
console.log("Alice:", alice.address);

// Deploy contract
const Token = await ethers.getContractFactory("CentomilaContractV2");
const token = await Token.deploy("https://api.example.com/token/{id}.json");
await token.waitForDeployment();

// Interact
await token.mintCENT(alice.address, ethers.parseEther("1000"));
const balance = await token.balanceOfCENT(alice.address);
console.log("Balance:", ethers.formatEther(balance));
```

## 🎯 Next Steps

1. ✅ Install dependencies: `npm install`
2. ✅ Compile contracts: `npx hardhat compile`
3. ✅ Start node: `npx hardhat node` (Terminal 1)
4. ✅ Run tests: `npm run test:local` (Terminal 2)
5. ✅ Review results and fix any issues

## 📚 More Information

- See `TESTING_GUIDE.md` for detailed documentation
- See `CODE_REVIEW.md` for code review findings
- See `TEST_COVERAGE_REPORT.md` for coverage details

