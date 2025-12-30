# NFT 合约部署与发布指南

## 目录结构

```
demo/
├── contracts/
│   └── NFT.sol          # NFT 智能合约
├── metadata/
│   ├── 1.json           # NFT #1 元数据
│   └── 2.json           # NFT #2 元数据
├── images/              # NFT 图片目录（需自行创建）
│   ├── 1.png
│   └── 2.png
└── package.json
```

## 步骤一：准备 NFT 图片

1. 在项目根目录创建 `images/` 文件夹
2. 将您的 NFT 图片放入该文件夹，命名为 `1.png`、`2.png` 等

## 步骤二：上传图片到 IPFS

### 方式 A：使用 Pinata（推荐）

1. 访问 [Pinata](https://www.pinata.cloud/) 并注册账号
2. 点击 "Upload" -> "Folder"
3. 选择 `images/` 文件夹上传
4. 上传完成后，获取 CID（类似：`QmXxx...`）
5. 图片 URL 格式为：`ipfs://QmXxx.../1.png`

### 方式 B：使用 NFT.Storage（免费）

1. 访问 [NFT.Storage](https://nft.storage/) 并注册
2. 上传 `images/` 文件夹
3. 获取 CID

### 方式 C：使用 IPFS Desktop

1. 下载安装 [IPFS Desktop](https://docs.ipfs.tech/install/ipfs-desktop/)
2. 导入 `images/` 文件夹
3. 右键复制 CID

## 步骤三：更新元数据文件

上传图片后，修改 `metadata/` 目录下的 JSON 文件，将 `image` 字段更新为实际的 IPFS 地址：

```json
{
  "name": "MyNFT #1",
  "description": "This is my first NFT on IPFS",
  "image": "ipfs://你的图片文件夹CID/1.png",
  "attributes": [
    {
      "trait_type": "Background",
      "value": "Blue"
    },
    {
      "trait_type": "Rarity",
      "value": "Common"
    }
  ]
}
```

## 步骤四：上传元数据到 IPFS

使用同样的方式，将整个 `metadata/` 文件夹上传到 IPFS：

1. 上传 `metadata/` 文件夹
2. 获取元数据文件夹的 CID（例如：`QmMetadataCID123...`）
3. 记录下来，部署合约时需要用到

## 步骤五：部署合约

### 使用 Remix IDE（推荐新手）

1. 访问 [Remix IDE](https://remix.ethereum.org/)

2. 创建新文件 `NFT.sol`，复制合约代码

3. 编译合约：
   - 选择 Solidity 编译器版本 `0.8.20`
   - 点击 "Compile NFT.sol"

4. 部署合约：
   - 切换到 "Deploy & Run Transactions" 标签
   - Environment 选择 "Injected Provider - MetaMask"（连接您的钱包）
   - 选择要部署的网络（建议先用测试网）
   - 在 `baseTokenURI` 参数中填入：
     ```
     ipfs://QmMetadataCID123.../
     ```
     （注意末尾的 `/`）
   - 点击 "Deploy"
   - MetaMask 弹窗确认交易

5. 部署成功后，复制合约地址

## 步骤六：铸造 NFT

合约部署成功后，在 Remix 中调用 mint 函数：

### 方式 A：Owner 铸造给指定地址

调用 `mint` 函数：
- `to`: 接收 NFT 的钱包地址
- `ipfsHash`: `1.json`（因为 baseURI 已包含文件夹路径）

### 方式 B：公开铸造

调用 `publicMint` 函数：
- `ipfsHash`: `1.json`

## 步骤七：验证 NFT

### 方式 A：在 Etherscan 查看

1. 访问对应网络的 Etherscan
   - Sepolia: https://sepolia.etherscan.io/
   - 主网: https://etherscan.io/
2. 搜索您的合约地址
3. 在 "Read Contract" 中调用 `tokenURI(0)` 查看元数据地址
4. 在 "Read Contract" 中调用 `ownerOf(0)` 验证 NFT 所有者

### 方式 B：使用 Rarible 查看

1. 访问 [Rarible](https://rarible.com/)
2. 连接钱包
3. 进入个人主页查看您的 NFT
4. 测试网可访问 https://testnet.rarible.com/

### 方式 C：使用 NFTScan 查看

1. 访问 [NFTScan](https://www.nftscan.com/)
2. 搜索您的合约地址或钱包地址
3. 支持多链查看 NFT

### 方式 D：使用 Blockscout 查看（测试网推荐）

1. 访问 [Blockscout Sepolia](https://eth-sepolia.blockscout.com/)
2. 搜索您的合约地址
3. 在 "Tokens" 标签页查看 NFT

### 方式 E：直接查看元数据

1. 在 Remix 中调用 `tokenURI(tokenId)` 获取元数据 URI
2. 将 `ipfs://` 替换为 IPFS 网关地址访问：
   - https://ipfs.io/ipfs/你的CID
   - https://gateway.pinata.cloud/ipfs/你的CID
   - https://cloudflare-ipfs.com/ipfs/你的CID

## 推荐测试网络

| 网络 | 水龙头地址 | 区块浏览器 |
|------|-----------|-----------|
| Sepolia | https://www.alchemy.com/faucets/ethereum-sepolia | https://sepolia.etherscan.io/ |
| Holesky | https://holesky-faucet.pk910.de/ | https://holesky.etherscan.io/ |
| Polygon Amoy | https://faucet.polygon.technology/ | https://amoy.polygonscan.com/ |
| Base Sepolia | https://www.alchemy.com/faucets/base-sepolia | https://sepolia.basescan.org/ |

## 完整流程示例

```
1. 准备图片 images/1.png

2. 上传图片到 IPFS
   -> 获得 CID: QmImageFolder123

3. 更新 metadata/1.json 中的 image 字段
   -> "image": "ipfs://QmImageFolder123/1.png"

4. 上传 metadata 文件夹到 IPFS
   -> 获得 CID: QmMetadataFolder456

5. 部署合约
   -> baseTokenURI: "ipfs://QmMetadataFolder456/"

6. 调用 mint 函数
   -> to: 0xYourAddress
   -> ipfsHash: "1.json"

7. 最终 tokenURI
   -> ipfs://QmMetadataFolder456/1.json
```

## 常见问题

### Q: OpenSea 上看不到 NFT 图片？

A: 确保：
1. 元数据 JSON 格式正确
2. `image` 字段使用 `ipfs://` 协议
3. 等待 OpenSea 索引（可能需要几分钟）
4. 点击 "Refresh Metadata" 按钮

### Q: tokenURI 返回空？

A: 检查：
1. baseTokenURI 是否正确设置
2. mint 时 ipfsHash 是否正确传入
3. 调用 tokenURI 时使用正确的 tokenId（从 0 开始）

### Q: Gas 费用太高？

A: 建议：
1. 先在测试网部署测试
2. 选择 Gas 费用较低的时段
3. 考虑使用 Layer2 网络（如 Polygon）
