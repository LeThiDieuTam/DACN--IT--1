import { ethers } from "ethers";
import artifact from "../abi/SupplyChainPayment.json";

const CONTRACT_ADDRESS = "0x5fbdb2315678afecb367f032d93f642f64180aa3";

// ⚠️ LẤY ABI ĐÚNG
const abi = artifact.abi;

export async function getContract() {
  if (!window.ethereum) {
    throw new Error("MetaMask chưa cài!");
  }

  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();

  return new ethers.Contract(CONTRACT_ADDRESS, abi, signer);
}

// 🟢 Tạo sản phẩm
export async function createProduct(id, name, buyer, priceEth) {
  if (!id || !name || !buyer || !priceEth) {
    throw new Error("Thiếu dữ liệu");
  }

  const contract = await getContract();

  const tx = await contract.createProduct(
    Number(id),
    name,
    buyer,
    ethers.parseEther(priceEth.toString())
  );

  await tx.wait();
}

// 💰 Deposit
export async function deposit(id, priceEth) {
  const contract = await getContract();

  const tx = await contract.deposit(id, {
    value: ethers.parseEther(priceEth.toString()),
  });

  await tx.wait();
}

// 🔄 Update status
export async function updateStatus(id, status) {
  const contract = await getContract();

  const tx = await contract.updateStatus(id, status);
  await tx.wait();
}

// 🔍 Get product
export async function getProduct(id) {
  const contract = await getContract();
  return await contract.getProduct(id);
}