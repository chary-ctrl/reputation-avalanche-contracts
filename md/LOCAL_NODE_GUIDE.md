# Running Smart Contracts on Local Hardhat Node

Complete guide to deploy and test smart contracts on a local Hardhat node.

## Quick Start

```bash
# 1. Start local node
npm run node

# 2. In another terminal, deploy contracts
npm run deploy:local

# 3. Test contracts
npm run test:local
```

---

## Step-by-Step Guide

### Step 1: Install Dependencies

```bash
cd contracts
npm install
```

### Step 2: Start Local Hardhat Node

**Terminal 1: Start the node**

```bash
npm run node
# or
npx hardhat node
```

**What happens:**
- ✅ Starts local blockchain at `http://127.0.0.1:8545`
- ✅ Creates 20 test accounts with 10,000 ETH each
- ✅ Chain ID: 1337
- ✅ Auto-mining enabled (instant transactions)

**Output:**
```
Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/

Accounts
========
Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 (10000 ETH)
Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80

Account #1: 0x70997970C51812dc3A010C7d01b50e0d17dc79C8 (10000 ETH)
Private Key: 0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d
...
```

**Keep this terminal running!**

### Step 3: Deploy Contracts

**Terminal 2: Deploy to local node**

#### Option A: Deploy Token Economy Contracts

```bash
npm run deploy:local
# or
npx hardhat run scripts/deploy-token-economy.js --network localhost
```

**Deploys:**
- `CentomilaContract` - ERC-1155 token
- `StakingContract` - Staking system
- `PersonaContract` - Persona token creation

#### Option B: Deploy Reputation Contracts

```bash
npx hardhat run scripts/deploy.js --network localhost
```

**Deploys:**
- `ReputationRegistry` - Main reputation contract
- `FeedbackWeighting` - Feedback weighting logic
- `IdentityLinker` - Identity linking
- `StakeManager` - Staking management

**Example Output:**
```
Deploying Centomila Token Economy with account: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
Account balance: 10000000000000000000000

1. Deploying CentomilaContract...
CentomilaContract deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3

2. Deploying StakingContract...
StakingContract deployed to: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512

3. Deploying PersonaContract...
PersonaContract deployed to: 0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0

=== Deployment Summary ===
CentomilaContract: 0x5FbDB2315678afecb367f032d93F642f64180aa3
StakingContract: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
PersonaContract: 0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0
```

**Save these addresses!** You'll need them for:
- Frontend configuration
- Crawler configuration
- Testing

### Step 4: Interact with Contracts

#### Option A: Hardhat Console

```bash
npx hardhat console --network localhost
```

**Example interactions:**
```javascript
// Get signers
const [deployer, alice, bob] = await ethers.getSigners();

// Get contract instance
const CentomilaContract = await ethers.getContractFactory("CentomilaContract");
const token = await CentomilaContract.attach("0x5FbDB2315678afecb367f032d93F642f64180aa3");

// Check balance
const balance = await token.balanceOf(deployer.address, 1);
console.log("Balance:", balance.toString());

// Mint tokens
const MINTER_ROLE = await token.MINTER_ROLE();
await token.grantRole(MINTER_ROLE, deployer.address);
await token.mint(deployer.address, 1, ethers.parseEther("1000"), "0x");
```

#### Option B: Write Test Scripts

Create `scripts/interact.js`:
```javascript
const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  
  // Get contract
  const token = await hre.ethers.getContractAt(
    "CentomilaContract",
    "0x5FbDB2315678afecb367f032d93F642f64180aa3"
  );
  
  // Interact
  const balance = await token.balanceOf(deployer.address, 1);
  console.log("Balance:", balance.toString());
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
```

Run:
```bash
npx hardhat run scripts/interact.js --network localhost
```

### Step 5: Run Tests

```bash
# Run all tests on localhost
npm run test:local

# Run specific test file
npx hardhat test test/local-node.test.js --network localhost

# Run all tests
npm test
```

---

## Automated Deployment Script

Use the provided script for one-command deployment and testing:

```bash
chmod +x scripts/deploy-and-test-local.sh
./scripts/deploy-and-test-local.sh
```

**What it does:**
1. Starts Hardhat node in background
2. Waits for node to be ready
3. Compiles contracts
4. Deploys contracts
5. Runs tests
6. Shows contract addresses

---

## Connect Crawler to Local Node

### Step 1: Get Contract Address

After deployment, note the contract address:
```
ReputationRegistry: 0x5FbDB2315678afecb367f032d93F642f64180aa3
```

### Step 2: Configure Crawler

