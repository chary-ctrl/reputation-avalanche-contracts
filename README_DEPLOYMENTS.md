# Contract Deployments

This directory contains deployment information and helper scripts for managing contract addresses across different networks.

## 📁 Files

- `deployments.json` - Centralized storage for all contract addresses across networks
- `scripts/get-addresses.js` - Display contract addresses for a specific network
- `scripts/test-deployed-contracts.js` - Test deployed contracts functionality
- `scripts/verify-contracts.js` - Verify contracts on block explorers

## 🚀 Usage

### View Contract Addresses

View addresses for a specific network:
```bash
node scripts/get-addresses.js localhost
node scripts/get-addresses.js fuji
node scripts/get-addresses.js avalanche
node scripts/get-addresses.js mainnet
```

View all networks:
```bash
node scripts/get-addresses.js
```

### Test Deployed Contracts

**Basic functionality test:**
```bash
npx hardhat run scripts/test-deployed-contracts.js --network localhost
npx hardhat run scripts/test-deployed-contracts.js --network fuji
npx hardhat run scripts/test-deployed-contracts.js --network avalanche
```

**Comprehensive scenarios test (recommended after testnet deployment):**
```bash
npx hardhat run scripts/test-scenarios.js --network localhost
npx hardhat run scripts/test-scenarios.js --network fuji
npx hardhat run scripts/test-scenarios.js --network avalanche
```

The scenarios script tests 12 comprehensive use cases including:
- Token distribution and staking
- Reward claiming and distribution
- Social graph and relationships
- Cooldown and unstaking flows
- Early withdrawal penalties
- Reputation updates
- Batch operations
- Identity verification

### Verify Contracts on Block Explorer

Verify contracts on Etherscan/Snowtrace:
```bash
npx hardhat run scripts/verify-contracts.js --network fuji
npx hardhat run scripts/verify-contracts.js --network avalanche
npx hardhat run scripts/verify-contracts.js --network mainnet
```

## 📋 Deployment Process

1. **Deploy contracts:**
   ```bash
   npx hardhat run scripts/deploy-token-economy.js --network <network>
   ```
   This automatically saves addresses to `deployments.json`.

2. **Verify deployment:**
   ```bash
   node scripts/get-addresses.js <network>
   ```

3. **Test contracts:**
   ```bash
   npx hardhat run scripts/test-deployed-contracts.js --network <network>
   ```

4. **Verify on block explorer:**
   ```bash
   npx hardhat run scripts/verify-contracts.js --network <network>
   ```

## 🌐 Networks

- **localhost** - Local Hardhat node (Chain ID: 1337)
- **fuji** - Avalanche Fuji Testnet (Chain ID: 43113)
- **avalanche** - Avalanche Mainnet (Chain ID: 43114)
- **sepolia** - Ethereum Sepolia Testnet (Chain ID: 11155111)
- **mainnet** - Ethereum Mainnet (Chain ID: 1)

## 📊 Contract Addresses Structure

```json
{
  "networks": {
    "<network>": {
      "chainId": <number>,
      "contracts": {
        "CentomilaContractV2": {
          "address": "0x...",
          "deployedAt": "ISO timestamp",
          "deployer": "0x...",
          "metadataURI": "https://...",
          "transactionHash": "0x..."
        },
        "StakingContractV2": {
          "address": "0x...",
          "deployedAt": "ISO timestamp",
          "deployer": "0x...",
          "tokenAddress": "0x...",
          "transactionHash": "0x..."
        },
        "PersonaContractV2": {
          "address": "0x...",
          "deployedAt": "ISO timestamp",
          "deployer": "0x...",
          "tokenAddress": "0x...",
          "transactionHash": "0x..."
        }
      },
      "roles": {
        "MINTER_ROLE": {
          "StakingContractV2": "0x...",
          "PersonaContractV2": "0x..."
        }
      }
    }
  }
}
```

## 🔐 Role Management

The deployment script automatically:
- Grants `MINTER_ROLE` to StakingContractV2 and PersonaContractV2
- Grants `OPERATOR_ROLE` to deployer for PersonaContractV2

For production, transfer admin roles to a multi-sig wallet.

## ✅ Testing Checklist

Before deploying to mainnet:

- [ ] Test on localhost
- [ ] Test on testnet (Fuji/Sepolia)
- [ ] Verify all contracts on block explorer
- [ ] Test all contract functions
- [ ] Verify role assignments
- [ ] Check gas costs
- [ ] Review security audit
- [ ] Set up monitoring

## 📝 Notes

- Contract addresses are automatically saved during deployment
- Always verify contracts on block explorers after deployment
- Keep `deployments.json` in version control for reference
- Use multi-sig wallets for admin roles in production

