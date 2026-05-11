// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract SupplyChainPayment {

    // =========================
    // 🔐 ROLE SYSTEM
    // =========================
    enum Role { NONE, ADMIN, FARMER, BUYER }

    mapping(address => Role) public roles;

    event RoleUpdated(address user, Role role);

    modifier onlyRole(Role r) {
        require(roles[msg.sender] == r, "No permission");
        _;
    }

    constructor() {
        roles[msg.sender] = Role.ADMIN;
    }

    function setRole(address user, Role role) public onlyRole(Role.ADMIN) {
        roles[user] = role;
        emit RoleUpdated(user, role);
    }

    // =========================
    // ⛔ PAUSE SYSTEM (EMERGENCY)
    // =========================
    bool public paused = false;

    modifier whenNotPaused() {
        require(!paused, "Contract paused");
        _;
    }

    function togglePause() public onlyRole(Role.ADMIN) {
        paused = !paused;
    }

    // =========================
    // 📦 PRODUCT STRUCT
    // =========================
    enum Status {
        Created,
        Paid,
        Shipped,
        Delivered,
        Completed
    }

    struct Product {
        uint id;
        string name;
        address farmer;
        address buyer;
        uint price;
        Status status;
        bool isPaid;
        uint createdAt;
        uint updatedAt;
    }

    mapping(uint => Product) public products;

    // =========================
    // 📜 TRACEABILITY HISTORY
    // =========================
    struct History {
        Status status;
        uint timestamp;
    }

    mapping(uint => History[]) public productHistory;

    // =========================
    // 📡 EVENTS
    // =========================
    event ProductCreated(uint id, string name, address farmer, address buyer, uint price);
    event PaymentDeposited(uint id, address buyer, uint amount);
    event StatusUpdated(uint id, Status status);
    event PaymentReleased(uint id, address farmer, uint amount);

    // =========================
    // 📦 CREATE PRODUCT
    // =========================
    function createProduct(
        uint _id,
        string memory _name,
        address _buyer,
        uint _price
    ) public onlyRole(Role.FARMER) whenNotPaused {

        require(products[_id].id == 0, "Product exists");
        require(roles[_buyer] == Role.BUYER, "Invalid buyer");
        require(_buyer != msg.sender, "Buyer cannot be farmer");

        products[_id] = Product({
            id: _id,
            name: _name,
            farmer: msg.sender,
            buyer: _buyer,
            price: _price,
            status: Status.Created,
            isPaid: false,
            createdAt: block.timestamp,
            updatedAt: block.timestamp
        });

        productHistory[_id].push(History(Status.Created, block.timestamp));

        emit ProductCreated(_id, _name, msg.sender, _buyer, _price);
    }

    // =========================
    // 💰 DEPOSIT PAYMENT
    // =========================
    function deposit(uint _id)
        public
        payable
        onlyRole(Role.BUYER)
        whenNotPaused
    {
        Product storage p = products[_id];

        require(msg.sender == p.buyer, "Not buyer");
        require(!p.isPaid, "Already paid");
        require(msg.value == p.price, "Wrong amount");

        p.isPaid = true;
        p.status = Status.Paid;
        p.updatedAt = block.timestamp;

        productHistory[_id].push(History(Status.Paid, block.timestamp));

        emit PaymentDeposited(_id, msg.sender, msg.value);
    }

    // =========================
    // 🚚 UPDATE STATUS (FARMER)
    // =========================
    function updateStatus(uint _id, Status _status)
        public
        onlyRole(Role.FARMER)
        whenNotPaused
    {
        Product storage p = products[_id];

        require(msg.sender == p.farmer, "Not farmer");
        require(p.isPaid, "Not paid yet");

        p.status = _status;
        p.updatedAt = block.timestamp;

        productHistory[_id].push(History(_status, block.timestamp));

        emit StatusUpdated(_id, _status);
    }

    // =========================
    // 💸 RELEASE PAYMENT (ADMIN)
    // =========================
    function releasePayment(uint _id)
        public
        onlyRole(Role.ADMIN)
    {
        Product storage p = products[_id];

        require(p.isPaid, "Not paid");
        require(p.status == Status.Delivered, "Not delivered yet");

        uint amount = p.price;
        p.price = 0;
        p.status = Status.Completed;
        p.updatedAt = block.timestamp;

        payable(p.farmer).transfer(amount);

        productHistory[_id].push(History(Status.Completed, block.timestamp));

        emit PaymentReleased(_id, p.farmer, amount);
    }

    // =========================
    // 🔍 VIEW PRODUCT
    // =========================
    function getProduct(uint _id) public view returns (
        uint,
        string memory,
        address,
        address,
        uint,
        Status,
        bool,
        uint,
        uint
    ) {
        Product memory p = products[_id];

        return (
            p.id,
            p.name,
            p.farmer,
            p.buyer,
            p.price,
            p.status,
            p.isPaid,
            p.createdAt,
            p.updatedAt
        );
    }

    // =========================
    // 📜 HISTORY VIEW
    // =========================
    function getHistory(uint _id) public view returns (History[] memory) {
        return productHistory[_id];
    }

    // =========================
    // 🧯 EMERGENCY WITHDRAW
    // =========================
    function withdrawETH() public onlyRole(Role.ADMIN) {
        payable(msg.sender).transfer(address(this).balance);
    }
}