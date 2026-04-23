// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./FeedbackWeighting.sol";
import "./IdentityLinker.sol";
import "../../contracts/test/StakeManager.sol";

/**
 * @title ReputationRegistry
 * @dev Main contract for storing and managing reputation scores
 */
contract ReputationRegistry is AccessControl, ReentrancyGuard {
    bytes32 public constant OPERATOR_ROLE = keccak256("OPERATOR_ROLE");
    
    FeedbackWeighting public feedbackWeighting;
    IdentityLinker public identityLinker;
    StakeManager public stakeManager;
    
    struct ReputationScore {
        uint256 onChainScore;  // Scaled by 1e6 (0-1e6 = 0-1.0)
        uint256 lastUpdated;
        uint256 feedbackCount;
    }
    
    mapping(address => ReputationScore) public reputationScores;
    mapping(address => bytes32) public feedbackHashes;  // DID => feedback hash
    
    event ReputationUpdated(address indexed did, uint256 score, uint256 timestamp);
    event FeedbackHashStored(address indexed did, bytes32 hash);
    
    constructor(
        address _feedbackWeighting,
        address _identityLinker,
        address _stakeManager
    ) {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(OPERATOR_ROLE, msg.sender);
        
        feedbackWeighting = FeedbackWeighting(_feedbackWeighting);
        identityLinker = IdentityLinker(_identityLinker);
        stakeManager = StakeManager(_stakeManager);
    }
    
    /**
     * @dev Submit feedback hash (actual feedback stored off-chain)
     */
    function submitFeedbackHash(
        address toDid,
        bytes32 feedbackHash,
        uint256 stakeAmount
    ) external nonReentrant {
        require(toDid != address(0), "Invalid DID");
        require(feedbackHash != bytes32(0), "Invalid hash");
        
        // Store feedback hash
        feedbackHashes[toDid] = feedbackHash;
        
        // Stake tokens
        if (stakeAmount > 0) {
            stakeManager.stake(msg.sender, toDid, stakeAmount);
        }
        
        emit FeedbackHashStored(toDid, feedbackHash);
    }
    
    /**
     * @dev Update reputation score (called by operator/backend)
     */
    function updateReputation(
        address did,
        uint256 score
    ) external onlyRole(OPERATOR_ROLE) {
        require(score <= 1e6, "Score out of range");
        
        ReputationScore storage rep = reputationScores[did];
        rep.onChainScore = score;
        rep.lastUpdated = block.timestamp;
        rep.feedbackCount++;
        
        emit ReputationUpdated(did, score, block.timestamp);
    }
    
    /**
     * @dev Get reputation score
     */
    function getReputation(address did) external view returns (uint256) {
        return reputationScores[did].onChainScore;
    }
    
    /**
     * @dev Get feedback hash for a DID
     */
    function getFeedbackHash(address did) external view returns (bytes32) {
        return feedbackHashes[did];
    }
}

