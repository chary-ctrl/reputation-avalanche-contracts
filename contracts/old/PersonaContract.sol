// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./CentomilaContract.sol";

/**
 * @title PersonaContract
 * @dev Creates shared Persona tokens between users
 */
contract PersonaContract is AccessControl, ReentrancyGuard {
    bytes32 public constant OPERATOR_ROLE = keccak256("OPERATOR_ROLE");
    
    CentomilaContract public centomilaToken;
    
    struct Persona {
        address user1;
        address user2;
        uint256 tokenId;
        uint256 totalSupply;
        uint256 user1Amount;
        uint256 user2Amount;
        uint256 createdAt;
    }
    
    mapping(uint256 => Persona) public personas;
    mapping(address => uint256[]) public userPersonas;
    
    uint256 public personaTokenCounter;
    
    event PersonaTokenMinted(
        uint256 indexed tokenId,
        address indexed user1,
        address indexed user2,
        uint256 totalSupply
    );
    
    constructor(address _centomilaToken) {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(OPERATOR_ROLE, msg.sender);
        centomilaToken = CentomilaContract(_centomilaToken);
        personaTokenCounter = 1000; // Start from 1000 to avoid conflicts with CENT_TOKEN_ID
    }
    
    /**
     * @dev Create a Persona token shared between two users
     * @param user1 First user address
     * @param user2 Second user address
     * @param totalSupply Total supply of Persona tokens (split 50/50)
     */
    function createPersona(
        address user1,
        address user2,
        uint256 totalSupply
    ) external onlyRole(OPERATOR_ROLE) nonReentrant {
        require(user1 != address(0) && user2 != address(0), "Invalid addresses");
        require(user1 != user2, "Users must be different");
        require(totalSupply > 0, "Total supply must be greater than 0");
        require(totalSupply % 2 == 0, "Total supply must be even for 50/50 split");
        
        // Generate unique token ID from user addresses
        uint256 tokenId = uint256(
            keccak256(abi.encodePacked(user1, user2, block.timestamp))
        );
        
        // Ensure token ID doesn't conflict with CENT_TOKEN_ID (which is 1)
        while (tokenId == 1 || personas[tokenId].createdAt > 0) {
            tokenId = uint256(keccak256(abi.encodePacked(tokenId, block.timestamp)));
        }
        
        uint256 halfSupply = totalSupply / 2;
        
        // Mint tokens to both users
        centomilaToken.mintCENT(user1, halfSupply);
        centomilaToken.mintCENT(user2, halfSupply);
        
        // Store Persona information
        personas[tokenId] = Persona({
            user1: user1,
            user2: user2,
            tokenId: tokenId,
            totalSupply: totalSupply,
            user1Amount: halfSupply,
            user2Amount: halfSupply,
            createdAt: block.timestamp
        });
        
        userPersonas[user1].push(tokenId);
        userPersonas[user2].push(tokenId);
        
        personaTokenCounter++;
        
        emit PersonaTokenMinted(tokenId, user1, user2, totalSupply);
    }
    
    /**
     * @dev Get Persona information
     * @param tokenId Persona token ID
     */
    function getPersona(uint256 tokenId)
        external
        view
        returns (
            address user1,
            address user2,
            uint256 totalSupply,
            uint256 user1Amount,
            uint256 user2Amount,
            uint256 createdAt
        )
    {
        Persona memory persona = personas[tokenId];
        require(persona.createdAt > 0, "Persona does not exist");
        
        return (
            persona.user1,
            persona.user2,
            persona.totalSupply,
            persona.user1Amount,
            persona.user2Amount,
            persona.createdAt
        );
    }
    
    /**
     * @dev Get all Persona token IDs for a user
     * @param user User address
     */
    function getUserPersonas(address user) external view returns (uint256[] memory) {
        return userPersonas[user];
    }
}

