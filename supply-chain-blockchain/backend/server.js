const express = require('express');
const cors = require('cors');
const { ethers } = require('ethers');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors());

// ================= CONFIG =================
const RPC = process.env.RPC || "http://127.0.0.1:7545";
const PRIVATE_KEY = process.env.PRIVATE_KEY;
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;

// ================= CONNECT =================
const provider = new ethers.JsonRpcProvider(RPC);
const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

// ABI FULL (MATCH CONTRACT)
const abi = [
  "function createProduct(uint id, string name, address buyer, uint price)",
  "function deposit(uint id) payable",
  "function updateStatus(uint id, uint status)",
  "function getProduct(uint id) view returns (tuple(uint id,string name,address farmer,address buyer,uint price,uint8 status,bool paid,bool completed))"
];

const contract = new ethers.Contract(CONTRACT_ADDRESS, abi, wallet);

// ================= HELPER =================
const handleError = (res, err) => {
  console.error(err);
  res.status(500).json({
    error: err.reason || err.message || "Server error"
  });
};

// ================= API =================

// CREATE PRODUCT
app.post('/create', async (req, res) => {
  try {
    const { id, name, buyer, price } = req.body;

    if (!id || !name || !buyer || !price) {
      return res.status(400).json({ error: "Missing fields" });
    }

    const tx = await contract.createProduct(
      id,
      name,
      buyer,
      ethers.parseEther(price.toString())
    );

    await tx.wait();

    res.json({
      success: true,
      tx: tx.hash
    });

  } catch (err) {
    handleError(res, err);
  }
});

// DEPOSIT
app.post('/deposit', async (req, res) => {
  try {
    const { id, amount } = req.body;

    if (!id || !amount) {
      return res.status(400).json({ error: "Missing fields" });
    }

    const tx = await contract.deposit(id, {
      value: ethers.parseEther(amount.toString())
    });

    await tx.wait();

    res.json({
      success: true,
      tx: tx.hash
    });

  } catch (err) {
    handleError(res, err);
  }
});

// UPDATE STATUS
app.post('/status', async (req, res) => {
  try {
    const { id, status } = req.body;

    if (id === undefined || status === undefined) {
      return res.status(400).json({ error: "Missing fields" });
    }

    const tx = await contract.updateStatus(id, status);
    await tx.wait();

    res.json({
      success: true,
      tx: tx.hash
    });

  } catch (err) {
    handleError(res, err);
  }
});

// GET PRODUCT
app.get('/product/:id', async (req, res) => {
  try {
    const p = await contract.getProduct(req.params.id);

    res.json({
      id: Number(p.id),
      name: p.name,
      farmer: p.farmer,
      buyer: p.buyer,
      price: ethers.formatEther(p.price),
      status: Number(p.status),
      paid: p.paid,
      completed: p.completed
    });

  } catch (err) {
    handleError(res, err);
  }
});

// TEST
app.get('/', (req, res) => {
  res.send("🚀 Backend running OK");
});

// ================= START =================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server: http://localhost:${PORT}`);
});