const { ethers } = require("hardhat");

async function main() {
    const [deployer] = await ethers.getSigners();

    console.log("Deploying from:", deployer.address);

    const balance = await ethers.provider.getBalance(deployer.address);
    console.log("Balance:", ethers.formatEther(balance));

    const Contract = await ethers.getContractFactory("SupplyChainPayment");
    const contract = await Contract.deploy();

    await contract.waitForDeployment();

    console.log("CONTRACT_ADDRESS:", await contract.getAddress());
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});