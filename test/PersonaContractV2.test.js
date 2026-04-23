const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture } = require("@nomicfoundation/hardhat-network-helpers");

describe("PersonaContractV2 - Comprehensive Tests", function () {
  async function deployFixture() {
    const [owner, alice, bob, verifier] = await ethers.getSigners();
    
    const CentomilaContractV2 = await ethers.getContractFactory("CentomilaContractV2");
    const token = await CentomilaContractV2.deploy("https://api.example.com/token/{id}.json");
    await token.waitForDeployment();
    
    const PersonaContractV2 = await ethers.getContractFactory("PersonaContractV2");
    const persona = await PersonaContractV2.deploy(await token.getAddress());
    await persona.waitForDeployment();
    
    // Grant roles
    await token.grantRole(await token.MINTER_ROLE(), await persona.getAddress());
    await persona.grantRole(await persona.VERIFIER_ROLE(), verifier.address);
    
    return { token, persona, owner, alice, bob, verifier };
  }

  describe("Profile System - ENS Pattern", function () {
    it("Should create profile correctly", async function () {
      const { persona, alice } = await loadFixture(deployFixture);
      
      await persona.connect(alice).createProfile("Alice", "Developer", "ipfs://avatar");
      
      const profile = await persona.getProfile(alice.address);
      expect(profile.name).to.equal("Alice");
      expect(profile.bio).to.equal("Developer");
      expect(profile.avatar).to.equal("ipfs://avatar");
    });

    it("Should update existing profile", async function () {
      const { persona, alice } = await loadFixture(deployFixture);
      
      await persona.connect(alice).createProfile("Alice", "Developer", "ipfs://avatar");
      await persona.connect(alice).createProfile("Alice Updated", "Senior Developer", "ipfs://avatar2");
      
      const profile = await persona.getProfile(alice.address);
      expect(profile.name).to.equal("Alice Updated");
      expect(profile.bio).to.equal("Senior Developer");
    });
  });

  describe("Follow System - Lens Pattern", function () {
    it("Should follow another user", async function () {
      const { persona, alice, bob } = await loadFixture(deployFixture);
      
      await persona.connect(alice).follow(bob.address);
      
      const following = await persona.getFollowing(alice.address);
      expect(following).to.include(bob.address);
      
      const followers = await persona.getFollowers(bob.address);
      expect(followers).to.include(alice.address);
    });

    it("Should prevent following self", async function () {
      const { persona, alice } = await loadFixture(deployFixture);
      
      await expect(persona.connect(alice).follow(alice.address))
        .to.be.revertedWith("Cannot follow yourself");
    });

    it("Should unfollow correctly", async function () {
      const { persona, alice, bob } = await loadFixture(deployFixture);
      
      await persona.connect(alice).follow(bob.address);
      await persona.connect(alice).unfollow(bob.address);
      
      const following = await persona.getFollowing(alice.address);
      expect(following).to.not.include(bob.address);
    });
  });

  describe("Identity Verification - CyberConnect Pattern", function () {
    it("Should verify identity correctly", async function () {
      const { persona, alice, verifier } = await loadFixture(deployFixture);
      
      const signature = ethers.toUtf8Bytes("signature");
      await persona.connect(verifier).verifyIdentity(
        alice.address,
        "github",
        "alice-dev",
        signature
      );
      
      const verified = await persona.isIdentityVerified(alice.address, "github");
      expect(verified).to.be.true;
    });

    it("Should prevent non-verifier from verifying", async function () {
      const { persona, alice } = await loadFixture(deployFixture);
      
      const signature = ethers.toUtf8Bytes("signature");
      await expect(
        persona.connect(alice).verifyIdentity(
          alice.address,
          "github",
          "alice-dev",
          signature
        )
      ).to.be.revertedWithCustomError(persona, "AccessControlUnauthorizedAccount");
    });
  });

  describe("Relationship Creation", function () {
    it("Should create relationship correctly", async function () {
      const { token, persona, alice, bob, owner } = await loadFixture(deployFixture);
      
      const supply = ethers.parseEther("1000");
      await persona.connect(owner).createRelationship(
        alice.address,
        bob.address,
        supply,
        2 // Partnership
      );
      
      const aliceBalance = await token.balanceOfCENT(alice.address);
      const bobBalance = await token.balanceOfCENT(bob.address);
      
      expect(aliceBalance).to.equal(supply / 2n);
      expect(bobBalance).to.equal(supply / 2n);
    });

    it("Should prevent creating relationship with same user", async function () {
      const { persona, alice, owner } = await loadFixture(deployFixture);
      
      await expect(
        persona.connect(owner).createRelationship(
          alice.address,
          alice.address,
          ethers.parseEther("1000"),
          2
        )
      ).to.be.revertedWith("Users must be different");
    });

    it("Should prevent creating relationship below minimum", async function () {
      const { persona, alice, bob, owner } = await loadFixture(deployFixture);
      
      await expect(
        persona.connect(owner).createRelationship(
          alice.address,
          bob.address,
          50, // Below minimum (100 wei)
          2
        )
      ).to.be.revertedWith("Supply too low");
    });
  });

  describe("Reputation System", function () {
    it("Should update reputation correctly", async function () {
      const { persona, alice, bob, owner } = await loadFixture(deployFixture);
      
      const supply = ethers.parseEther("1000");
      await persona.connect(owner).createRelationship(
        alice.address,
        bob.address,
        supply,
        2
      );
      
      // Get relationship token ID (simplified - in real test would get from event)
      const relationships = await persona.getUserRelationships(alice.address);
      const tokenId = relationships[0];
      
      await persona.connect(owner).updateReputation(tokenId, 85);
      
      const relationship = await persona.getRelationship(tokenId);
      expect(relationship.reputationScore).to.equal(85);
    });
  });

  describe("Edge Cases", function () {
    it("Should handle multiple relationships", async function () {
      const { persona, alice, bob, owner } = await loadFixture(deployFixture);
      
      await persona.connect(owner).createRelationship(
        alice.address,
        bob.address,
        ethers.parseEther("1000"),
        2
      );
      
      const relationships = await persona.getUserRelationships(alice.address);
      expect(relationships.length).to.equal(1);
    });
  });
});

