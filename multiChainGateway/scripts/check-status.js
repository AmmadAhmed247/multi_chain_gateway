import { Provider, Contract } from "zksync-ethers";

const GATEWAY_ADDRESS = "0x12125dBFF63894aaF32d8AB5d696EbC30Eac3DDB";

async function main() {
  const provider = new Provider("https://sepolia.era.zksync.dev");
  const abi = [
    "function requests(uint256) view returns (address, address, uint256, uint256, bool)",
    "function requiredSignatures() view returns (uint256)"
  ];
  const gateway = new Contract(GATEWAY_ADDRESS, abi, provider);

  const required = await gateway.requiredSignatures();
  console.log("🎯 Required Signatures:", required.toString());

  // Check last 3 requests (0, 1, 2)
  for (let i = 0; i < 3; i++) {
    try {
      const req = await gateway.requests(i);
      console.log(`\nRequest ID ${i}:`);
      console.log(`   - Signatures: ${req[3]}`);
      console.log(`   - Executed: ${req[4]}`);
    } catch (e) {
      break; 
    }
  }
}
main().catch(console.error);