// Certora Verification Specification for Centomila Token Economy
// This file contains formal verification rules

// Import contracts
import "../contracts/CentomilaContractV2.sol";
import "../contracts/StakingContractV2.sol";
import "../contracts/PersonaContractV2.sol";

// ============================================
// CentomilaContractV2 Invariants
// ============================================

rule totalSupplyInvariant {
    env e;
    uint256 minted = totalSupply(e);
    uint256 burned = sum(burnedAmounts);
    
    // Total supply should equal minted minus burned
    assert minted >= burned;
}

rule maxSupplyInvariant {
    env e;
    uint256 currentSupply = totalSupply(e);
    bool maxSet = maxSupplySet(e);
    uint256 max = maxSupply(e);
    
    // If max supply is set, current supply should not exceed it
    assert !maxSet || currentSupply <= max;
}

rule balanceInvariant {
    env e;
    address user;
    uint256 balance = balanceOf(e, user, CENT_TOKEN_ID);
    
    // Balance should be non-negative
    assert balance >= 0;
}

rule burnInvariant {
    env e;
    address user;
    uint256 balanceBefore = balanceOf(e, user, CENT_TOKEN_ID);
    uint256 supplyBefore = totalSupply(e);
    
    // After burn, balance and supply should decrease
    burnCENT(e, user, amount);
    
    uint256 balanceAfter = balanceOf(e, user, CENT_TOKEN_ID);
    uint256 supplyAfter = totalSupply(e);
    
    assert balanceAfter == balanceBefore - amount;
    assert supplyAfter == supplyBefore - amount;
}

// ============================================
// StakingContractV2 Invariants
// ============================================

rule stakingInvariant {
    env e;
    address user;
    uint256 staked = stakes[user].amount(e);
    uint256 total = totalStaked(e);
    
    // User stake should be part of total
    assert staked <= total;
}

rule rewardPoolInvariant {
    env e;
    uint256 pool = rewardPool(e);
    uint256 totalRewards = sum(rewards);
    
    // Reward pool should be sufficient for all pending rewards
    assert pool >= totalRewards;
}

rule lockPeriodInvariant {
    env e;
    address user;
    uint256 stakedAt = stakes[user].stakedAt(e);
    uint256 currentTime = block.timestamp(e);
    uint256 lockPeriod = MIN_LOCK_PERIOD;
    
    // Cannot unstake before lock period
    if (currentTime < stakedAt + lockPeriod) {
        assert !canUnstake(e, user);
    }
}

rule cooldownInvariant {
    env e;
    address user;
    uint256 cooldownEnds = stakes[user].cooldownEndsAt(e);
    uint256 currentTime = block.timestamp(e);
    
    // Cannot unstake during cooldown
    if (cooldownEnds > 0 && currentTime < cooldownEnds) {
        assert !canUnstake(e, user);
    }
}

rule rewardCalculationInvariant {
    env e;
    address user;
    uint256 staked = stakes[user].amount(e);
    uint256 timeElapsed = block.timestamp(e) - stakes[user].lastClaimedAt(e);
    uint256 calculatedReward = calculateRewards(e, user);
    
    // Reward calculation should be consistent
    if (staked > 0 && timeElapsed > 0) {
        uint256 expected = (staked * APY * timeElapsed) / (100 * SECONDS_PER_YEAR);
        assert calculatedReward >= expected * 99 / 100; // Allow 1% rounding
        assert calculatedReward <= expected * 101 / 100;
    }
}

// ============================================
// PersonaContractV2 Invariants
// ============================================

rule relationshipInvariant {
    env e;
    uint256 tokenId;
    Relationship rel = relationships[tokenId](e);
    
    // Relationship should have valid users
    assert rel.user1 != address(0);
    assert rel.user2 != address(0);
    assert rel.user1 != rel.user2;
    
    // Supply should be split 50/50
    assert rel.user1Amount == rel.user2Amount;
    assert rel.totalSupply == rel.user1Amount + rel.user2Amount;
}

rule profileInvariant {
    env e;
    address user;
    Profile profile = profiles[user](e);
    
    // Profile owner should match user
    if (profile.createdAt > 0) {
        assert profile.owner == user;
    }
}

rule followInvariant {
    env e;
    address follower;
    address following;
    
    // Cannot follow self
    assert follower != following;
    
    // Follow relationship should be symmetric in data structure
    if (isFollowing(e, follower, following)) {
        assert isFollower(e, following, follower);
    }
}

// ============================================
// Access Control Rules
// ============================================

rule onlyMinterCanMint {
    env e;
    address caller;
    
    // Only minter can mint
    if (!hasRole(e, caller, MINTER_ROLE)) {
        assert !canMint(e, caller);
    }
}

rule onlyPauserCanPause {
    env e;
    address caller;
    
    // Only pauser can pause
    if (!hasRole(e, caller, PAUSER_ROLE)) {
        assert !canPause(e, caller);
    }
}

// ============================================
// Reentrancy Protection
// ============================================

rule noReentrancy {
    env e;
    
    // Functions should not be callable during execution
    // This is handled by ReentrancyGuard, but we verify it
    assert !inExecution(e);
}

