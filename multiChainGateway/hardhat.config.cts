import { HardhatUserConfig } from "hardhat/config";
import "@matterlabs/hardhat-zksync";

const config: HardhatUserConfig = {
  zksolc: {
    version: "1.5.15",
    settings: {
      optimizer: {
        enabled: true,
      },
    },
  },
  defaultNetwork: "zkSyncSepolia",
  networks: {
    zkSyncSepolia: {
      url: "https://sepolia.era.zksync.dev",
      ethNetwork: "sepolia", 
      zksync: true,
      verifyURL: "https://explorer.sepolia.era.zksync.dev/api?module=contract&action=verify",
    },
  },
  solidity: {
    version: "0.8.24",
  },
};


export default config;