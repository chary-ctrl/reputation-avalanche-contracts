// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";

/**
 * @title FeedbackWeighting
 * @dev Handles weighted feedback computation with time decay
 */
contract FeedbackWeighting is AccessControl {
    bytes32 public constant OPERATOR_ROLE = keccak256("OPERATOR_ROLE");
    
    struct WeightedFeedback {
        uint256 baseWeight;      // Scaled by 1e6
        uint256 timeDecayWeight;  // Scaled by 1e6
        uint256 identityWeight;    // Scaled by 1e6
        uint256 stakeWeight;       // Scaled by 1e6
        uint256 finalWeight;       // Scaled by 1e6
        uint256 timestamp;
    }
    
    mapping(bytes32 => WeightedFeedback) public weightedFeedbacks;
    
    uint256 public constant HALF_LIFE_DAYS = 90;
    uint256 public constant SECONDS_PER_DAY = 86400;
    
    event FeedbackWeighted(bytes32 indexed feedbackHash, uint256 finalWeight);
    
    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(OPERATOR_ROLE, msg.sender);
    }
    
    /**
     * @dev Compute time decay weight
     * @param timestamp Feedback timestamp
     * @return Weight scaled by 1e6
     */
    function computeTimeDecay(uint256 timestamp) public view returns (uint256) {
        if (timestamp > block.timestamp) return 1e6;
        
        uint256 daysElapsed = (block.timestamp - timestamp) / SECONDS_PER_DAY;
        
        // Exponential decay: e^(-0.693 * days / half_life)
        // Using fixed-point math approximation
        if (daysElapsed >= HALF_LIFE_DAYS * 10) return 0;
        
        // Simplified: linear decay for gas efficiency
        // In production, use more precise exponential decay
        if (daysElapsed >= HALF_LIFE_DAYS) {
            return 1e6 / 2;  // Half weight after half-life
        }
        
        return 1e6 - (daysElapsed * 1e6) / (HALF_LIFE_DAYS * 2);
    }
    
    /**
     * @dev Compute weighted feedback
     */
    function computeWeightedFeedback(
        bytes32 feedbackHash,
        uint256 baseWeight,
        uint256 identityWeight,
        uint256 stakeWeight,
        uint256 timestamp
    ) external onlyRole(OPERATOR_ROLE) returns (uint256) {
        uint256 timeDecayWeight = computeTimeDecay(timestamp);
        
        // Final weight = base * time_decay * identity * stake
        uint256 finalWeight = (baseWeight * timeDecayWeight * identityWeight * stakeWeight) / (1e6 * 1e6 * 1e6);
        
        weightedFeedbacks[feedbackHash] = WeightedFeedback({
            baseWeight: baseWeight,
            timeDecayWeight: timeDecayWeight,
            identityWeight: identityWeight,
            stakeWeight: stakeWeight,
            finalWeight: finalWeight,
            timestamp: timestamp
        });
        
        emit FeedbackWeighted(feedbackHash, finalWeight);
        
        return finalWeight;
    }
    
    /**
     * @dev Get weighted feedback
     */
    function getWeightedFeedback(bytes32 feedbackHash) external view returns (WeightedFeedback memory) {
        return weightedFeedbacks[feedbackHash];
    }
}

