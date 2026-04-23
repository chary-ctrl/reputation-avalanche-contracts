# Centomila Token Economy Contracts

Smart contracts implementing the Centomila Token Economy as described in `sequence.md`.

## Contracts

### 1. CentomilaContract.sol
ERC-1155 token contract for CENT tokens.
- Token ID: 1 represents CENT token
- Decimals: 18
- Features: Minting, burning, role-based access control

### 2. StakingContract.sol
Staking system for CENT tokens.
- **APY**: 5% annual percentage yield
- **Minimum Lock Period**: 30 days
- Features: Stake, unstake, claim rewards, reward pool management

### 3. PersonaContract.sol
Creates shared Persona tokens between users.
- Features: Create persona tokens, 50/50 split between two users

## Test Scenarios

### Complete Life Cycle Test
`TokenEconomySequence.test.js` - Tests the complete 65-day sequence:
- Day 0: Initial token distribution
- Day 1: Alice stakes 5,000 CENT
- Day 2: Bob stakes 8,000 CENT
- Day 3: Create Persona token
- Day 15: Mid reward snapshot
- Day 32: Alice claims rewards
- Day 35: Bob partial unstake (3,000)
- Day 40: Alice burns 500 CENT
- Day 65: Final exit with reward claims and unstake

### Unit Tests
`CentomilaTokenEconomy.test.js` - Individual component tests:
- Token minting and burning
- Staking and unstaking
- Reward calculations
- Persona token creation
- Edge cases and security

## Local Node Setup

**Quick Start:**
```bash
# Terminal 1: Start local node
npm run node

# Terminal 2: Deploy contracts
npm run deploy:local

# Terminal 3: Run tests
npm run test:local
```

**Detailed Guides:**
- 📖 [LOCAL_NODE_GUIDE.md](./LOCAL_NODE_GUIDE.md) - Complete guide
- ⚡ [QUICK_START_LOCAL.md](./QUICK_START_LOCAL.md) - 5-minute setup

## Deployment

```bash
# Install dependencies
npm install

# Compile contracts
npx hardhat compile

# Run tests
npx hardhat test

# Deploy to local node
npm run deploy:local

# Deploy to network
npx hardhat run scripts/deploy-token-economy.js --network <network>
```

## Usage

### Initial Setup
1. Deploy all contracts
2. Grant MINTER_ROLE to StakingContract and PersonaContract
3. Grant OPERATOR_ROLE for PersonaContract
4. Fund reward pool via `depositRewards()`

### Staking
```javascript
// Approve tokens
await centomilaToken.setApprovalForAll(stakingContract.address, true);

// Stake tokens
await stakingContract.stake(ethers.parseEther("5000"));

// Claim rewards
await stakingContract.claimRewards();

// Unstake (after 30 days)
await stakingContract.unstake(ethers.parseEther("5000"));
```

### Persona Tokens
```javascript
// Create persona token (operator only)
await personaContract.createPersona(
  alice.address,
  bob.address,
  ethers.parseEther("1000")
);
```

## Reward Calculation

Rewards are calculated using:
```
rewards = (stakedAmount * APY * timeElapsed) / (100 * SECONDS_PER_YEAR)
```

Where:
- APY = 5%
- SECONDS_PER_YEAR = 365 days
- timeElapsed = seconds since last claim or stake

## Security Features

- ReentrancyGuard on all state-changing functions
- Access control with roles
- Minimum lock period enforcement
- Input validation
- Safe ERC1155 transfers

