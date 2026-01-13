import * as hre from "hardhat";

async function main() {
  const contractAddress = "0x8726b70F27A9E2c14844112428362aFff6599a22";
  const owner1 = "0x0fFDd42368714d1D7590778a27b714B594b9d9C3";
  const owner2 = "0x645145f71c22e2EBcD4fcf2c6D300b321cA37D3b";
  const threshold = 2;

  console.log("Verifying contract...");

  try {
    await hre.run("verify:verify", {
      address: contractAddress,
      contract: "contracts/PayGateway.sol:PayGateway", 
      constructorArguments: [[owner1, owner2], threshold],
    });
    console.log("Verification Successful!");
  } catch (error) {
    console.error("Verification Failed:", error);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});