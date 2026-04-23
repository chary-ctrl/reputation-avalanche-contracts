# Centomila Token Economy - Executive Summary

## Overview

The Centomila Token Economy is a blockchain-based reputation and token system that enables users to build social connections, earn rewards through staking, and establish verifiable identities. The system is built on Ethereum-compatible blockchains with enterprise-grade security and gas-efficient operations.

---

## System Components

### 1. CENT Token (CentomilaContractV2)
**What it is**: The native token of the ecosystem (ERC-1155 standard)

**Key Features**:
- ✅ Secure token management with supply caps
- ✅ Emergency pause functionality
- ✅ Efficient batch operations
- ✅ Burn tracking for transparency

**Use Cases**:
- Staking for rewards
- Relationship creation
- Platform transactions

---

### 2. Staking System (StakingContractV2)
**What it is**: A reward-based staking mechanism that incentivizes long-term token holding

**Key Features**:
- **5% Annual Yield**: Competitive APY for stakers
- **Time-Weighted Rewards**: Longer staking = better rewards
- **Flexible Withdrawal**: Cooldown system for planned exits
- **Early Withdrawal Protection**: 10% penalty discourages premature exits

**How it Works**:
1. Users stake CENT tokens
2. Tokens are locked for minimum 30 days
3. Rewards accumulate based on staked amount and time
4. Users can claim rewards anytime
5. Unstaking requires cooldown period (optional) or incurs penalty if early

**Benefits**:
- Encourages long-term commitment
- Provides passive income
- Reduces token volatility

---

### 3. Social Graph (PersonaContractV2)
**What it is**: A decentralized social network layer inspired by Lens Protocol, ENS, and CyberConnect

**Key Features**:
- **User Profiles**: Customizable profiles with name, bio, and avatar
- **Follow System**: Build social connections (like Twitter/Lens)
- **Identity Verification**: Multi-platform verification (GitHub, Twitter, etc.)
- **Relationships**: Create tokenized relationships between users
- **Reputation System**: On-chain reputation scores based on relationships

**How it Works**:
1. Users create profiles
2. Users can follow each other
3. Verified identities increase trust
4. Relationships can be created (with token distribution)
5. Reputation scores reflect relationship quality

**Benefits**:
- Builds trust through verification
- Creates social connections
- Enables reputation-based interactions

---

### 4. Reputation Registry
**What it is**: On-chain reputation scoring system

**Key Features**:
- Stores reputation scores (0-100 scale)
- Links to off-chain feedback
- Integrates with identity and staking systems

---

## System Architecture

### High-Level Flow

```
┌─────────────────┐
│   CENT Tokens   │
│   (ERC-1155)    │
└────────┬────────┘
         │
         ├─────────────────┬──────────────────┐
         │                 │                  │
         ▼                 ▼                  ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│   Staking    │  │   Persona   │  │ Reputation   │
│   System     │  │   Social    │  │  Registry   │
│              │  │    Graph    │  │             │
│ • 5% APY     │  │ • Profiles   │  │ • Scores    │
│ • Rewards    │  │ • Follow     │  │ • Feedback  │
│ • Locking    │  │ • Verify     │  │ • Identity  │
└──────────────┘  └──────────────┘  └──────────────┘
```

---

## Key User Flows

### Flow 1: User Onboarding
1. User receives CENT tokens
2. User creates profile
3. User verifies identity (optional but recommended)
4. User can now participate in ecosystem

### Flow 2: Staking for Rewards
1. User approves tokens for staking
2. User stakes tokens (minimum 30 days)
3. Rewards accumulate automatically
4. User claims rewards anytime
5. User unstakes after lock period (or with penalty)

### Flow 3: Building Relationships
1. User follows other users
2. Operator creates relationship between users
3. Both users receive tokens (50/50 split)
4. Relationship reputation can be updated
5. Reputation affects user's overall score

---

## Security Features

### Enterprise-Grade Security

