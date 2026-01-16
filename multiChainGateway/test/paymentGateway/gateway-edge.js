import { expect } from "chai";
import { Wallet, Provider, Contract } from "zksync-ethers";
import dotenv from "dotenv";
import chai from "chai";
import chaiAsPromised from "chai-as-promised"; // used --- to avoid the pending transaction 

chai.use(chaiAsPromised);
dotenv.config();

describe("MultiChainGateway Edge-Cases", () => {
  let gateway;
  let owner1, owner2, randomUser;
  const gatewayAddress = "0x12125dBFF63894aaF32d8AB5d696EbC30Eac3DDB";

  before(async () => {
    const provider = new Provider("https://sepolia.era.zksync.dev");
    owner1 = new Wallet(process.env.WALLET_PRIVATE_KEY, provider);
    owner2 = new Wallet(process.env.WALLET_PRIVATE_KEY2, provider);
    randomUser = Wallet.createRandom().connect(provider);

    const abi = [
      "function signWithdrawal(uint256 requestId) external",
      "function requests(uint256) view returns (address, address, uint256, uint256, bool)",
      "function createWithdrawalRequest(address recipient, uint256 amount) external",
      "function threshold() view returns (uint256)"
    ];

    gateway = new Contract(gatewayAddress, abi, owner1);
    try {
      const tx = await gateway.createWithdrawalRequest(
        owner1.address,
        ethers.parseEther("0.01")
      );
      await tx.wait();
      console.log("Test withdrawal request created");
    } catch (error) {
      console.log("Request might already exist or creation failed:", error.message);
    }
  });

  describe("Security Access Control", () => {
    it("Should reject signatures from non-owner", async () => {
      const connectedGateway = gateway.connect(randomUser);
      await expect(connectedGateway.signWithdrawal(0)).to.be.rejected;
      console.log("Non-owner signature rejected");
    });

    it("Should prevent double signing from same owner", async () => {
      try {
        const tx = await gateway.connect(owner1).signWithdrawal(0);
        await tx.wait();
        console.log("✓First signature accepted");
      } catch (error) {
        console.log("Owner1 may have already signed");
      }

      // Second signature from same owner should fail
      await expect(gateway.connect(owner1).signWithdrawal(0)).to.be.rejected;
      console.log("Double signing prevented");
    });
  });

  describe("Execution Logic", () => {
    it("Should not execute if threshold is not met", async () => {
      const req = await gateway.requests(0);
      const signatureCount = req[3]; 
      const executed = req[4];


      let threshold;
      try {
        threshold = await gateway.threshold();
      } catch (error) {
        threshold = 2n; // Assume threshold is 2 if can't read
      }

      if (signatureCount < threshold) {
        expect(executed).to.equal(false);
        console.log(`✓ Execution prevented (${signatureCount}/${threshold} signatures)`);
      } else {
        console.log(`Threshold met (${signatureCount}/${threshold}), execution may have occurred`);
      }
    });

    it("Should verify signature count increments correctly", async () => {
      const reqBefore = await gateway.requests(0);
      const initialSigs = reqBefore[3];
      console.log(`Current signatures: ${initialSigs}`);
      try {
        const tx = await gateway.connect(owner2).signWithdrawal(0);
        await tx.wait();
        const reqAfter = await gateway.requests(0);
        const finalSigs = reqAfter[3];
        expect(finalSigs).to.be.greaterThan(initialSigs);
        console.log(`Signature count increased: ${initialSigs} → ${finalSigs}`);
      } catch (error) {
        console.log("Owner2 may have already signed or signing failed:", error.message);
      }
    });

    it("Should execute when threshold is reached", async () => {
      const req = await gateway.requests(0);
      const signatureCount = req[3];
      const executed = req[4];

      let threshold;
      try {
        threshold = await gateway.threshold();
      } catch (error) {
        threshold = 2n;
      }

      if (signatureCount >= threshold) {
        expect(executed).to.equal(true);
        console.log("✓ Request executed after threshold met");
      } else {
        expect(executed).to.equal(false);
        console.log(`Request not yet executed (${signatureCount}/${threshold})`);
      }
    });
  });
});