# Centomila Token Economy - Technical Documentation

## Table of Contents
1. [System Overview](#system-overview)
2. [Architecture](#architecture)
3. [Core Contracts](#core-contracts)
4. [Contract Interactions](#contract-interactions)
5. [Key Flows](#key-flows)
6. [Security Features](#security-features)
7. [Access Control](#access-control)
8. [Token Economics](#token-economics)

---

## System Overview

The Centomila Token Economy is a comprehensive blockchain-based reputation and token system that combines:
- **ERC-1155 Token Standard**: Flexible token management (CENT tokens)
- **Staking Mechanism**: Reward-based staking with time-weighted calculations
- **Social Graph**: Lens Protocol-inspired relationship management
- **Reputation System**: On-chain reputation scoring with off-chain feedback

### Key Features
- ✅ **Audit-Level Security**: Built on OpenZeppelin audited contracts
- ✅ **Multi-Protocol Inspiration**: Synthetix (rewards), Aave (cooldown), Curve (time-weighting), Lens (social graph)
- ✅ **Gas Efficient**: Batch operations and optimized calculations
- ✅ **Flexible Access Control**: Role-based permissions
- ✅ **Emergency Controls**: Pausable contracts for security

---

## Architecture

### System Architecture Diagram

```plantuml
@startuml SystemArchitecture
!theme plain
skinparam backgroundColor #FFFFFF
skinparam componentStyle rectangle

package "Centomila Token Economy" {
    component [CentomilaContractV2] as Token <<ERC1155>>
    component [StakingContractV2] as Staking <<Staking>>
    component [PersonaContractV2] as Persona <<Social Graph>>
    component [ReputationRegistry] as Reputation <<Reputation>>
    
    component [FeedbackWeighting] as Feedback
    component [IdentityLinker] as Identity
    component [StakeManager] as StakeMgr
}

[Token] --> [Staking] : mints rewards
[Token] --> [Persona] : mints relationship tokens
[Staking] --> [Token] : holds staked tokens
[Persona] --> [Token] : creates relationships
[Reputation] --> [Feedback] : uses for scoring
[Reputation] --> [Identity] : links identities
[Reputation] --> [StakeMgr] : manages stakes

note right of [Token]
  ERC-1155 Token
  Token ID: 1 = CENT
  Decimals: 18
end note

note right of [Staking]
  Synthetix-style rewards
  Aave-style cooldown
  Curve-style time-weighting
end note

note right of [Persona]
  Lens-style follow graph
  ENS-style profiles
  CyberConnect verification
end note

@enduml
```

### Contract Inheritance Diagram

```plantuml
@startuml ContractInheritance
!theme plain
skinparam backgroundColor #FFFFFF

package "OpenZeppelin Contracts" {
    class ERC1155
    class AccessControl
    class ERC1155Burnable
    class ERC1155Pausable
    class ReentrancyGuard
    class ERC1155Holder
}

package "Centomila Contracts" {
    class CentomilaContractV2 {
        +mintCENT()
        +burnCENT()
        +setMaxSupply()
        +pause()
    }
    
    class StakingContractV2 {
        +stake()
        +unstake()
        +claimRewards()
        +notifyRewardAmount()
    }
    
    class PersonaContractV2 {
        +createProfile()
        +follow()
        +createRelationship()
        +verifyIdentity()
    }
}

CentomilaContractV2 --|> ERC1155
CentomilaContractV2 --|> AccessControl
CentomilaContractV2 --|> ERC1155Burnable
CentomilaContractV2 --|> ERC1155Pausable
CentomilaContractV2 --|> ReentrancyGuard

StakingContractV2 --|> ERC1155Holder
StakingContractV2 --|> AccessControl
StakingContractV2 --|> ReentrancyGuard

PersonaContractV2 --|> AccessControl
PersonaContractV2 --|> ReentrancyGuard

@enduml
```

---

## Core Contracts

### 1. CentomilaContractV2

**Purpose**: ERC-1155 token contract for CENT tokens

**Key Features**:
- Standard ERC-1155 implementation (OpenZeppelin)
- Maximum supply cap (set once)
- Pausable for emergency stops
- Batch operations for gas efficiency
- Burn tracking

**Key Functions**:
```solidity
// Minting
function mintCENT(address to, uint256 amount) external onlyRole(MINTER_ROLE)
function batchMint(address to, uint256[] tokenIds, uint256[] amounts) external

// Burning
function burnCENT(uint256 amount) external
function batchBurn(uint256[] tokenIds, uint256[] amounts) external

// Management
function setMaxSupply(uint256 _maxSupply) external onlyRole(DEFAULT_ADMIN_ROLE)
function pause() external onlyRole(PAUSER_ROLE)
function unpause() external onlyRole(PAUSER_ROLE)
```

**State Variables**:
- `totalSupply`: Current total supply
- `maxSupply`: Maximum supply cap (immutable after setting)
- `burnedAmounts`: Tracks burned tokens per ID
- `CENT_TOKEN_ID = 1`: Token ID for CENT tokens

---

### 2. StakingContractV2

**Purpose**: Staking system with reward distribution

**Design Patterns**:
- **Synthetix**: Reward per token calculation
- **Aave**: Cooldown period and early withdrawal penalty
- **Curve**: Time-weighted staking

**Key Features**:
- 5% APY reward rate
- 30-day minimum lock period
- 7-day cooldown period (optional)
- 10% early withdrawal penalty
- Time-weighted stake tracking

**Key Functions**:
```solidity
// Staking
function stake(uint256 amount) external
function unstake(uint256 amount) external
function startCooldown() external

// Rewards
function claimRewards() external
function earned(address account) public view returns (uint256)
function notifyRewardAmount(uint256 reward) external onlyRole(REWARDS_DISTRIBUTOR_ROLE)

// Information
function getStakeInfo(address user) external view returns (...)
```

**Reward Calculation**:
```
rewardPerToken = rewardPerTokenStored + 
    ((lastTimeRewardApplicable - lastUpdateTime) * rewardRate * PRECISION) / totalStaked

earned = (stakeAmount * (rewardPerToken - userRewardPerTokenPaid)) / PRECISION + rewards[user]
```

**State Variables**:
- `rewardRate`: Rewards per second
- `totalStaked`: Total amount staked
- `rewardPool`: Available rewards
- `stakes[address]`: User stake information

---

### 3. PersonaContractV2

**Purpose**: Social graph and relationship management

**Design Patterns**:
- **Lens Protocol**: Follow/unfollow graph
- **ENS**: Profile system
- **CyberConnect**: Identity verification

**Key Features**:
- User profiles (name, bio, avatar)
- Follow/unfollow mechanism
- Identity verification (multi-platform)
- Relationship creation with token distribution
- Reputation scoring per relationship

**Key Functions**:
```solidity
// Profiles
function createProfile(string name, string bio, string avatar) external
function getProfile(address user) external view returns (...)

// Social Graph
function follow(address followingUser) external
function unfollow(address followingUser) external
function getFollowing(address user) external view returns (address[])
function getFollowers(address user) external view returns (address[])

// Relationships
function createRelationship(address user1, address user2, uint256 totalSupply, RelationshipType) 
    external onlyRole(OPERATOR_ROLE)
function updateReputation(uint256 tokenId, uint256 newScore) external onlyRole(OPERATOR_ROLE)

// Identity
function verifyIdentity(address user, string platform, string platformId, bytes signature) 
    external onlyRole(VERIFIER_ROLE)
```

**Relationship Types**:
- `Follow`: One-way relationship
- `Mutual`: Two-way relationship
- `Partnership`: Shared token partnership (50/50 split)

---

### 4. ReputationRegistry

**Purpose**: On-chain reputation scoring

**Key Features**:
- Stores reputation scores (0-1e6 scale)
- Links to off-chain feedback (via hash)
- Integrates with identity and staking

**Key Functions**:
```solidity
function submitFeedbackHash(address toDid, bytes32 feedbackHash, uint256 stakeAmount) external
function updateReputation(address did, uint256 score) external onlyRole(OPERATOR_ROLE)
function getReputation(address did) external view returns (uint256)
```

---

## Contract Interactions

### Interaction Flow Diagram

```plantuml
@startuml ContractInteractions
!theme plain
skinparam backgroundColor #FFFFFF
skinparam sequenceArrowThickness 2

actor User
participant "CentomilaContractV2" as Token
participant "StakingContractV2" as Staking
participant "PersonaContractV2" as Persona
participant "ReputationRegistry" as Reputation

== Token Minting ==
User -> Token: mintCENT(user, amount)
Token -> Token: _mint(to, CENT_TOKEN_ID, amount)
Token --> User: CENTMinted event

== Staking Flow ==
User -> Token: setApprovalForAll(Staking, true)
User -> Staking: stake(amount)
Staking -> Token: safeTransferFrom(user, staking, CENT_TOKEN_ID, amount)
Staking -> Staking: updateReward(user)
Staking --> User: Staked event

== Relationship Creation ==
Persona -> Token: mintCENT(user1, halfSupply)
Persona -> Token: mintCENT(user2, halfSupply)
Token --> Persona: CENTMinted events
Persona --> User: RelationshipCreated event

== Reward Distribution ==
Staking -> Staking: notifyRewardAmount(reward)
Staking -> Token: safeTransferFrom(distributor, staking, CENT_TOKEN_ID, reward)
Staking -> Staking: update rewardRate
Staking --> User: RewardsDeposited event

User -> Staking: claimRewards()
Staking -> Staking: updateReward(user)
Staking -> Token: safeTransferFrom(staking, user, CENT_TOKEN_ID, reward)
Staking --> User: RewardsClaimed event

@enduml
```

### Token Flow Diagram

```plantuml
@startuml TokenFlow
!theme plain
skinparam backgroundColor #FFFFFF

package "Token Sources" {
    [Minting] as Mint
    [Rewards] as Rewards
    [Relationships] as Rel
}

package "Token Sinks" {
    [Staking Pool] as Stake
    [Burning] as Burn
    [User Wallets] as Wallet
}

[Mint] --> [Wallet] : Initial distribution
[Rewards] --> [Wallet] : Staking rewards
[Rel] --> [Wallet] : Relationship tokens

[Wallet] --> [Stake] : Staking
[Wallet] --> [Burn] : Burning
[Stake] --> [Wallet] : Unstaking

note right of [Stake]
  Tokens held in
  StakingContract
  for rewards
end note

note right of [Burn]
  Permanent removal
  from supply
end note

@enduml
```

---

## Key Flows

### 1. Staking Flow

```plantuml
@startuml StakingFlow
!theme plain
skinparam backgroundColor #FFFFFF
skinparam activityBackgroundColor #E8F4F8
skinparam activityBorderColor #2E86AB

start

:User approves tokens;
:User calls stake(amount);

partition "StakingContract" {
    :Check balance;
    :Transfer tokens to contract;
    :Update time-weighted stake;
    :Update reward calculations;
    :Emit Staked event;
}

:Tokens locked in contract;
:Rewards accumulate;

if (30 days passed?) then (yes)
    if (Cooldown started?) then (yes)
        if (Cooldown ended?) then (yes)
            :User can unstake;
        else (no)
            :Wait for cooldown;
        endif
    else (no)
        :User can unstake;
    endif
else (no)
    :Early withdrawal;
    :Apply 10% penalty;
endif

:User unstakes;
:Claim rewards automatically;
:Return tokens (minus penalty if early);

stop

@enduml
```

### 2. Relationship Creation Flow

```plantuml
@startuml RelationshipFlow
!theme plain
skinparam backgroundColor #FFFFFF
skinparam activityBackgroundColor #F8E8E8
skinparam activityBorderColor #A23B72

start

:Operator calls createRelationship(user1, user2, supply, type);

partition "Validation" {
    :Check addresses valid;
    :Check supply >= minimum;
    :Check supply is even;
    :Generate unique tokenId;
}

partition "Token Distribution" {
    :Calculate halfSupply = supply / 2;
    :Mint halfSupply to user1;
    :Mint halfSupply to user2;
}

partition "Relationship Creation" {
    :Create Relationship struct;
    :Set reputationScore = 0;
    :Check if both users verified;
    :Add to user profiles;
    :Update relationship counter;
}

:Emit RelationshipCreated event;

stop

@enduml
```

### 3. Reward Distribution Flow

```plantuml
@startuml RewardFlow
!theme plain
skinparam backgroundColor #FFFFFF
skinparam activityBackgroundColor #E8F8E8
skinparam activityBorderColor #2E7D32

start

:Rewards Distributor deposits rewards;

partition "Reward Calculation" {
    if (Period finished?) then (yes)
        :Set new rewardRate = reward / duration;
    else (no)
        :Calculate leftover rewards;
        :Update rewardRate = (reward + leftover) / duration;
    endif
    :Update periodFinish;
    :Update lastUpdateTime;
}

:Add to rewardPool;

:Users stake tokens;

loop Every second
    :Calculate rewardPerToken;
    :Update user rewards;
end

:User claims rewards;
:Transfer from rewardPool;
:Update lastClaimedAt;

stop

@enduml
```

### 4. Profile and Social Graph Flow

```plantuml
@startuml SocialFlow
!theme plain
skinparam backgroundColor #FFFFFF
skinparam activityBackgroundColor #FFF8E8
skinparam activityBorderColor #F57C00

start

:User creates profile;

partition "Profile Creation" {
    :Set name, bio, avatar;
    :Set createdAt timestamp;
    :Initialize relationships set;
    :Emit ProfileCreated event;
}

:User follows another user;

partition "Follow Action" {
    :Add to following[user] set;
    :Add to followers[target] set;
    :Emit Followed event;
}

:Verifier verifies identity;

partition "Identity Verification" {
    :Store platform, platformId, signature;
    :Set verified = true;
    :Update profile.verified;
    :Emit IdentityVerified event;
}

:Operator creates relationship;

partition "Relationship" {
    :Mint tokens to both users;
    :Create relationship record;
    :Link to both profiles;
    :Update reputation scores;
}

stop

@enduml
```

---

## Security Features

### Security Architecture

```plantuml
@startuml SecurityArchitecture
!theme plain
skinparam backgroundColor #FFFFFF

package "Security Layers" {
    component [Access Control] as AC
    component [Reentrancy Guard] as RG
    component [Pausable] as Pause
    component [Input Validation] as IV
    component [Supply Caps] as SC
}

package "Contracts" {
    [CentomilaContractV2] as Token
    [StakingContractV2] as Staking
    [PersonaContractV2] as Persona
}

Token --> AC : Role-based
Token --> RG : nonReentrant
Token --> Pause : Emergency stop
Token --> IV : Zero address checks
Token --> SC : Max supply

Staking --> AC : Role-based
Staking --> RG : nonReentrant
Staking --> IV : Amount validation

Persona --> AC : Role-based
Persona --> RG : nonReentrant
Persona --> IV : Address validation

note right of AC
  Roles:
  - DEFAULT_ADMIN_ROLE
  - MINTER_ROLE
  - BURNER_ROLE
  - PAUSER_ROLE
  - OPERATOR_ROLE
  - VERIFIER_ROLE
  - REWARDS_DISTRIBUTOR_ROLE
end note

@enduml
```

### Security Features

1. **Access Control**
   - Role-based permissions (OpenZeppelin AccessControl)
   - Separate roles for different operations
   - Admin can grant/revoke roles

2. **Reentrancy Protection**
   - `nonReentrant` modifier on all state-changing functions
   - Checks-Effects-Interactions pattern

3. **Pausable Contracts**
   - Emergency stop mechanism
   - Only PAUSER_ROLE can pause/unpause
   - Prevents operations during emergencies

4. **Input Validation**
   - Zero address checks
   - Amount validation (> 0)
   - Array length matching
   - Supply cap enforcement

5. **OpenZeppelin Audited Base**
   - All contracts inherit from audited OpenZeppelin contracts
   - ERC1155, AccessControl, ReentrancyGuard

---

## Access Control

### Role Hierarchy

```plantuml
@startuml RoleHierarchy
!theme plain
skinparam backgroundColor #FFFFFF

package "Roles" {
    [DEFAULT_ADMIN_ROLE] as Admin
    [MINTER_ROLE] as Minter
    [BURNER_ROLE] as Burner
    [PAUSER_ROLE] as Pauser
    [OPERATOR_ROLE] as Operator
    [VERIFIER_ROLE] as Verifier
    [REWARDS_DISTRIBUTOR_ROLE] as Distributor
}

package "Permissions" {
    [CentomilaContractV2] as Token
    [StakingContractV2] as Staking
    [PersonaContractV2] as Persona
}

Admin --> Token : Full control
Admin --> Staking : Full control
Admin --> Persona : Full control

Minter --> Token : mintCENT()
Burner --> Token : burnCENT()
Pauser --> Token : pause() / unpause()

Operator --> Persona : createRelationship()
Operator --> Persona : updateReputation()
Operator --> Staking : setRewardDuration()

Verifier --> Persona : verifyIdentity()

Distributor --> Staking : notifyRewardAmount()

note right of Admin
  Can grant/revoke
  all other roles
end note

@enduml
```

### Role Permissions Matrix

| Role | CentomilaContractV2 | StakingContractV2 | PersonaContractV2 |
|------|---------------------|-------------------|-------------------|
| **DEFAULT_ADMIN_ROLE** | Full control, grant roles | Full control, grant roles | Full control, grant roles |
| **MINTER_ROLE** | `mintCENT()`, `batchMint()` | - | - |
| **BURNER_ROLE** | `burnCENT()`, `batchBurn()` | - | - |
| **PAUSER_ROLE** | `pause()`, `unpause()` | - | - |
| **OPERATOR_ROLE** | - | `setRewardDuration()` | `createRelationship()`, `updateReputation()` |
| **VERIFIER_ROLE** | - | - | `verifyIdentity()` |
| **REWARDS_DISTRIBUTOR_ROLE** | - | `notifyRewardAmount()` | - |

---

## Token Economics

### Token Supply Model

```plantuml
@startuml TokenSupply
!theme plain
skinparam backgroundColor #FFFFFF

package "Token Supply" {
    [Initial Supply] as Initial
    [Minting] as Mint
    [Burning] as Burn
    [Max Supply Cap] as Max
}

Initial --> Mint : Can mint up to cap
Mint --> [Circulating Supply] : New tokens
[Circulating Supply] --> Burn : Permanent removal
Max --> Mint : Limits minting

note right of Max
  Set once by admin
  Immutable after setting
end note

note right of Burn
  Reduces total supply
  Tracked per token ID
end note

@enduml
```

### Staking Economics

**Parameters**:
- **APY**: 5% annual percentage yield
- **Minimum Lock Period**: 30 days
- **Cooldown Period**: 7 days (optional)
- **Early Withdrawal Penalty**: 10%

**Reward Calculation**:
```
Reward per token = rewardPerTokenStored + 
    ((timeElapsed * rewardRate * PRECISION) / totalStaked)

User rewards = (stakeAmount * (rewardPerToken - userRewardPerTokenPaid)) / PRECISION
```

**Time-Weighted Staking**:
```
weightedAmount += amount * timeElapsed
```

### Relationship Economics

**Token Distribution**:
- Relationships create tokens with 50/50 split
- Minimum supply: 100 tokens
- Supply must be even for equal split
- Both users receive `totalSupply / 2`

**Reputation Impact**:
- Reputation scores (0-100) per relationship
- User reputation = average of all relationship scores
- Verified relationships get higher weight

---

## Data Structures

### Key Data Structures

```plantuml
@startuml DataStructures
!theme plain
skinparam backgroundColor #FFFFFF

class Stake {
    +uint256 amount
    +uint256 stakedAt
    +uint256 lastClaimedAt
    +uint256 cooldownEndsAt
    +bool active
    +TimeWeightedStake timeWeighted
}

class TimeWeightedStake {
    +uint256 amount
    +uint256 weightedAmount
    +uint256 stakedAt
    +uint256 lastUpdated
}

class Profile {
    +address owner
    +string name
    +string bio
    +string avatar
    +uint256 createdAt
    +bool verified
    +uint256 reputationScore
    +EnumerableSet.UintSet relationships
}

class Relationship {
    +address user1
    +address user2
    +uint256 tokenId
    +uint256 totalSupply
    +uint256 user1Amount
    +uint256 user2Amount
    +uint256 createdAt
    +uint256 reputationScore
    +bool verified
    +RelationshipType relationshipType
}

class IdentityProof {
    +string platform
    +string platformId
    +bytes signature
    +uint256 verifiedAt
    +bool verified
}

Stake *-- TimeWeightedStake
Profile --> Relationship : contains
Profile --> IdentityProof : has

@enduml
```

---

## Event System

### Key Events

**CentomilaContractV2**:
- `CENTMinted(address indexed to, uint256 amount, uint256 newTotalSupply)`
- `CENTBurned(address indexed from, uint256 amount, uint256 newTotalSupply)`
- `MaxSupplySet(uint256 maxSupply)`
- `BatchMinted(address indexed to, uint256[] tokenIds, uint256[] amounts)`

**StakingContractV2**:
- `Staked(address indexed user, uint256 amount, uint256 timestamp)`
- `Unstaked(address indexed user, uint256 amount, uint256 timestamp, bool earlyWithdrawal)`
- `RewardsClaimed(address indexed user, uint256 amount, uint256 timestamp)`
- `RewardsDeposited(uint256 amount, uint256 newRewardRate)`
- `CooldownStarted(address indexed user, uint256 cooldownEndsAt)`

**PersonaContractV2**:
- `RelationshipCreated(uint256 indexed tokenId, address indexed user1, address indexed user2, RelationshipType, uint256 totalSupply)`
- `ProfileCreated(address indexed user, string name)`
- `ProfileUpdated(address indexed user, string name, string bio)`
- `IdentityVerified(address indexed user, string platform, string platformId)`
- `Followed(address indexed follower, address indexed following)`
- `ReputationUpdated(address indexed user, uint256 newScore)`

---

## Gas Optimization

### Optimization Strategies

1. **Batch Operations**
   - `batchMint()` and `batchBurn()` for multiple tokens
   - Reduces transaction count

2. **Storage Optimization**
   - Packed structs where possible
   - Use `EnumerableSet` for efficient set operations

3. **View Functions**
   - Separate view functions for read-only operations
   - No gas cost for view calls

4. **Event Optimization**
   - Indexed parameters for efficient filtering
   - Minimal data in events

---

## Deployment Architecture

### Deployment Flow

```plantuml
@startuml DeploymentFlow
!theme plain
skinparam backgroundColor #FFFFFF
skinparam activityBackgroundColor #E8F4F8
skinparam activityBorderColor #2E86AB

start

:Deploy CentomilaContractV2;
note right: Set metadata URI

:Deploy StakingContractV2;
note right: Pass CentomilaContractV2 address

:Deploy PersonaContractV2;
note right: Pass CentomilaContractV2 address

:Grant MINTER_ROLE to StakingContract;
:Grant MINTER_ROLE to PersonaContract;

:Grant OPERATOR_ROLE;
:Grant VERIFIER_ROLE;
:Grant REWARDS_DISTRIBUTOR_ROLE;

:Set max supply (optional);
:Fund reward pool;

stop

@enduml
```

---

## Testing & Verification

### Test Coverage

- ✅ Unit tests for each contract
- ✅ Integration tests for contract interactions
- ✅ Edge case testing
- ✅ Security testing (reentrancy, access control)
- ✅ Gas optimization verification

### Formal Verification

- Certora verification specs
- Slither static analysis
- Coverage reports

---

## Conclusion

The Centomila Token Economy provides a comprehensive, secure, and efficient system for:
- Token management with supply controls
- Staking with flexible reward mechanisms
- Social graph and relationship management
- Reputation scoring

All contracts are built on audited OpenZeppelin foundations with additional security measures and gas optimizations.

---

## Appendix

### Constants Reference

**CentomilaContractV2**:
- `CENT_TOKEN_ID = 1`
- `DECIMALS = 18`

**StakingContractV2**:
- `APY = 5` (5%)
- `MIN_LOCK_PERIOD = 30 days`
- `COOLDOWN_PERIOD = 7 days`
- `EARLY_WITHDRAWAL_PENALTY = 10` (10%)
- `SECONDS_PER_YEAR = 365 days`
- `PRECISION = 1e18`

**PersonaContractV2**:
- `MIN_RELATIONSHIP_SUPPLY = 100`

### External Dependencies

- OpenZeppelin Contracts v5.0.0
  - ERC1155
  - AccessControl
  - ReentrancyGuard
  - ERC1155Burnable
  - ERC1155Pausable

---

*Document Version: 1.0*  
*Last Updated: 2024*





EXECUTIVE_SUMMARY.md (Client-friendly)
Business-focused overview
System components explained simply
Key user flows
Security features
Use cases and competitive advantages
Suitable for client presentations
2. TECHNICAL_DOCUMENTATION.md (Technical deep-dive)
Technical specifications
PlantUML diagrams embedded
Contract architecture and inheritance
Security analysis
Access control matrix
Data structures
Gas optimization strategies
Deployment procedures
3. DIAGRAMS.puml (Standalone diagrams)
10 PlantUML diagrams covering:
System architecture
Contract inheritance
Interaction flows
User workflows (staking, relationships, rewards)
Security architecture
Role hierarchy
Data structures
Deployment flow
4. DOCUMENTATION_README.md (Navigation guide)
Guide to using the documentation
Instructions for rendering diagrams
Quick reference by topic
Customization guide
Key Features of the Documentation
Visual diagrams: PlantUML diagrams for architecture, flows, and relationships
Dual audience: Executive summary for business, technical docs for developers
Security focus: Security features and access control
Flow documentation: Step-by-step user flows
Complete coverage: All contracts, interactions, and economics
How to Use
For client presentations:
Use EXECUTIVE_SUMMARY.md
Render diagrams from DIAGRAMS.puml
For technical reviews:
Use TECHNICAL_DOCUMENTATION.md
Reference specific contract sections
To render diagrams:
Use online PlantUML tools
VS Code PlantUML extension
Command line tools
All documentation is ready for your tech review presentation. The diagrams can be rendered as images and included in presentations or PDFs.