```bash
export CONTRACT_ADDRESS="0x5FbDB2315678afecb367f032d93F642f64180aa3"
export AVALANCHE_RPC_URL="http://127.0.0.1:8545"
export AVALANCHE_CHAIN_ID=1337
```

### Step 3: Start Crawler

```bash
cd ../crawler
source venv/bin/activate
export DATABASE_URL="postgresql://reputation:reputation_pass@localhost:5432/reputation_db"
python -m crawler.main
```

**The crawler will:**
- ✅ Connect to local node
- ✅ Monitor contract events
- ✅ Store events in database

---

## Test Accounts

The local node creates 20 test accounts. Here are the first 5:

| Account | Address | Private Key |
|---------|---------|-------------|
| #0 | `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266` | `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80` |
| #1 | `0x70997970C51812dc3A010C7d01b50e0d17dc79C8` | `0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d` |
| #2 | `0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC` | `0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca869fc78c4088b909ee5b9` |
| #3 | `0x90F79bf6EB2c4f870365E785982E1f101E93b906` | `0x7c852118294e51e653712a81e05800f419141751be58f605c371e15141b007a6` |
| #4 | `0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65` | `0x47e179ec197488593b187f80a00eb0da91f1b9d0b13f8733569e203b4d4e2c4e` |

**Each account has 10,000 ETH for testing.**

---

## Common Operations

### Check Node Status

```bash
curl -X POST http://127.0.0.1:8545 \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}'
```

### Get Account Balance

```bash
curl -X POST http://127.0.0.1:8545 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc":"2.0",
    "method":"eth_getBalance",
    "params":["0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266", "latest"],
    "id":1
  }'
```

### Reset Node (Start Fresh)

```bash
# Stop node (Ctrl+C)
# Delete cache
rm -rf cache artifacts
# Start node again
npm run node
```

---

## Troubleshooting

### Port Already in Use

```bash
# Find process using port 8545
lsof -i :8545

# Kill process
kill -9 <PID>
```

### Contracts Not Deploying

1. **Check node is running:**
   ```bash
   curl http://127.0.0.1:8545
   ```

2. **Check account balance:**
   ```bash
   npx hardhat console --network localhost
   const [deployer] = await ethers.getSigners();
   console.log(await deployer.provider.getBalance(deployer.address));
   ```

3. **Recompile contracts:**
   ```bash
   npx hardhat clean
   npx hardhat compile
   ```

### Connection Refused

- Ensure Hardhat node is running
- Check URL: `http://127.0.0.1:8545`
- Verify network in `hardhat.config.js`

---

## Advanced: Custom Node Configuration

Edit `hardhat.config.js`:

```javascript
networks: {
  localhost: {
    url: "http://127.0.0.1:8545",
    chainId: 1337,
    accounts: {
      mnemonic: "your custom mnemonic here",
      count: 20,
      accountsBalance: "10000000000000000000000"
    }
  }
}
```

---

## Integration with Full Stack

### 1. Start Local Node
```bash
cd contracts
npm run node
```

### 2. Deploy Contracts
```bash
npm run deploy:local
# Save contract addresses
```

### 3. Configure Backend
```bash
# In backend/.env
CONTRACT_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
AVALANCHE_RPC_URL=http://127.0.0.1:8545
AVALANCHE_CHAIN_ID=1337
```

### 4. Configure Crawler
```bash
# In crawler/.env
CONTRACT_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
AVALANCHE_RPC_URL=http://127.0.0.1:8545
```

### 5. Start Services
```bash
# Backend
cd backend
uvicorn main:app --reload

# Crawler
cd crawler
python -m crawler.main

# Frontend
cd frontend
npm run dev
```

---

## Quick Reference

| Command | Description |
|---------|-------------|
| `npm run node` | Start local Hardhat node |
| `npm run deploy:local` | Deploy to localhost |
| `npm run test:local` | Test on localhost |
| `npx hardhat console --network localhost` | Interactive console |
| `npx hardhat compile` | Compile contracts |
| `npx hardhat clean` | Clean artifacts |

---

## Next Steps

1. ✅ Deploy contracts to local node
2. ✅ Test contract interactions
3. ✅ Connect crawler to local node
4. ✅ Test full integration
5. ✅ Deploy to testnet (Fuji) for production testing

---

## Summary

**Local node setup:**
1. `npm run node` - Start node
2. `npm run deploy:local` - Deploy contracts
3. Save contract addresses
4. Configure backend/crawler with addresses
5. Test full stack integration

**No external dependencies needed** - everything runs locally!

