// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title StakeManager
 * @dev Manages staking for feedback weighting
 */
contract StakeManager is AccessControl, ReentrancyGuard {
    using SafeERC20 for IERC20;
    
    bytes32 public constant OPERATOR_ROLE = keccak256("OPERATOR_ROLE");
    
    IERC20 public stakeToken;  // AVAX or ERC20 token
    
    struct Stake {
        address staker;
        address targetDid;
        uint256 amount;
        uint256 timestamp;
        bool active;
    }
    
    mapping(bytes32 => Stake) public stakes;
    mapping(address => uint256) public totalStaked;
    
    event Staked(address indexed staker, address indexed targetDid, uint256 amount);
    event Unstaked(address indexed staker, address indexed targetDid, uint256 amount);
    
    constructor(address _stakeToken) {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(OPERATOR_ROLE, msg.sender);
        stakeToken = IERC20(_stakeToken);
    }
    
    /**
     * @dev Stake tokens for feedback
     */
    function stake(
        address staker,
        address targetDid,
        uint256 amount
    ) external nonReentrant {
        require(staker != address(0), "Invalid staker");
        require(targetDid != address(0), "Invalid target");
        require(amount > 0, "Amount must be > 0");
        
        // Transfer tokens
        stakeToken.safeTransferFrom(staker, address(this), amount);
        
        // Create stake record
        bytes32 stakeId = keccak256(abi.encodePacked(staker, targetDid, block.timestamp));
        stakes[stakeId] = Stake({
            staker: staker,
            targetDid: targetDid,
            amount: amount,
            timestamp: block.timestamp,
            active: true
        });
        
        totalStaked[staker] += amount;
        
        emit Staked(staker, targetDid, amount);
    }
    
    /**
     * @dev Unstake tokens (after lock period)
     */
    function unstake(bytes32 stakeId) external nonReentrant {
        Stake storage stakeRecord = stakes[stakeId];
        require(stakeRecord.active, "Stake not active");
        require(stakeRecord.staker == msg.sender, "Not staker");
        
        // Check lock period (e.g., 30 days)
        require(
            block.timestamp >= stakeRecord.timestamp + 30 days,
            "Still locked"
        );
        
        stakeRecord.active = false;
        totalStaked[stakeRecord.staker] -= stakeRecord.amount;
        
        // Return tokens
        stakeToken.safeTransfer(stakeRecord.staker, stakeRecord.amount);
        
        emit Unstaked(stakeRecord.staker, stakeRecord.targetDid, stakeRecord.amount);
    }
    
    /**
     * @dev Get total staked by address
     */
    function getTotalStaked(address staker) external view returns (uint256) {
        return totalStaked[staker];
    }
}

