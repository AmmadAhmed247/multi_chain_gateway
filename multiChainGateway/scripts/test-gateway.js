import { Wallet, Provider, Contract } from "zksync-ethers";
import * as dotenv from "dotenv";
dotenv.config();

const GATEWAY_ADDRESS = "0x12125dBFF63894aaF32d8AB5d696EbC30Eac3DDB";
const TOKEN_ADDRESS = "0x0000000000000000000000000000000000000000"; 

async function main() {
  const provider = new Provider("https://sepolia.era.zksync.dev");
  
  if (!process.env.WALLET_PRIVATE_KEY) {
    throw new Error("WALLET_PRIVATE_KEY is missing in .env file");
  }

  const wallet = new Wallet(process.env.WALLET_PRIVATE_KEY, provider);

  const abi = [
    "function createWithdrawalRequest(address _token, address _to, uint256 _amount) external",
    "function requests(uint256) view returns (address, address, uint256, uint256, bool)",
    "function isOwner(address) view returns (bool)"
  ];

  const gateway = new Contract(GATEWAY_ADDRESS, abi, wallet);

  console.log("🔍 Checking Owner Status for:", wallet.address);
  const isOwner = await gateway.isOwner(wallet.address);
  console.log("Is Owner:", isOwner);

  if (!isOwner) {
    console.log("Error: Ye wallet owner nahi hai. Please check owners list during deployment.");
    return;
  }

  console.log("Creating Withdrawal Request for 0.0001 ETH...");
  try {
    const tx = await gateway.createWithdrawalRequest(
      TOKEN_ADDRESS, 
      wallet.address, 
      "100000000000000" // 0.0001 ETH
    );
    
    console.log("Waiting for transaction...");
    const receipt = await tx.wait();
    console.log("Request Created! Transaction Hash:", receipt.hash);

    const request = await gateway.requests(0);
    console.log("Request Details (ID 0):", request);
  } catch (err) {
    console.error("Transaction Failed:", err.reason || err.message);
  }
}

main().catch((error) => {
  console.error("Script Error:", error);
});