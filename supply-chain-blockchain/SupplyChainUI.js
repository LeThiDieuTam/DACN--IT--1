import { useState } from "react";
import { ethers } from "ethers";

const CONTRACT_ADDRESS = "0xCc2b176aaA2917b5281e22502feC9F1c4C166c14";

// ⚠️ DÁN ABI THẬT TỪ HARDHAT VÀO ĐÂY
const ABI = [
  // createProduct(uint,string,address,uint)
  // deposit(uint)
  // updateStatus(uint,uint8)
  // getProduct(uint)
];

export default function App() {
  const [account, setAccount] = useState("");
  const [contract, setContract] = useState(null);
  const [status, setStatus] = useState("");

  // 📦 product create
  const [id, setId] = useState("");
  const [name, setName] = useState("");
  const [buyer, setBuyer] = useState("");
  const [price, setPrice] = useState("");

  // 💸 payment
  const [payId, setPayId] = useState("");

  // 🔍 track
  const [trackId, setTrackId] = useState("");
  const [product, setProduct] = useState(null);

  // 🔌 connect wallet
  const connectWallet = async () => {
    try {
      if (!window.ethereum) {
        setStatus("❌ Install MetaMask");
        return;
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      await provider.send("eth_requestAccounts", []);
      const signer = await provider.getSigner();

      const addr = await signer.getAddress();
      setAccount(addr);

      const ctr = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
      setContract(ctr);

      setStatus("✅ Wallet connected");
    } catch (e) {
      setStatus("❌ Connection failed");
    }
  };

  // 📦 create product (Farmer)
  const createProduct = async () => {
    try {
      const tx = await contract.createProduct(
        id,
        name,
        buyer,
        ethers.parseEther(price)
      );
      await tx.wait();
      setStatus("✅ Product created");
    } catch (e) {
      setStatus("❌ Create failed");
    }
  };

  // 💸 deposit (Buyer)
  const deposit = async () => {
    try {
      const tx = await contract.deposit(payId, {
        value: ethers.parseEther(price),
      });
      await tx.wait();
      setStatus("💰 Payment success");
    } catch (e) {
      setStatus("❌ Payment failed");
    }
  };

  // 🔍 track product
  const getProduct = async () => {
    try {
      const p = await contract.getProduct(trackId);

      setProduct({
        id: p[0].toString(),
        name: p[1],
        farmer: p[2],
        buyer: p[3],
        price: p[4].toString(),
        status: p[5].toString(),
        paid: p[6],
        completed: p[7],
      });

      setStatus("✅ Loaded product");
    } catch (e) {
      setStatus("❌ Not found");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-3xl mx-auto bg-white p-6 rounded-2xl shadow">

        <h1 className="text-2xl font-bold mb-2">
          🚀 Supply Chain Blockchain DApp
        </h1>

        <p className="text-sm mb-4">
          👤 {account || "Not connected"}
        </p>

        <button
          onClick={connectWallet}
          className="bg-blue-600 text-white px-4 py-2 rounded-xl mb-6"
        >
          Connect MetaMask
        </button>

        {/* ================= CREATE ================= */}
        <div className="border p-4 rounded-xl mb-4">
          <h2 className="font-bold">📦 Create Product (Farmer)</h2>

          <input placeholder="ID" className="border p-2 w-full mt-2"
            onChange={(e) => setId(e.target.value)} />

          <input placeholder="Name" className="border p-2 w-full mt-2"
            onChange={(e) => setName(e.target.value)} />

          <input placeholder="Buyer address" className="border p-2 w-full mt-2"
            onChange={(e) => setBuyer(e.target.value)} />

          <input placeholder="Price (ETH)" className="border p-2 w-full mt-2"
            onChange={(e) => setPrice(e.target.value)} />

          <button onClick={createProduct}
            className="bg-green-600 text-white px-4 py-2 rounded-xl mt-2">
            Create
          </button>
        </div>

        {/* ================= PAYMENT ================= */}
        <div className="border p-4 rounded-xl mb-4">
          <h2 className="font-bold">💸 Payment (Buyer)</h2>

          <input placeholder="Product ID" className="border p-2 w-full mt-2"
            onChange={(e) => setPayId(e.target.value)} />

          <button onClick={deposit}
            className="bg-purple-600 text-white px-4 py-2 rounded-xl mt-2">
            Pay
          </button>
        </div>

        {/* ================= TRACK ================= */}
        <div className="border p-4 rounded-xl mb-4">
          <h2 className="font-bold">🔍 Track Product</h2>

          <input placeholder="Product ID" className="border p-2 w-full mt-2"
            onChange={(e) => setTrackId(e.target.value)} />

          <button onClick={getProduct}
            className="bg-indigo-600 text-white px-4 py-2 rounded-xl mt-2">
            Track
          </button>

          {product && (
            <div className="mt-4 text-sm bg-gray-50 p-3 rounded-xl">
              <p>📦 Name: {product.name}</p>
              <p>👨‍🌾 Farmer: {product.farmer}</p>
              <p>🛒 Buyer: {product.buyer}</p>
              <p>💰 Price: {product.price}</p>
              <p>📍 Status: {product.status}</p>
              <p>✅ Paid: {product.paid ? "Yes" : "No"}</p>
              <p>🏁 Completed: {product.completed ? "Yes" : "No"}</p>
            </div>
          )}
        </div>

        {/* STATUS */}
        {status && (
          <div className="text-sm text-gray-700">
            {status}
          </div>
        )}

      </div>
    </div>
  );
}