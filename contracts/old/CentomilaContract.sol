// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/token/ERC1155/extensions/ERC1155Burnable.sol";

/**
 * @title CentomilaContract
 * @dev ERC-1155 token contract for CENT tokens
 * Token ID: 1 represents CENT token
 * Decimals: 18
 */
contract CentomilaContract is ERC1155, AccessControl, ERC1155Burnable {
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant BURNER_ROLE = keccak256("BURNER_ROLE");
    
    uint256 public constant CENT_TOKEN_ID = 1;
    uint256 public constant DECIMALS = 18;
    
    uint256 public totalSupply;
    
    event CENTMinted(address indexed to, uint256 amount);
    event CENTBurned(address indexed from, uint256 amount);
    
    constructor() ERC1155("https://centomila.io/api/token/{id}.json") {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(MINTER_ROLE, msg.sender);
        _grantRole(BURNER_ROLE, msg.sender);
    }
    
    /**
     * @dev Mint CENT tokens
     * @param to Address to mint tokens to
     * @param amount Amount to mint (in wei, 18 decimals)
     */
    function mintCENT(address to, uint256 amount) external onlyRole(MINTER_ROLE) {
        require(to != address(0), "Cannot mint to zero address");
        require(amount > 0, "Amount must be greater than 0");
        
        _mint(to, CENT_TOKEN_ID, amount, "");
        totalSupply += amount;
        
        emit CENTMinted(to, amount);
    }
    
    /**
     * @dev Burn CENT tokens
     * @param amount Amount to burn (in wei, 18 decimals)
     */
    function burnCENT(uint256 amount) external {
        require(amount > 0, "Amount must be greater than 0");
        require(balanceOf(msg.sender, CENT_TOKEN_ID) >= amount, "Insufficient balance");
        
        _burn(msg.sender, CENT_TOKEN_ID, amount);
        totalSupply -= amount;
        
        emit CENTBurned(msg.sender, amount);
    }
    
    /**
     * @dev Get CENT balance for an address
     */
    function balanceOfCENT(address account) external view returns (uint256) {
        return balanceOf(account, CENT_TOKEN_ID);
    }
    
    /**
     * @dev Supports ERC165 interface
     */
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC1155, AccessControl)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}

