import { Wallet, Provider, Contract } from "zksync-ethers";

const GATEWAY_ADDRESS = "0x12125dBFF63894aaF32d8AB5d696EbC30Eac3DDB";

const OWNER2_PRIVATE_KEY = "popat";
async function main() {
  const provider = new Provider("https://sepolia.era.zksync.dev");
  const wallet = new Wallet(OWNER2_PRIVATE_KEY, provider);

  const abi = [
    "function signWithdrawal(uint256 _requestId) external",
    "function requests(uint256) view returns (address, address, uint256, uint256, bool)"
  ];

  const gateway = new Contract(GATEWAY_ADDRESS, abi, wallet);

  console.log("Signing Withdrawal Request ID: 0 as Owner 2...");
  
  try {
    const tx = await gateway.signWithdrawal(0);
    console.log("Waiting for confirmation...");
    await tx.wait();
    console.log("Signed Successfully! Hash:", tx.hash);

    // Final Status Check
    const request = await gateway.requests(0);
    console.log("Final Status (Executed?):", request[4] ? "YES! 🎉" : "NO (Needs more signs)");
    if(request[4]) console.log("💰 Amount has been sent to your wallet!");
    
  } catch (err) {
    console.error("Signing Failed:", err.reason || err.message);
  }
}

main().catch(console.error);