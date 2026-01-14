// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IERC20 {
    function transfer(address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
}

contract MultiChainGateway {
    address[] public owners;
    uint256 public requiredSignatures;

    struct WithdrawalRequest {
        address token;    
        address to;
        uint256 amount;
        uint256 signaturesCount;
        bool executed;
    }

    WithdrawalRequest[] public requests;
    mapping(uint256 => mapping(address => bool)) public isSigned;

    constructor(address[] memory _owners, uint256 _requiredSignatures) {
        owners = _owners;
        requiredSignatures = _requiredSignatures;
    }

    receive() external payable {}

    function depositERC20(address _token, uint256 _amount) external {
        bool success = IERC20(_token).transferFrom(msg.sender, address(this), _amount);
        require(success, "Token Transfer Failed");
    }

    function createWithdrawalRequest(address _token, address _to, uint256 _amount) external {
        require(isOwner(msg.sender), "Not owner");
        requests.push(WithdrawalRequest({
            token: _token,
            to: _to,
            amount: _amount,
            signaturesCount: 0,
            executed: false
        }));
    }

    function signWithdrawal(uint256 _requestId) external {
        require(isOwner(msg.sender), "Not Owner");
        require(!isSigned[_requestId][msg.sender], "Already Signed");
        
        WithdrawalRequest storage req = requests[_requestId];
        require(!req.executed, "Already Executed");

        req.signaturesCount++;
        isSigned[_requestId][msg.sender] = true;

        if (req.signaturesCount >= requiredSignatures) {
            executeWithdrawal(_requestId);
        }
    }

    function executeWithdrawal(uint256 _requestId) internal {
        WithdrawalRequest storage req = requests[_requestId];
        require(!req.executed, "Already done");
        
        req.executed = true; 

        if (req.token == address(0)) {
            (bool success, ) = payable(req.to).call{value: req.amount}("");
            require(success, "ETH Transfer Failed");
        } else {
            bool success = IERC20(req.token).transfer(req.to, req.amount);
            require(success, "ERC20 Transfer Failed");
        }
    }

    function isOwner(address _addr) public view returns (bool) {
        for (uint256 i = 0; i < owners.length; i++) {
            if (owners[i] == _addr) return true;
        }
        return false;
    }
}