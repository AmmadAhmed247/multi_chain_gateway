import { HardhatUserConfig } from "hardhat/config";
import "@matterlabs/hardhat-zksync";

const config: HardhatUserConfig = {
  zksolc: {
    version: "1.5.11",
    settings: {},
  },
  defaultNetwork: "zkSyncSepolia",
  networks: {
    zkSyncSepolia: {
      url: "https://sepolia.era.zksync.dev",
      ethNetwork: "sepolia", 
      zksync: true,
      verifyURL: "https://explorer.zksync.io/api?module=contract&action=verify",
    },
  },
  solidity: {
    version: "0.8.24",
  },
};

export default config;