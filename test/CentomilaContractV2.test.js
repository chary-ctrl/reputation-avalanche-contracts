const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture } = require("@nomicfoundation/hardhat-network-helpers");

describe("CentomilaContractV2 - Comprehensive Tests", function () {
  async function deployFixture() {
    const [owner, alice, bob, treasury] = await ethers.getSigners();
    
    const CentomilaContractV2 = await ethers.getContractFactory("CentomilaContractV2");
    const token = await CentomilaContractV2.deploy("https://api.example.com/token/{id}.json");
    await token.waitForDeployment();
    
    return { token, owner, alice, bob, treasury };
  }

  describe("Deployment", function () {
    it("Should deploy with correct initial state", async function () {
      const { token, owner } = await loadFixture(deployFixture);
      
      expect(await token.CENT_TOKEN_ID()).to.equal(1);
      expect(await token.DECIMALS()).to.equal(18);
      expect(await token.totalSupply()).to.equal(0);
      expect(await token.maxSupplySet()).to.be.false;
      
      // Check roles
      const MINTER_ROLE = await token.MINTER_ROLE();
      expect(await token.hasRole(MINTER_ROLE, owner.address)).to.be.true;
    });

    it("Should set max supply correctly", async function () {
      const { token, owner } = await loadFixture(deployFixture);
      
      const maxSupply = ethers.parseEther("1000000");
      await token.setMaxSupply(maxSupply);
      
      expect(await token.maxSupply()).to.equal(maxSupply);
      expect(await token.maxSupplySet()).to.be.true;
    });

    it("Should prevent setting max supply twice", async function () {
      const { token } = await loadFixture(deployFixture);
      
      await token.setMaxSupply(ethers.parseEther("1000000"));
      await expect(token.setMaxSupply(ethers.parseEther("2000000")))
        .to.be.revertedWith("Max supply already set");
    });
  });

  describe("Minting", function () {
    it("Should mint tokens correctly", async function () {
      const { token, alice } = await loadFixture(deployFixture);
      
      const amount = ethers.parseEther("1000");
      await token.mintCENT(alice.address, amount);
      
      expect(await token.balanceOfCENT(alice.address)).to.equal(amount);
      expect(await token.totalSupply()).to.equal(amount);
    });

    it("Should respect max supply cap", async function () {
      const { token, alice } = await loadFixture(deployFixture);
      
      const maxSupply = ethers.parseEther("1000");
      await token.setMaxSupply(maxSupply);
      
      await token.mintCENT(alice.address, maxSupply);
      
      await expect(token.mintCENT(alice.address, 1))
        .to.be.revertedWith("Exceeds max supply");
    });

    it("Should prevent minting to zero address", async function () {
      const { token } = await loadFixture(deployFixture);
      
      await expect(token.mintCENT(ethers.ZeroAddress, ethers.parseEther("1000")))
        .to.be.revertedWith("Cannot mint to zero address");
    });

    it("Should prevent minting zero amount", async function () {
      const { token, alice } = await loadFixture(deployFixture);
      
      await expect(token.mintCENT(alice.address, 0))
        .to.be.revertedWith("Amount must be greater than 0");
    });

    it("Should emit CENTMinted event", async function () {
      const { token, alice } = await loadFixture(deployFixture);
      
      const amount = ethers.parseEther("1000");
      await expect(token.mintCENT(alice.address, amount))
        .to.emit(token, "CENTMinted")
        .withArgs(alice.address, amount, amount);
    });

    it("Should prevent minting when paused", async function () {
      const { token, alice } = await loadFixture(deployFixture);
      
      await token.pause();
      
      await expect(token.mintCENT(alice.address, ethers.parseEther("1000")))
        .to.be.revertedWithCustomError(token, "EnforcedPause");
    });
  });

  describe("Batch Minting", function () {
    it("Should batch mint tokens correctly", async function () {
      const { token, alice } = await loadFixture(deployFixture);
      
      const tokenIds = [1, 2, 3];
      const amounts = [
        ethers.parseEther("100"),
        ethers.parseEther("200"),
        ethers.parseEther("300")
      ];
      
      await token.batchMint(alice.address, tokenIds, amounts);
      
      expect(await token.balanceOf(alice.address, 1)).to.equal(amounts[0]);
      expect(await token.balanceOf(alice.address, 2)).to.equal(amounts[1]);
      expect(await token.balanceOf(alice.address, 3)).to.equal(amounts[2]);
    });

    it("Should prevent batch minting with mismatched arrays", async function () {
      const { token, alice } = await loadFixture(deployFixture);
      
      const tokenIds = [1, 2];
      const amounts = [ethers.parseEther("100")];
      
      await expect(token.batchMint(alice.address, tokenIds, amounts))
        .to.be.revertedWith("Arrays length mismatch");
    });

    it("Should prevent batch minting to zero address", async function () {
      const { token } = await loadFixture(deployFixture);
      
      const tokenIds = [1];
      const amounts = [ethers.parseEther("100")];
      
      await expect(token.batchMint(ethers.ZeroAddress, tokenIds, amounts))
        .to.be.revertedWith("Cannot mint to zero address");
    });
  });

  describe("Burning", function () {
    it("Should burn tokens correctly", async function () {
      const { token, alice } = await loadFixture(deployFixture);
      
      const mintAmount = ethers.parseEther("1000");
      const burnAmount = ethers.parseEther("500");
      
      await token.mintCENT(alice.address, mintAmount);
      await token.connect(alice).burnCENT(burnAmount);
      
      expect(await token.balanceOfCENT(alice.address)).to.equal(mintAmount - burnAmount);
      expect(await token.totalSupply()).to.equal(mintAmount - burnAmount);
      expect(await token.getBurnedAmount(1)).to.equal(burnAmount);
    });

    it("Should prevent burning more than balance", async function () {
      const { token, alice } = await loadFixture(deployFixture);
      
      await token.mintCENT(alice.address, ethers.parseEther("1000"));
      
      await expect(token.connect(alice).burnCENT(ethers.parseEther("2000")))
        .to.be.revertedWith("Insufficient balance");
    });

    it("Should prevent burning zero amount", async function () {
      const { token, alice } = await loadFixture(deployFixture);
      
      await token.mintCENT(alice.address, ethers.parseEther("1000"));
      
      await expect(token.connect(alice).burnCENT(0))
        .to.be.revertedWith("Amount must be greater than 0");
    });

    it("Should emit CENTBurned event", async function () {
      const { token, alice } = await loadFixture(deployFixture);
      
      const mintAmount = ethers.parseEther("1000");
      const burnAmount = ethers.parseEther("500");
      
      await token.mintCENT(alice.address, mintAmount);
      
      await expect(token.connect(alice).burnCENT(burnAmount))
        .to.emit(token, "CENTBurned")
        .withArgs(alice.address, burnAmount, mintAmount - burnAmount);
    });
  });

  describe("Batch Burning", function () {
    it("Should batch burn tokens correctly", async function () {
      const { token, alice } = await loadFixture(deployFixture);
      
      const tokenIds = [1, 2];
      const mintAmounts = [ethers.parseEther("1000"), ethers.parseEther("2000")];
      const burnAmounts = [ethers.parseEther("500"), ethers.parseEther("1000")];
      
      await token.batchMint(alice.address, tokenIds, mintAmounts);
      await token.connect(alice).batchBurn(tokenIds, burnAmounts);
      
      expect(await token.balanceOf(alice.address, 1)).to.equal(mintAmounts[0] - burnAmounts[0]);
      expect(await token.balanceOf(alice.address, 2)).to.equal(mintAmounts[1] - burnAmounts[1]);
    });
  });

  describe("Pausable", function () {
    it("Should pause and unpause correctly", async function () {
      const { token, owner } = await loadFixture(deployFixture);
      
      await token.pause();
      expect(await token.paused()).to.be.true;
      
      await token.unpause();
      expect(await token.paused()).to.be.false;
    });

    it("Should prevent non-pauser from pausing", async function () {
      const { token, alice } = await loadFixture(deployFixture);
      
      const PAUSER_ROLE = await token.PAUSER_ROLE();
      await expect(token.connect(alice).pause())
        .to.be.revertedWithCustomError(token, "AccessControlUnauthorizedAccount");
    });
  });

  describe("Access Control", function () {
    it("Should prevent non-minter from minting", async function () {
      const { token, alice } = await loadFixture(deployFixture);
      
      const MINTER_ROLE = await token.MINTER_ROLE();
      await expect(token.connect(alice).mintCENT(alice.address, ethers.parseEther("1000")))
        .to.be.revertedWithCustomError(token, "AccessControlUnauthorizedAccount");
    });
  });

  describe("Edge Cases", function () {
    it("Should handle maximum supply correctly", async function () {
      const { token, alice } = await loadFixture(deployFixture);
      
      const maxSupply = ethers.parseEther("1000");
      await token.setMaxSupply(maxSupply);
      await token.mintCENT(alice.address, maxSupply);
      
      expect(await token.totalSupply()).to.equal(maxSupply);
    });

    it("Should track burned amounts correctly", async function () {
      const { token, alice } = await loadFixture(deployFixture);
      
      await token.mintCENT(alice.address, ethers.parseEther("1000"));
      await token.connect(alice).burnCENT(ethers.parseEther("300"));
      await token.connect(alice).burnCENT(ethers.parseEther("200"));
      
      expect(await token.getBurnedAmount(1)).to.equal(ethers.parseEther("500"));
    });
  });
});

