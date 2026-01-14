import { Wallet } from "zksync-ethers"

import { Deployer } from "@matterlabs/hardhat-zksync-deploy";

import * as hre from "hardhat"
import * as path from "path"

import * as dotenv from "dotenv"

dotenv.config()

export default async function(hre:any){
  console.log("Deploying Gateway on zksync");
  const wallet=new Wallet(process.env.WALLET_PRIVATE_KEY!);
  const deployer=new Deployer(hre , wallet);


  const artifact=await deployer.loadArtifact("MultiChainGateway");
  const owners=[
    wallet.address , "0x645145f71c22e2EBcD4fcf2c6D300b321cA37D3b" , "0x0fFDd42368714d1D7590778a27b714B594b9d9C3"
  ]

  const threshold=2;

  const gateway=await deployer.deploy(artifact,[owners , threshold]);

  const address= await gateway.getAddress();
  console.log(`Success --- gateway Address: ${address}`);
  
}