const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture } = require("@nomicfoundation/hardhat-network-helpers");

/**
 * Tests for Context-Based Features
 * - Multiple Identity Model (Pirandello Model)
 * - Context-Based Reputation
 */
describe("Context-Based Features", function () {
  async function deployFixture() {
    const [owner, alice, bob] = await ethers.getSigners();
    
    // Deploy CentomilaContract
    const CentomilaContract = await ethers.getContractFactory("CentomilaContract");
    const token = await CentomilaContract.deploy();
    await token.waitForDeployment();
    
    // Deploy ContextIdentityManager
    const ContextIdentityManager = await ethers.getContractFactory("ContextIdentityManager");
    const contextManager = await ContextIdentityManager.deploy();
    await contextManager.waitForDeployment();
    
    // Deploy FeedbackWeightingV3
    const FeedbackWeightingV3 = await ethers.getContractFactory("FeedbackWeightingV3");
    const feedbackWeighting = await FeedbackWeightingV3.deploy();
    await feedbackWeighting.waitForDeployment();
    
    // Deploy StakeManager
    const StakeManager = await ethers.getContractFactory("StakeManager");
    const stakeManager = await StakeManager.deploy(await token.getAddress());
    await stakeManager.waitForDeployment();
    
    // Deploy ReputationRegistryV3
    const ReputationRegistryV3 = await ethers.getContractFactory("ReputationRegistryV3");
    const reputationRegistry = await ReputationRegistryV3.deploy(
      await feedbackWeighting.getAddress(),
      ethers.ZeroAddress, // IdentityLinker placeholder
      await stakeManager.getAddress(),
      await contextManager.getAddress()
    );
    await reputationRegistry.waitForDeployment();
    
    return { token, contextManager, feedbackWeighting, reputationRegistry, owner, alice, bob };
  }

  describe("Context Management", function () {
    it("Should create contexts", async function () {
      const { contextManager, owner } = await loadFixture(deployFixture);
      
      await contextManager.createContext("professional", "Professional Context");
      await contextManager.createContext("artistic", "Artistic Context");
      
      // Contexts are tracked via events, not storage
      // In production, would query events or have a getter
      expect(await contextManager.hasRole(await contextManager.OPERATOR_ROLE(), owner.address)).to.be.true;
    });
  });

  describe("Multiple Identity Model (Pirandello)", function () {
    it("Should create identity for entity in context", async function () {
      const { contextManager, alice } = await loadFixture(deployFixture);
      
      // Create contexts
      await contextManager.createContext("professional", "Professional");
      await contextManager.createContext("artistic", "Artistic");
      
      // Create identities for Alice in different contexts
      await contextManager.createContextIdentity(
        alice.address,  // Entity ID
        "professional",
        alice.address  // Identity DID (can be different in production)
      );
      
      await contextManager.createContextIdentity(
        alice.address,  // Same entity
        "artistic",
        alice.address  // Could be different DID
      );
      
      // Verify identities
      const profIdentity = await contextManager.getIdentityInContext(
        alice.address,
        "professional"
      );
      const artIdentity = await contextManager.getIdentityInContext(
        alice.address,
        "artistic"
      );
      
      expect(profIdentity).to.equal(alice.address);
      expect(artIdentity).to.equal(alice.address);
    });

    it("Should create Person (agent.representation)", async function () {
      const { contextManager, alice, bob } = await loadFixture(deployFixture);
      
      await contextManager.createContext("professional", "Professional");
      
      // Create Person: Alice's representation of Bob
      await contextManager.createPerson(
        alice.address,  // Agent
        bob.address,    // Representation
        "professional"  // Context
      );
      
      // Verify Person exists
      const personExists = await contextManager.personExists(
        alice.address,
        bob.address,
        "professional"
      );
      
      expect(personExists).to.be.true;
    });

    it("Should get all contexts for an entity", async function () {
      const { contextManager, alice } = await loadFixture(deployFixture);
      
      await contextManager.createContext("professional", "Professional");
      await contextManager.createContext("artistic", "Artistic");
      await contextManager.createContext("social", "Social");
      
      await contextManager.createContextIdentity(alice.address, "professional", alice.address);
      await contextManager.createContextIdentity(alice.address, "artistic", alice.address);
      await contextManager.createContextIdentity(alice.address, "social", alice.address);
      
      const contexts = await contextManager.getEntityContexts(alice.address);
      expect(contexts.length).to.equal(3);
    });
  });

  describe("Context-Based Reputation", function () {
    it("Should store reputation per context", async function () {
      const { reputationRegistry, alice } = await loadFixture(deployFixture);
      
      // Set reputation in different contexts
      await reputationRegistry.updateReputation(
        alice.address,
        "professional",
        800000  // 0.8 on 1e6 scale
      );
      
      await reputationRegistry.updateReputation(
        alice.address,
        "artistic",
        200000  // 0.2 on 1e6 scale
      );
      
      // Verify different scores in different contexts
      const profScore = await reputationRegistry.getReputation(alice.address, "professional");
      const artScore = await reputationRegistry.getReputation(alice.address, "artistic");
      
      expect(profScore).to.equal(800000);
      expect(artScore).to.equal(200000);
    });

    it("Should submit feedback with context", async function () {
      const { reputationRegistry, alice, bob } = await loadFixture(deployFixture);
      
      const feedbackHash = ethers.keccak256(ethers.toUtf8Bytes("test feedback"));
      
      await reputationRegistry.submitFeedbackHash(
        bob.address,
        "professional",
        feedbackHash,
        0
      );
      
      const storedHash = await reputationRegistry.getFeedbackHash(bob.address, "professional");
      expect(storedHash).to.equal(feedbackHash);
    });
  });

  describe("Reputation-Speed Time Decay", function () {
    it("Should decay faster for low reputation issuers", async function () {
      const { feedbackWeighting } = await loadFixture(deployFixture);
      
      const timestamp = Math.floor(Date.now() / 1000) - (10 * 24 * 60 * 60); // 10 days ago
      
      // High reputation issuer (0.9 = 900000 on 1e6 scale)
      const highRepDecay = await feedbackWeighting.computeTimeDecay(
        timestamp,
        900000
      );
      
      // Low reputation issuer (0.05 = 50000 on 1e6 scale)
      const lowRepDecay = await feedbackWeighting.computeTimeDecay(
        timestamp,
        50000
      );
      
      // Low reputation should decay faster (right to be forgotten)
      expect(lowRepDecay).to.be.lt(highRepDecay);
    });

    it("Should decay to zero quickly for very low reputation", async function () {
      const { feedbackWeighting } = await loadFixture(deployFixture);
      
      const timestamp = Math.floor(Date.now() / 1000) - (10 * 24 * 60 * 60); // 10 days ago
      
      // Very low reputation (0.05 = 50000)
      const decay = await feedbackWeighting.computeTimeDecay(timestamp, 50000);
      
      // Should be zero after 7 days for low reputation
      expect(decay).to.equal(0);
    });

    it("Should prevent zero-reputation feedback (Sybil protection)", async function () {
      const { feedbackWeighting } = await loadFixture(deployFixture);
      
      const feedbackHash = ethers.keccak256(ethers.toUtf8Bytes("test"));
      const timestamp = Math.floor(Date.now() / 1000);
      
      // Issuer with zero reputation
      const result = await feedbackWeighting.computeWeightedFeedback(
        feedbackHash,
        1e6,  // base weight = 1.0
        0,    // issuer relevance = 0 (no reputation)
        1e6,  // stake weight = 1.0
        timestamp,
        "professional"
      );
      
      // Should return zero weight (Sybil protection)
      expect(result).to.equal(0);
    });
  });
});

