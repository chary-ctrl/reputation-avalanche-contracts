# ✅ Avalanche Fuji Testnet Deployment - SUCCESS

## 🎉 Contracts Successfully Deployed

**Deployment Date:** 2025-12-08T11:54:59.815Z  
**Network:** Avalanche Fuji Testnet (Chain ID: 43113)  
**Deployer:** 0xD20F07a5963dD8eD983DCc516D50Ad1a3dF1D209

## 📋 Contract Addresses

### CentomilaContractV2 (ERC-1155 Token)
**Address:** `0x7049a887fcE38F3FFc6e61451F680784D9D4c598`  
**Transaction:** [View on Snowtrace](https://testnet.snowtrace.io/tx/0xfd599e9969dbe156523d4f759570c0bc2b11799b021a7c8685b7c74c78e9eb79)  
**Contract:** [View on Snowtrace](https://testnet.snowtrace.io/address/0x7049a887fcE38F3FFc6e61451F680784D9D4c598)

### StakingContractV2 (Staking & Rewards)
**Address:** `0x357C021Dd5387CE91cbe27B0E1B7eefACb7123b6`  
**Transaction:** [View on Snowtrace](https://testnet.snowtrace.io/tx/0x5b008013ea2dc5771f6d2b9b694c66b84809023387b86166f502e87e5e527d1c)  
**Contract:** [View on Snowtrace](https://testnet.snowtrace.io/address/0x357C021Dd5387CE91cbe27B0E1B7eefACb7123b6)

### PersonaContractV2 (Social Graph)
**Address:** `0xc1B5EB4f08c98A0b1D2A87e41F268a2434697C99`  
**Transaction:** [View on Snowtrace](https://testnet.snowtrace.io/tx/0x54880c5715e4a3e80e785290f817ff62eb79e8b7212aac42ae193c3aeab7b062)  
**Contract:** [View on Snowtrace](https://testnet.snowtrace.io/address/0xc1B5EB4f08c98A0b1D2A87e41F268a2434697C99)

## 🔐 Role Assignments

- **MINTER_ROLE** → StakingContractV2: `0x357C021Dd5387CE91cbe27B0E1B7eefACb7123b6`
- **MINTER_ROLE** → PersonaContractV2: `0xc1B5EB4f08c98A0b1D2A87e41F268a2434697C99`
- **OPERATOR_ROLE** → Deployer: `0xD20F07a5963dD8eD983DCc516D50Ad1a3dF1D209`

## 📊 Contract Configuration

- **Token ID:** 1 (CENT token)
- **Decimals:** 18
- **APY:** 5%
- **Min Lock Period:** 30 days
- **Cooldown Period:** 7 days
- **Early Withdrawal Penalty:** 10%
- **Metadata URI:** https://api.centomila.com/metadata/

## 🔗 Quick Links

- **Snowtrace Fuji:** https://testnet.snowtrace.io/
- **View All Contracts:** https://testnet.snowtrace.io/address/0x7049a887fcE38F3FFc6e61451F680784D9D4c598#code

## ✅ Deployment Status

- ✅ All 3 contracts deployed successfully
- ✅ Roles assigned correctly
- ✅ Addresses saved to `deployments.json`
- ✅ Contracts ready for interaction

## 🎯 Next Steps for Demo

1. **Verify Contracts on Snowtrace:**
   ```bash
   npx hardhat run scripts/verify-contracts.js --network fuji
   ```

2. **Interact with Contracts:**
   - Mint tokens using CentomilaContractV2
   - Stake tokens using StakingContractV2
   - Create profiles using PersonaContractV2

3. **Fund Test Accounts:**
   - Send testnet AVAX to Alice, Bob, Charlie accounts for testing
   - Use faucet: https://faucet.avax.network/

## 📝 Demo Scripts

View contract addresses:
```bash
node scripts/get-addresses.js fuji
```

Test basic functionality (requires funded accounts):
```bash
npx hardhat run scripts/test-deployed-contracts.js --network fuji
```

---

**✅ Deployment Complete - Ready for Demo!**

