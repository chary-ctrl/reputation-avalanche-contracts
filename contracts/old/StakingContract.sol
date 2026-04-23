// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC1155/IERC1155.sol";
import "@openzeppelin/contracts/token/ERC1155/utils/ERC1155Holder.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./CentomilaContract.sol";

/**
 * @title StakingContract
 * @dev Staking system for CENT tokens with 5% APY and 30-day minimum lock
 */
contract StakingContract is ERC1155Holder, AccessControl, ReentrancyGuard {
    bytes32 public constant OPERATOR_ROLE = keccak256("OPERATOR_ROLE");
    
    CentomilaContract public centomilaToken;
    
    uint256 public constant APY = 5; // 5% APY
    uint256 public constant MIN_LOCK_PERIOD = 30 days;
    uint256 public constant SECONDS_PER_YEAR = 365 days;
    
    struct Stake {
        uint256 amount;
        uint256 stakedAt;
        uint256 lastClaimedAt;
        bool active;
    }
    
    mapping(address => Stake) public stakes;
    mapping(address => uint256) public totalRewardsClaimed;
    
    uint256 public totalStaked;
    uint256 public rewardPool;
    
    event Staked(address indexed user, uint256 amount, uint256 timestamp);
    event Unstaked(address indexed user, uint256 amount, uint256 timestamp);
    event RewardsClaimed(address indexed user, uint256 amount, uint256 timestamp);
    event RewardsDeposited(uint256 amount);
    
    constructor(address _centomilaToken) {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(OPERATOR_ROLE, msg.sender);
        centomilaToken = CentomilaContract(_centomilaToken);
    }
    
    /**
     * @dev Stake CENT tokens
     * @param amount Amount to stake (in wei, 18 decimals)
     */
    function stake(uint256 amount) external nonReentrant {
        require(amount > 0, "Amount must be greater than 0");
        require(
            centomilaToken.balanceOfCENT(msg.sender) >= amount,
            "Insufficient CENT balance"
        );
        
        // Transfer tokens from user to staking contract
        centomilaToken.safeTransferFrom(
            msg.sender,
            address(this),
            1,
            amount,
            ""
        );
        
        Stake storage userStake = stakes[msg.sender];
        
        // If user already has a stake, add to existing stake
        if (userStake.active) {
            // Claim existing rewards before adding new stake
            uint256 pendingRewards = calculateRewards(msg.sender);
            if (pendingRewards > 0) {
                _claimRewards(msg.sender, pendingRewards);
            }
            userStake.amount += amount;
        } else {
            userStake.amount = amount;
            userStake.stakedAt = block.timestamp;
            userStake.lastClaimedAt = block.timestamp;
            userStake.active = true;
        }
        
        totalStaked += amount;
        
        emit Staked(msg.sender, amount, block.timestamp);
    }
    
    /**
     * @dev Unstake CENT tokens (partial or full)
     * @param amount Amount to unstake (in wei, 18 decimals)
     */
    function unstake(uint256 amount) external nonReentrant {
        Stake storage userStake = stakes[msg.sender];
        require(userStake.active, "No active stake");
        require(amount > 0, "Amount must be greater than 0");
        require(amount <= userStake.amount, "Insufficient staked amount");
        
        // Check minimum lock period
        require(
            block.timestamp >= userStake.stakedAt + MIN_LOCK_PERIOD,
            "Minimum lock period not met"
        );
        
        // Claim rewards before unstaking
        uint256 pendingRewards = calculateRewards(msg.sender);
        if (pendingRewards > 0) {
            _claimRewards(msg.sender, pendingRewards);
        }
        
        // Update stake
        userStake.amount -= amount;
        if (userStake.amount == 0) {
            userStake.active = false;
        }
        
        totalStaked -= amount;
        
        // Transfer tokens back to user
        centomilaToken.safeTransferFrom(
            address(this),
            msg.sender,
            1,
            amount,
            ""
        );
        
        emit Unstaked(msg.sender, amount, block.timestamp);
    }
    
    /**
     * @dev Claim accumulated rewards
     */
    function claimRewards() external nonReentrant {
        require(stakes[msg.sender].active, "No active stake");
        
        uint256 pendingRewards = calculateRewards(msg.sender);
        require(pendingRewards > 0, "No rewards to claim");
        
        _claimRewards(msg.sender, pendingRewards);
    }
    
    /**
     * @dev Internal function to claim rewards
     */
    function _claimRewards(address user, uint256 amount) internal {
        require(rewardPool >= amount, "Insufficient reward pool");
        
        Stake storage userStake = stakes[user];
        userStake.lastClaimedAt = block.timestamp;
        totalRewardsClaimed[user] += amount;
        rewardPool -= amount;
        
        // Transfer rewards to user
        centomilaToken.safeTransferFrom(
            address(this),
            user,
            1,
            amount,
            ""
        );
        
        emit RewardsClaimed(user, amount, block.timestamp);
    }
    
    /**
     * @dev Calculate pending rewards for a user
     * @param user Address of the staker
     * @return Pending rewards amount
     */
    function calculateRewards(address user) public view returns (uint256) {
        Stake memory userStake = stakes[user];
        if (!userStake.active || userStake.amount == 0) {
            return 0;
        }
        
        uint256 timeElapsed = block.timestamp - userStake.lastClaimedAt;
        uint256 rewards = (userStake.amount * APY * timeElapsed) / (100 * SECONDS_PER_YEAR);
        
        return rewards;
    }
    
    /**
     * @dev Get stake information for a user
     * @param user Address of the staker
     * @return amount Staked amount
     * @return stakedAt Timestamp when staked
     * @return pendingRewards Pending rewards
     * @return totalClaimed Total rewards claimed
     */
    function getStakeInfo(address user)
        external
        view
        returns (
            uint256 amount,
            uint256 stakedAt,
            uint256 pendingRewards,
            uint256 totalClaimed
        )
    {
        Stake memory userStake = stakes[user];
        return (
            userStake.amount,
            userStake.stakedAt,
            calculateRewards(user),
            totalRewardsClaimed[user]
        );
    }
    
    /**
     * @dev Deposit rewards to the reward pool (operator only)
     * @param amount Amount to deposit
     */
    function depositRewards(uint256 amount) external onlyRole(OPERATOR_ROLE) {
        require(amount > 0, "Amount must be greater than 0");
        require(
            centomilaToken.balanceOfCENT(msg.sender) >= amount,
            "Insufficient balance"
        );
        
        centomilaToken.safeTransferFrom(
            msg.sender,
            address(this),
            1,
            amount,
            ""
        );
        
        rewardPool += amount;
        emit RewardsDeposited(amount);
    }
    
    /**
     * @dev Supports ERC165 interface
     */
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC1155Holder, AccessControl)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}

