<template>
  <div class="container">
    <h1>🌾 Supply Chain Blockchain</h1>

    <!-- WALLET -->
    <button @click="connectWallet">
      {{ account ? "🟢 " + account : "Connect Wallet" }}
    </button>

    <hr />

    <!-- CREATE -->
    <h2>➕ Tạo sản phẩm</h2>

    <input v-model="product.name" placeholder="Tên sản phẩm" />

    <!-- chọn buyer -->
    <select v-model="product.buyer">
      <option disabled value="">Chọn buyer</option>
      <option v-for="acc in accounts" :key="acc" :value="acc">
        {{ acc }}
      </option>
    </select>

    <input v-model="product.price" placeholder="Price (ETH)" />

    <button @click="createProduct">Create</button>

    <hr />

    <!-- LOAD -->
    <h2>📦 Xem sản phẩm</h2>
    <input v-model="searchId" placeholder="Nhập ID" />
    <button @click="loadProduct">Load</button>

    <div v-if="data" class="card">
      <p><b>Name:</b> {{ data.name }}</p>
      <p><b>Farmer:</b> {{ data.farmer }}</p>
      <p><b>Buyer:</b> {{ data.buyer }}</p>
      <p><b>Price:</b> {{ data.price }} ETH</p>
      <p><b>Status:</b> {{ formatStatus(data.status) }}</p>
      <p><b>Paid:</b> {{ data.paid ? "✅" : "❌" }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { getContract } from "./utils/contract";
import { ethers } from "ethers";

const account = ref("");
const accounts = ref([]);

const product = ref({
  name: "",
  buyer: "",
  price: "",
});

const searchId = ref("");
const data = ref(null);

// connect wallet + load accounts
async function connectWallet() {
  const accs = await window.ethereum.request({
    method: "eth_requestAccounts",
  });

  account.value = accs[0];
  accounts.value = accs;
}

// CREATE
async function createProduct() {
  try {
    const { name, buyer, price } = product.value;

    if (!name || !buyer || !price) {
      alert("❌ Nhập đầy đủ!");
      return;
    }

    if (!ethers.isAddress(buyer)) {
      alert("❌ Buyer không hợp lệ!");
      return;
    }

    const contract = await getContract();

    const id = Date.now(); // auto id

    const tx = await contract.createProduct(
      id,
      name,
      buyer.trim(),
      ethers.parseEther(price.toString()),
    );

    await tx.wait();

    alert("✅ Tạo thành công! ID: " + id);
  } catch (err) {
    console.error(err);
    alert("❌ Lỗi: " + err.reason || err.message);
  }
}

// LOAD
async function loadProduct() {
  try {
    if (!searchId.value) {
      alert("Nhập ID!");
      return;
    }

    const contract = await getContract();
    const result = await contract.getProduct(searchId.value);

    data.value = {
      name: result.name,
      farmer: result.farmer,
      buyer: result.buyer,
      price: ethers.formatEther(result.price),
      status: result.status,
      paid: result.paid,
    };
  } catch (err) {
    console.error(err);
    alert("❌ Không tìm thấy sản phẩm");
  }
}

// format status
function formatStatus(status) {
  return ["🆕 Created", "🚚 InTransit", "✅ Delivered", "❌ Failed"][status];
}
</script>

<style>
.container {
  max-width: 700px;
  margin: auto;
  font-family: Arial;
}

input,
select {
  display: block;
  margin: 6px 0;
  padding: 10px;
  width: 100%;
}

button {
  padding: 10px 15px;
  margin-top: 10px;
  cursor: pointer;
  background: #42b883;
  border: none;
  color: white;
  border-radius: 5px;
}

.card {
  margin-top: 15px;
  padding: 15px;
  border-radius: 10px;
  background: #f5f5f5;
}
</style>
