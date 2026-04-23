# Quick Start: Deploy to Fuji Testnet

## 🚀 Fast Deployment (3 Steps)

### 1. Get Testnet AVAX
Visit: https://faucet.avax.network/
Send AVAX to your deployer address

### 2. Deploy
```bash
npx hardhat run scripts/deploy-token-economy.js --network fuji
```

### 3. Test
```bash
# View addresses
node scripts/get-addresses.js fuji

# Run tests
npx hardhat run scripts/test-scenarios.js --network fuji
```

## ✅ Expected Results

- ✅ All 3 contracts deployed
- ✅ Addresses saved to deployments.json
- ✅ All 12 test scenarios passing

## 📋 Contract Addresses

After deployment, addresses are saved in `deployments.json`:
```bash
node scripts/get-addresses.js fuji
```

## 🔍 Verify on Snowtrace

View contracts at: https://testnet.snowtrace.io/

---

**That's it!** Your contracts are deployed and tested on Fuji testnet.

