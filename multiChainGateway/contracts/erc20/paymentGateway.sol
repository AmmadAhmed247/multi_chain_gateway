// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract PayGateway {
    address[] public owners;
    uint256 public requiredSignatures;
    
    struct WithdrawalRequest {
        address to;
        uint256 amount;
        uint256 signatures;
        bool executed;
    }
    
    WithdrawalRequest[] public requests;
    mapping(uint256 => mapping(address => bool)) public hasSigned;
    mapping(address => bool) public isOwner;

    event PaymentReceived(address indexed customer, uint256 amount);

    constructor(address[] memory _owners, uint256 _required) {
        owners = _owners;
        requiredSignatures = _required;
        for(uint i=0; i < _owners.length; i++) isOwner[_owners[i]] = true;
    }

    // 1. Customer pays here
    receive() external payable {
        emit PaymentReceived(msg.sender, msg.value);
    }

    // 2. Merchant starts a withdrawal
    function requestWithdrawal(address _to, uint256 _amount) external {
        require(isOwner[msg.sender], "Not an owner");
        requests.push(WithdrawalRequest(_to, _amount, 0, false));
    }

    // 3. Other owners sign it
    function signWithdrawal(uint256 _id) external {
        require(isOwner[msg.sender], "Not an owner");
        require(!hasSigned[_id][msg.sender], "Already signed");
        
        requests[_id].signatures += 1;
        hasSigned[_id][msg.sender] = true;

        if (requests[_id].signatures >= requiredSignatures && !requests[_id].executed) {
            requests[_id].executed = true;
            (bool success, ) = payable(requests[_id].to).call{value: requests[_id].amount}("");
            require(success, "Transfer failed");
        }
    }
}