✅ **OpenZeppelin Audited Contracts**
- All contracts built on audited OpenZeppelin libraries
- Industry-standard security practices

✅ **Access Control**
- Role-based permissions
- Separate roles for different operations
- Admin can manage access

✅ **Reentrancy Protection**
- All state-changing functions protected
- Prevents common attack vectors

✅ **Emergency Controls**
- Contracts can be paused in emergencies
- Only authorized roles can pause

✅ **Input Validation**
- All inputs validated
- Zero address checks
- Amount validation

---

## Token Economics

### Supply Model
- **Maximum Supply**: Set once by admin (immutable)
- **Minting**: Controlled by MINTER_ROLE
- **Burning**: Users can burn tokens (permanent removal)
- **Transparency**: All operations tracked on-chain

### Staking Economics
- **APY**: 5% annual percentage yield
- **Lock Period**: 30 days minimum
- **Cooldown**: 7 days (optional, for planned exits)
- **Penalty**: 10% for early withdrawal

### Relationship Economics
- **Minimum Supply**: 100 tokens per relationship
- **Distribution**: 50/50 split between users
- **Reputation Impact**: Affects user reputation scores

---

## Technical Highlights

### Gas Efficiency
- Batch operations for multiple tokens
- Optimized storage structures
- Efficient reward calculations

### Scalability
- ERC-1155 standard (supports multiple token types)
- Batch operations reduce transaction count
- View functions for read-only operations (no gas cost)

### Interoperability
- Standard ERC-1155 interface
- Compatible with all Ethereum wallets
- Works on any EVM-compatible chain

---

## Use Cases

### 1. Reputation-Based Platform
Users build reputation through verified relationships and can use reputation scores for:
- Trust-based transactions
- Access to premium features
- Community governance

### 2. Social Network with Token Rewards
Users can:
- Build social connections
- Earn tokens through relationships
- Stake tokens for passive income

### 3. Identity Verification System
- Multi-platform verification
- On-chain reputation tracking
- Trust building through verification

---

## Competitive Advantages

1. **Multi-Protocol Inspiration**
   - Synthetix-style rewards
   - Aave-style cooldown
   - Curve-style time-weighting
   - Lens-style social graph

2. **Security First**
   - Audited base contracts
   - Multiple security layers
   - Emergency controls

3. **Gas Efficient**
   - Optimized operations
   - Batch processing
   - Efficient calculations

4. **Flexible**
   - Multiple relationship types
   - Configurable parameters
   - Extensible architecture

---

## Deployment & Operations

### Deployment
1. Deploy token contract
2. Deploy staking contract
3. Deploy persona contract
4. Configure roles and permissions
5. Set maximum supply (optional)
6. Fund reward pool

### Ongoing Operations
- **Reward Distribution**: Distributors deposit rewards
- **Relationship Management**: Operators create relationships
- **Identity Verification**: Verifiers verify user identities
- **Administration**: Admins manage roles and settings

---

## Monitoring & Events

All operations emit on-chain events for:
- Token minting/burning
- Staking/unstaking
- Reward claims
- Relationship creation
- Profile updates
- Identity verification

These events enable:
- Real-time monitoring
- Analytics and reporting
- Frontend updates
- Compliance tracking

---

## Roadmap & Future Enhancements

### Potential Additions
- Governance token integration
- Multi-chain support
- Advanced reputation algorithms
- NFT integration for relationships
- DeFi protocol integrations

---

## Conclusion

The Centomila Token Economy provides a comprehensive, secure, and efficient system for building reputation-based applications with token incentives. The system combines proven DeFi mechanisms with social graph features to create a unique value proposition.

**Key Benefits**:
- ✅ Secure and audited
- ✅ Gas efficient
- ✅ Flexible and extensible
- ✅ User-friendly
- ✅ Transparent and verifiable

---

*For detailed technical documentation, see TECHNICAL_DOCUMENTATION.md*

