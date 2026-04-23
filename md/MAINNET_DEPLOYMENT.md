# Mainnet Deployment Guide

This document provides comprehensive guidance for deploying the Centomila smart contracts to mainnet.

## 📊 Mainnet Contracts

The following contracts are deployed to mainnet:

1. **CentomilaContractV2** - ERC-1155 token contract (CENT token)
2. **StakingContractV2** - Staking and rewards distribution
3. **PersonaContractV2** - Social graph and relationship management

**Off-chain Components (not deployed):**
- ReputationRegistry - Handled off-chain
- FeedbackWeighting - Handled off-chain
- IdentityLinker - Handled off-chain
- StakeManager - Handled off-chain

## 🚀 Pre-Deployment Checklist

### Security
- [ ] Complete security audit
- [ ] Code review by multiple developers
- [ ] Test coverage > 90%
- [ ] Gas optimization review
- [ ] Reentrancy protection verified
- [ ] Access control verified
- [ ] Input validation verified

### Configuration
- [ ] Mainnet RPC endpoint configured
- [ ] Private keys secured (hardware wallet recommended)
- [ ] Multi-sig wallet setup for admin roles
- [ ] Deployment scripts tested on testnet
- [ ] Gas price estimation completed
- [ ] Contract addresses documented

### Testing
- [ ] All unit tests passing
- [ ] Integration tests passing
- [ ] Testnet deployment successful
- [ ] Testnet verification successful
- [ ] Load testing completed

## 📋 Deployment Order

**Note:** ReputationRegistry, FeedbackWeighting, and IdentityLinker are handled off-chain and are not deployed to mainnet.

### Phase 1: Core Token Contract
```bash
# Deploy CentomilaContractV2
npx hardhat run scripts/deploy-token-economy.js --network mainnet
```

**Configuration:**
- Set metadata URI (if needed in constructor)
- Deployer receives all initial roles

### Phase 2: Staking Contract
The deployment script automatically deploys StakingContractV2 after the token contract.

**Post-deployment:**
- Grant `MINTER_ROLE` to StakingContractV2 (handled by script)
- Configure reward duration (default: 365 days)

### Phase 3: Persona Contract
The deployment script automatically deploys PersonaContractV2 after the token contract.

**Post-deployment:**
- Grant `MINTER_ROLE` to PersonaContractV2 (handled by script)

### Phase 4: Configuration
1. Set max supply (if needed) - call `setMaxSupply()` on CentomilaContractV2
2. Configure reward duration - call `setRewardDuration()` on StakingContractV2
3. Set up initial reward pool - mint tokens and call `notifyRewardAmount()` on StakingContractV2

### Phase 5: Role Management
Grant roles to appropriate addresses:
- `OPERATOR_ROLE` → Operations team (for PersonaContractV2 and StakingContractV2)
- `VERIFIER_ROLE` → Identity verification team (for PersonaContractV2)
- `REWARDS_DISTRIBUTOR_ROLE` → Rewards distribution address (for StakingContractV2)
- `DEFAULT_ADMIN_ROLE` → Multi-sig wallet (for all contracts)

## 🔐 Security Best Practices

### Access Control
- Use multi-sig wallet for `DEFAULT_ADMIN_ROLE`
- Implement time-locks for critical functions
- Separate roles for different functions
- Regular role audits

### Contract Security
- All contracts use OpenZeppelin audited libraries
- Reentrancy guards on all external functions
- Input validation on all user inputs
- Emergency pause mechanism

### Operational Security
- Private keys stored in hardware wallets
- Multi-sig for admin operations
- Regular security audits
- Monitor contract events

## 📊 Contract Addresses

After deployment, document all contract addresses:

```
CentomilaContractV2:     0x...
StakingContractV2:       0x...
PersonaContractV2:       0x...
```

**Note:** ReputationRegistry, FeedbackWeighting, IdentityLinker, and StakeManager are handled off-chain and do not need to be deployed to mainnet.

## 🔍 Verification

Verify all contracts on Etherscan:
```bash
npx hardhat verify --network mainnet <CONTRACT_ADDRESS> <CONSTRUCTOR_ARGS>
```

## 📈 Post-Deployment

### Monitoring
- Set up event monitoring
- Track contract interactions
- Monitor gas usage
- Watch for unusual activity

### Initial Setup
1. Fund reward pool
2. Configure initial parameters
3. Test critical functions
4. Verify role assignments

### Documentation
- Document all contract addresses
- Record deployment transaction hashes
- Save constructor arguments
- Document role assignments

## 🛠️ Deployment Scripts

### Main Deployment Script
Use `scripts/deploy-token-economy.js` which deploys all three main contracts:

```bash
npx hardhat run scripts/deploy-token-economy.js --network mainnet
```

This script:
1. Deploys CentomilaContractV2
2. Deploys StakingContractV2 (with token address)
3. Deploys PersonaContractV2 (with token address)
4. Grants MINTER_ROLE to both StakingContractV2 and PersonaContractV2
5. Grants OPERATOR_ROLE to deployer for PersonaContractV2

### Manual Deployment (if needed)
```javascript
// Manual deployment example
const hre = require("hardhat");

async function main() {
  // Deploy CentomilaContractV2
  const CentomilaContractV2 = await hre.ethers.getContractFactory("CentomilaContractV2");
  const token = await CentomilaContractV2.deploy("https://api.centomila.com/metadata/");
  await token.waitForDeployment();
  console.log("CentomilaContractV2 deployed to:", await token.getAddress());

  // Deploy StakingContractV2
  const StakingContractV2 = await hre.ethers.getContractFactory("StakingContractV2");
  const staking = await StakingContractV2.deploy(await token.getAddress());
  await staking.waitForDeployment();
  console.log("StakingContractV2 deployed to:", await staking.getAddress());

  // Deploy PersonaContractV2
  const PersonaContractV2 = await hre.ethers.getContractFactory("PersonaContractV2");
  const persona = await PersonaContractV2.deploy(await token.getAddress());
  await persona.waitForDeployment();
  console.log("PersonaContractV2 deployed to:", await persona.getAddress());

  // Grant MINTER_ROLE
  const MINTER_ROLE = await token.MINTER_ROLE();
  await token.grantRole(MINTER_ROLE, await staking.getAddress());
  await token.grantRole(MINTER_ROLE, await persona.getAddress());
  console.log("MINTER_ROLE granted to StakingContractV2 and PersonaContractV2");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
```

## 📝 Important Notes

1. **Gas Estimation**: Estimate gas before deployment
2. **Nonce Management**: Track nonces carefully
3. **Transaction Confirmation**: Wait for confirmations
4. **Backup**: Save all deployment artifacts
5. **Testing**: Test on testnet first

## 🔗 Related Documentation

- [Architecture Documentation](./TECHNICAL_DOCUMENTATION.md)
- [Testing Guide](./TESTING_GUIDE.md)
- [Security Audit](./AUDIT_ANALYSIS.md)

## 📞 Support

For deployment issues or questions:
- Review the PlantUML diagrams in `DIAGRAMS.puml`
- Check contract documentation
- Review test files for usage examples

---

**⚠️ WARNING**: Mainnet deployment is irreversible. Ensure all checks are completed before proceeding.

