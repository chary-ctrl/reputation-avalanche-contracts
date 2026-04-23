const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("ReputationRegistry", function () {
  let reputationRegistry;
  let feedbackWeighting;
  let identityLinker;
  let stakeManager;
  let owner;
  let user1;
  let user2;
  let mockToken;

  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();
    
    // Deploy mock ERC20 token
    const MockERC20 = await ethers.getContractFactory("MockERC20");
    mockToken = await MockERC20.deploy();
    
    // Deploy contracts
    const StakeManager = await ethers.getContractFactory("StakeManager");
    stakeManager = await StakeManager.deploy(await mockToken.getAddress());
    
    const FeedbackWeighting = await ethers.getContractFactory("FeedbackWeighting");
    feedbackWeighting = await FeedbackWeighting.deploy();
    
    const IdentityLinker = await ethers.getContractFactory("IdentityLinker");
    identityLinker = await IdentityLinker.deploy();
    
    const ReputationRegistry = await ethers.getContractFactory("ReputationRegistry");
    reputationRegistry = await ReputationRegistry.deploy(
      await feedbackWeighting.getAddress(),
      await identityLinker.getAddress(),
      await stakeManager.getAddress()
    );
  });

  it("Should submit feedback hash", async function () {
    const feedbackHash = ethers.keccak256(ethers.toUtf8Bytes("test feedback"));
    
    await expect(
      reputationRegistry.submitFeedbackHash(user2.address, feedbackHash, 0)
    ).to.emit(reputationRegistry, "FeedbackHashStored");
    
    expect(await reputationRegistry.getFeedbackHash(user2.address)).to.equal(feedbackHash);
  });

  it("Should update reputation score", async function () {
    const score = 750000; // 0.75 scaled by 1e6
    
    await reputationRegistry.updateReputation(user1.address, score);
    
    expect(await reputationRegistry.getReputation(user1.address)).to.equal(score);
  });
});

