// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";

/**
 * @title FeedbackWeightingV3
 * @dev Enhanced feedback weighting with reputation-speed time decay
 * 
 * Formula: p = r^t where:
 * - p = weight (0 < p ≤ 1)
 * - r = relevance (reputation of issuer in context, 0 < r ≤ 1)
 * - t = time elapsed
 * 
 * Higher reputation (r close to 1) → slower decay
 * Lower reputation (r close to 0) → faster decay (right to be forgotten)
 */
contract FeedbackWeightingV3 is AccessControl {
    bytes32 public constant OPERATOR_ROLE = keccak256("OPERATOR_ROLE");
    
    struct WeightedFeedback {
        uint256 baseWeight;      // Scaled by 1e6
        uint256 timeDecayWeight;  // Scaled by 1e6
        uint256 identityWeight;    // Scaled by 1e6 (issuer's reputation in context)
        uint256 stakeWeight;       // Scaled by 1e6
        uint256 finalWeight;       // Scaled by 1e6
        uint256 timestamp;
        string contextId;          // Context of the feedback
    }
    
    mapping(bytes32 => WeightedFeedback) public weightedFeedbacks;
    
    uint256 public constant SECONDS_PER_DAY = 86400;
    uint256 public constant DECAY_SCALE = 365 days;  // Normalize to years
    
    // Low reputation threshold (r < 0.1 = fast decay)
    uint256 public constant LOW_REPUTATION_THRESHOLD = 100000; // 0.1 * 1e6
    uint256 public constant FAST_DECAY_DAYS = 7;  // Decay to zero in 7 days
    
    event FeedbackWeighted(
        bytes32 indexed feedbackHash,
        uint256 finalWeight,
        string contextId
    );
    
    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(OPERATOR_ROLE, msg.sender);
    }
    
    /**
     * @dev Compute time decay based on issuer's reputation (relevance)
     * @param timestamp Feedback timestamp
     * @param issuerRelevance Issuer's reputation in context (0-1e6 scale)
     * @return Weight scaled by 1e6
     * 
     * Formula: p = r^t
     * - High relevance (r close to 1) → slow decay
     * - Low relevance (r close to 0) → fast decay (right to be forgotten)
     */
    function computeTimeDecay(
        uint256 timestamp,
        uint256 issuerRelevance  // 0-1e6 scale
    ) public view returns (uint256) {
        if (timestamp > block.timestamp) return 1e6;
        if (issuerRelevance == 0) return 0;  // No reputation = no weight
        
        uint256 secondsElapsed = block.timestamp - timestamp;
        uint256 daysElapsed = secondsElapsed / SECONDS_PER_DAY;
        
        // Fast decay for low reputation (right to be forgotten)
        if (issuerRelevance < LOW_REPUTATION_THRESHOLD) {
            // Decay to zero within FAST_DECAY_DAYS
            if (daysElapsed >= FAST_DECAY_DAYS) {
                return 0;
            }
            // Linear decay for low reputation
            return 1e6 - (daysElapsed * 1e6) / FAST_DECAY_DAYS;
        }
        
        // Normal exponential decay: p = r^t
        // Using approximation for gas efficiency
        // p = (r/1e6)^(daysElapsed/365)
        
        // Normalize relevance to 0-1 range
        uint256 relevanceNormalized = issuerRelevance; // Already 0-1e6
        
        // Normalize time to years
        uint256 timeInYears = (daysElapsed * 1e6) / 365;
        
        // Approximate exponential: (r/1e6)^(t/365)
        // Using simplified formula for gas efficiency
        // For small t: (1 - (1-r/1e6) * t/365)
        uint256 oneMinusR = 1e6 - relevanceNormalized;
        uint256 decayFactor = (oneMinusR * timeInYears) / (1e6 * 1e6);
        
        if (decayFactor >= 1e6) {
            return 0;  // Fully decayed
        }
        
        return 1e6 - decayFactor;
    }
    
    /**
     * @dev Compute weighted feedback with context-aware relevance
     * @param feedbackHash Hash of feedback
     * @param baseWeight Base weight (normalized rating)
     * @param issuerRelevance Issuer's reputation IN THE CONTEXT (0-1e6)
     * @param stakeWeight Stake-based weight
     * @param timestamp Feedback timestamp
     * @param contextId Context identifier
     */
    function computeWeightedFeedback(
        bytes32 feedbackHash,
        uint256 baseWeight,
        uint256 issuerRelevance,  // Context-specific reputation
        uint256 stakeWeight,
        uint256 timestamp,
        string memory contextId
    ) external onlyRole(OPERATOR_ROLE) returns (uint256) {
        // Sybil protection: if issuer has no reputation, feedback has zero weight
        if (issuerRelevance == 0) {
            weightedFeedbacks[feedbackHash] = WeightedFeedback({
                baseWeight: baseWeight,
                timeDecayWeight: 0,
                identityWeight: 0,
                stakeWeight: stakeWeight,
                finalWeight: 0,
                timestamp: timestamp,
                contextId: contextId
            });
            emit FeedbackWeighted(feedbackHash, 0, contextId);
            return 0;
        }
        
        // Compute time decay based on issuer's relevance
        uint256 timeDecayWeight = computeTimeDecay(timestamp, issuerRelevance);
        
        // Final weight = base * time_decay * identity * stake
        uint256 finalWeight = (baseWeight * timeDecayWeight * issuerRelevance * stakeWeight) / (1e6 * 1e6 * 1e6);
        
        weightedFeedbacks[feedbackHash] = WeightedFeedback({
            baseWeight: baseWeight,
            timeDecayWeight: timeDecayWeight,
            identityWeight: issuerRelevance,  // Context-specific reputation
            stakeWeight: stakeWeight,
            finalWeight: finalWeight,
            timestamp: timestamp,
            contextId: contextId
        });
        
        emit FeedbackWeighted(feedbackHash, finalWeight, contextId);
        
        return finalWeight;
    }
    
    /**
     * @dev Get weighted feedback
     */
    function getWeightedFeedback(bytes32 feedbackHash) external view returns (WeightedFeedback memory) {
        return weightedFeedbacks[feedbackHash];
    }
}

