// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import '@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol';
import '@openzeppelin/contracts/access/Ownable.sol';
import '@openzeppelin/contracts/access/AccessControl.sol';

contract NFT is ERC721URIStorage, Ownable, AccessControl {
    bytes32 public constant MINTER_ROLE = keccak256('MINTER_ROLE');

    uint256 private _tokenId = 1;

    string private _baseTokenURI;

    event Mint(address to, uint256 tokenId);
    event UpdateTokenURI(uint256 tokenId, string ipfsHash);

    constructor(string memory name, string memory symbol, string memory baseTokenURI) ERC721(name, symbol) Ownable(msg.sender) {
        _baseTokenURI = baseTokenURI;
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(MINTER_ROLE, msg.sender);
    }

    function _baseURI() internal view virtual override returns (string memory) {
        return _baseTokenURI;
    }

    function setBaseURI(string memory baseTokenURI) external onlyOwner {
        _baseTokenURI = baseTokenURI;
    }

    function mint(address to, string memory ipfsHash) public onlyRole(MINTER_ROLE) {
        uint256 tokenId = _tokenId;
        _tokenId++;
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, ipfsHash);

        emit Mint(to, tokenId);
    }

    function batchMint(address[] memory tos, string[] memory ipfsHashes) external onlyRole(MINTER_ROLE) {
        require(tos.length > 0, 'the tos length is zero....');
        require(ipfsHashes.length > 0, 'this ipfsHashes length is zero....');
        require(tos.length == ipfsHashes.length, 'arrays length mismatch');
        for (uint256 i = 0; i < tos.length; i++) {
            mint(tos[i], ipfsHashes[i]);
        }
    }

    function updateTokenURI(uint256 tokenId, string memory ipfsHash) public onlyOwner {
        _setTokenURI(tokenId, ipfsHash);

        emit UpdateTokenURI(tokenId, ipfsHash);
    }

    function supportsInterface(bytes4 interfaceId) public view virtual override(ERC721URIStorage, AccessControl) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}
