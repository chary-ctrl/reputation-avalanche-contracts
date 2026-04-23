// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";

/**
 * @title IdentityLinker
 * @dev Manages identity linking across platforms
 */
contract IdentityLinker is AccessControl {
    bytes32 public constant OPERATOR_ROLE = keccak256("OPERATOR_ROLE");
    
    struct IdentityLink {
        address did;
        string platform;
        string platformId;
        bool verified;
        uint256 confidenceScore;  // Scaled by 1e4 (0-1e4 = 0-1.0)
        uint256 timestamp;
    }
    
    mapping(address => mapping(string => IdentityLink)) public identityLinks;
    mapping(address => string[]) public didPlatforms;
    
    event IdentityLinked(
        address indexed did,
        string platform,
        string platformId,
        bool verified,
        uint256 confidenceScore
    );
    
    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(OPERATOR_ROLE, msg.sender);
    }
    
    /**
     * @dev Link identity from external platform
     */
    function linkIdentity(
        address did,
        string memory platform,
        string memory platformId,
        bool verified,
        uint256 confidenceScore
    ) external onlyRole(OPERATOR_ROLE) {
        require(did != address(0), "Invalid DID");
        require(bytes(platform).length > 0, "Invalid platform");
        require(bytes(platformId).length > 0, "Invalid platform ID");
        require(confidenceScore <= 1e4, "Confidence out of range");
        
        // Check if link already exists
        if (identityLinks[did][platform].timestamp == 0) {
            didPlatforms[did].push(platform);
        }
        
        identityLinks[did][platform] = IdentityLink({
            did: did,
            platform: platform,
            platformId: platformId,
            verified: verified,
            confidenceScore: confidenceScore,
            timestamp: block.timestamp
        });
        
        emit IdentityLinked(did, platform, platformId, verified, confidenceScore);
    }
    
    /**
     * @dev Get identity link
     */
    function getIdentityLink(
        address did,
        string memory platform
    ) external view returns (IdentityLink memory) {
        return identityLinks[did][platform];
    }
    
    /**
     * @dev Get all platforms for a DID
     */
    function getDidPlatforms(address did) external view returns (string[] memory) {
        return didPlatforms[did];
    }
    
    /**
     * @dev Verify identity proof (placeholder for zk-SNARK integration)
     */
    function verifyIdentityProof(
        address did,
        string memory platform,
        bytes memory proof
    ) external view returns (bool) {
        // TODO: Implement zk-SNARK verification
        IdentityLink memory link = identityLinks[did][platform];
        return link.verified && link.confidenceScore >= 8000;  // 80% confidence
    }
}

