const { Deployer } = require("@matterlabs/hardhat-zksync-deploy");
const { Wallet, Provider } = require("zksync-ethers");
const dotenv = require("dotenv");

dotenv.config();

module.exports = async function (hre) {
  console.log("Starting deployment of MultiChainGateway...");
  const provider = new Provider("https://sepolia.era.zksync.dev");
  const wallet = new Wallet(process.env.WALLET_PRIVATE_KEY, provider);
  const deployer = new Deployer(hre, wallet);
  const owners = [
    wallet.address, 
    "0x645145f71c22e2EBcD4fcf2c6D300b321cA37D3b", 
    "0x0A8010403eAC9BB9691F5809Ac5C9D913C905582" 
  ];
  const threshold = 2;


  const artifact = await deployer.loadArtifact("MultiChainGateway");

  
  console.log(" Deploying contract... (Make sure you have Sepolia ETH)");
  const gateway = await deployer.deploy(artifact, [owners, threshold]);

  const address = await gateway.getAddress();
  
  console.log("-----------------------------------------------");
  console.log(`MultiChainGateway deployed to: ${address}`);
  console.log(`Owners: ${owners.join(", ")}`);
  console.log(`Threshold: ${threshold}`);
  console.log("-----------------------------------------------");
  
};