// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./FeedbackWeighting.sol";
import "./IdentityLinker.sol";
import "../../contracts/test/StakeManager.sol";
import "./ContextIdentityManager.sol";

/**
 * @title ReputationRegistryV3
 * @dev Enhanced reputation registry with context-based reputation support
 * 
 * Features:
 * - Context-based reputation scores
 * - Multiple identities per entity
 * - Person-based feedback (agent.representation)
 */
contract ReputationRegistryV3 is AccessControl, ReentrancyGuard {
    bytes32 public constant OPERATOR_ROLE = keccak256("OPERATOR_ROLE");
    
    FeedbackWeighting public feedbackWeighting;
    IdentityLinker public identityLinker;
    StakeManager public stakeManager;
    ContextIdentityManager public contextIdentityManager;
    
    struct ReputationScore {
        uint256 onChainScore;  // Scaled by 1e6 (0-1e6 = 0-1.0)
        uint256 lastUpdated;
        uint256 feedbackCount;
        string contextId;       // Context for this score
    }
    
    // did => contextId => ReputationScore
    mapping(address => mapping(string => ReputationScore)) public reputationScores;
    
    // did => contextId => feedbackHash
    mapping(address => mapping(string => bytes32)) public feedbackHashes;
    
    event ReputationUpdated(
        address indexed did,
        string indexed contextId,
        uint256 score,
        uint256 timestamp
    );
    event FeedbackHashStored(
        address indexed did,
        string indexed contextId,
        bytes32 hash
    );
    
    constructor(
        address _feedbackWeighting,
        address _identityLinker,
        address _stakeManager,
        address _contextIdentityManager
    ) {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(OPERATOR_ROLE, msg.sender);
        
        feedbackWeighting = FeedbackWeighting(_feedbackWeighting);
        identityLinker = IdentityLinker(_identityLinker);
        stakeManager = StakeManager(_stakeManager);
        contextIdentityManager = ContextIdentityManager(_contextIdentityManager);
    }
    
    /**
     * @dev Submit feedback hash with context
     * @param toDid Recipient DID
     * @param contextId Context identifier
     * @param feedbackHash Hash of feedback
     * @param stakeAmount Stake amount
     */
    function submitFeedbackHash(
        address toDid,
        string memory contextId,
        bytes32 feedbackHash,
        uint256 stakeAmount
    ) external nonReentrant {
        require(toDid != address(0), "Invalid DID");
        require(feedbackHash != bytes32(0), "Invalid hash");
        require(bytes(contextId).length > 0, "Invalid context");
        
        // Store feedback hash with context
        feedbackHashes[toDid][contextId] = feedbackHash;
        
        // Stake tokens
        if (stakeAmount > 0) {
            stakeManager.stake(msg.sender, toDid, stakeAmount);
        }
        
        emit FeedbackHashStored(toDid, contextId, feedbackHash);
    }
    
    /**
     * @dev Update reputation score in a context
     */
    function updateReputation(
        address did,
        string memory contextId,
        uint256 score
    ) external onlyRole(OPERATOR_ROLE) {
        require(score <= 1e6, "Score out of range");
        require(bytes(contextId).length > 0, "Invalid context");
        
        ReputationScore storage rep = reputationScores[did][contextId];
        rep.onChainScore = score;
        rep.lastUpdated = block.timestamp;
        rep.feedbackCount++;
        rep.contextId = contextId;
        
        emit ReputationUpdated(did, contextId, score, block.timestamp);
    }
    
    /**
     * @dev Get reputation score in a context
     */
    function getReputation(
        address did,
        string memory contextId
    ) external view returns (uint256) {
        ReputationScore memory rep = reputationScores[did][contextId];
        return rep.onChainScore;
    }
    
    /**
     * @dev Get reputation score details
     */
    function getReputationDetails(
        address did,
        string memory contextId
    ) external view returns (ReputationScore memory) {
        return reputationScores[did][contextId];
    }
    
    /**
     * @dev Get feedback hash for a DID in a context
     */
    function getFeedbackHash(
        address did,
        string memory contextId
    ) external view returns (bytes32) {
        return feedbackHashes[did][contextId];
    }
    
    /**
     * @dev Get all contexts where DID has reputation
     */
    function getReputationContexts(address did) external view returns (string[] memory) {
        // This would require additional storage or events to track
        // For now, return empty array - can be enhanced
        string[] memory empty;
        return empty;
    }
}

