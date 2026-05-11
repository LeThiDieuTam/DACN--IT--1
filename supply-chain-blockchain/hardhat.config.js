require("@nomicfoundation/hardhat-toolbox");

module.exports = {
  solidity: "0.8.20",
  networks: {
    ganache: {
      url: "http://127.0.0.1:7545",
      accounts: [
        "0x24b7721d2be22591434f1f412d6095e7d75fc46e69df77e7149362f8100745f2"
      ]
    }
  }
};