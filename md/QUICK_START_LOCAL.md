# Quick Start: Local Node

## 5-Minute Setup

### 1. Start Local Node

**Terminal 1:**
```bash
cd contracts
npm install
npm run node
```

**Keep this terminal running!**

### 2. Deploy Contracts

**Terminal 2:**
```bash
cd contracts
npm run deploy:local
```

**Output:**
```
CentomilaContract: 0x5FbDB2315678afecb367f032d93F642f64180aa3
StakingContract: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
PersonaContract: 0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0
```

**Save these addresses!**

### 3. Test Contracts

```bash
npm run test:local
```

### 4. Interact with Contracts

```bash
npx hardhat console --network localhost
```

```javascript
const [deployer] = await ethers.getSigners();
const token = await ethers.getContractAt(
  "CentomilaContract",
  "0x5FbDB2315678afecb367f032d93F642f64180aa3"
);
const balance = await token.balanceOf(deployer.address, 1);
console.log("Balance:", balance.toString());
```

---

## Connect Crawler

```bash
export CONTRACT_ADDRESS="0x5FbDB2315678afecb367f032d93F642f64180aa3"
export AVALANCHE_RPC_URL="http://127.0.0.1:8545"
export AVALANCHE_CHAIN_ID=1337

cd ../crawler
source venv/bin/activate
python -m crawler.main
```

---

## Test Accounts

First account (deployer):
- Address: `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266`
- Private Key: `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`
- Balance: 10,000 ETH

All accounts shown when you start the node.

---

## Troubleshooting

**Port in use?**
```bash
lsof -i :8545
kill -9 <PID>
```

**Node not responding?**
- Check Terminal 1 is still running
- Restart: `Ctrl+C` then `npm run node`

**Contracts not deploying?**
```bash
npx hardhat clean
npx hardhat compile
npm run deploy:local
```

---

See `LOCAL_NODE_GUIDE.md` for detailed documentation.

