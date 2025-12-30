const { ethers } = require('ethers');

// ============ 配置区域 ============
const config = {
  // RPC 节点地址
  rpcUrl: "https://rpc.poolz.finance/polygon",  // 替换为你的 RPC

  // 私钥（注意：生产环境建议使用环境变量）
  privateKey: "",  // 替换为你的私钥

  // NFT 合约地址
  contractAddress: "0xdfe61a2E6D2F7AD7A061e10c3F5D3df96062d4bE",  // 替换为你的合约地址

  // 批量 mint 配置
  startTokenId: 1,      // 起始 tokenId
  endTokenId: 49,       // 结束 tokenId
  batchSize: 10,        // 每批次 mint 数量（避免 gas 过高）

  // 接收 NFT 的地址（留空则使用签名者地址）
  recipientAddress: "0x2a5b53292358a001048F7878c20Fd0ed3C08cB74",

  // IPFS Hash 配置（你的合约 mint 函数需要 ipfsHash 参数）
  // 格式：tokenId.json，例如 "1.json", "2.json"
  ipfsHashSuffix: ".json",

  // 是否使用 batchMint（推荐，更省 gas）
  useBatchMint: true,

  // Gas 设置（可选）
  gasLimit: 300000,     // 单次 mint 的 gas limit
};

// NFT 合约 ABI（根据 NFT.sol 合约）
const contractABI = [
  // 单个 mint 函数: mint(address to, string ipfsHash)
  "function mint(address to, string memory ipfsHash) public",
  // 批量 mint 函数: batchMint(address[] tos, string[] ipfsHashes)
  "function batchMint(address[] memory tos, string[] memory ipfsHashes) external",
  // 更新 tokenURI
  "function updateTokenURI(uint256 tokenId, string memory ipfsHash) public",
  // 设置 baseURI
  "function setBaseURI(string memory baseTokenURI) external",
  // 查询函数
  "function ownerOf(uint256 tokenId) public view returns (address)",
  "function balanceOf(address owner) public view returns (uint256)",
  "function tokenURI(uint256 tokenId) public view returns (string memory)",
  // 角色相关
  "function MINTER_ROLE() public view returns (bytes32)",
  "function DEFAULT_ADMIN_ROLE() public view returns (bytes32)",
  "function hasRole(bytes32 role, address account) public view returns (bool)",
  "function grantRole(bytes32 role, address account) public",
  "function revokeRole(bytes32 role, address account) public",
];

// ============ 主逻辑 ============

async function main() {
  console.log("========================================");
  console.log("       NFT 批量 Mint 脚本");
  console.log("========================================\n");

  // 连接区块链
  const provider = new ethers.JsonRpcProvider(config.rpcUrl);
  const wallet = new ethers.Wallet(config.privateKey, provider);
  const contract = new ethers.Contract(config.contractAddress, contractABI, wallet);

  // 获取接收地址
  const recipient = config.recipientAddress || wallet.address;

  console.log(`签名者地址: ${wallet.address}`);
  console.log(`接收者地址: ${recipient}`);
  console.log(`合约地址: ${config.contractAddress}`);
  console.log(`Mint 范围: ${config.startTokenId} - ${config.endTokenId}`);
  console.log(`每批数量: ${config.batchSize}`);
  console.log(`使用 batchMint: ${config.useBatchMint}`);
  console.log("\n----------------------------------------\n");

  // 检查 MINTER_ROLE 权限
  try {
    const MINTER_ROLE = await contract.MINTER_ROLE();
    const hasMinterRole = await contract.hasRole(MINTER_ROLE, wallet.address);
    console.log(`MINTER_ROLE 权限: ${hasMinterRole ? '有权限' : '无权限'}`);
    if (!hasMinterRole) {
      console.log("错误：当前地址没有 MINTER_ROLE 权限，无法 mint！");
      return;
    }
  } catch (error) {
    console.log("警告：无法检查权限，继续执行...");
  }

  // 检查余额
  const balance = await provider.getBalance(wallet.address);
  console.log(`钱包余额: ${ethers.formatEther(balance)} ETH\n`);

  // 生成 tokenId 数组和对应的 ipfsHash
  const tokenIds = [];
  const ipfsHashes = [];
  for (let i = config.startTokenId; i <= config.endTokenId; i++) {
    tokenIds.push(i);
    ipfsHashes.push(`${i}${config.ipfsHashSuffix}`);  // 例如: "1.json"
  }

  console.log(`总共 ${tokenIds.length} 个 NFT`);
  console.log(`IPFS Hash 示例: ${ipfsHashes[0]}, ${ipfsHashes[1]}, ...\n`);

  // 根据配置选择 mint 方式
  if (config.useBatchMint) {
    await executeBatchMint(contract, recipient, ipfsHashes);
  } else {
    await executeSingleMint(contract, recipient, tokenIds, ipfsHashes);
  }
}

// 方式一：使用 batchMint（推荐，更省 gas）
async function executeBatchMint(contract, recipient, ipfsHashes) {
  // 分批处理
  const batches = [];
  for (let i = 0; i < ipfsHashes.length; i += config.batchSize) {
    batches.push(ipfsHashes.slice(i, i + config.batchSize));
  }

  console.log(`分 ${batches.length} 批处理（每批 ${config.batchSize} 个）\n`);

  let successCount = 0;
  let failCount = 0;

  for (let batchIndex = 0; batchIndex < batches.length; batchIndex++) {
    const batch = batches[batchIndex];
    const startId = batchIndex * config.batchSize + config.startTokenId;
    const endId = startId + batch.length - 1;

    console.log(`\n>>> 处理第 ${batchIndex + 1}/${batches.length} 批 (TokenIds: ${startId} - ${endId})`);

    try {
      // 构建接收地址数组（所有 NFT 都发给同一个地址）
      const recipients = new Array(batch.length).fill(recipient);

      console.log(`  调用 batchMint...`);

      const tx = await contract.batchMint(recipients, batch, {
        gasLimit: config.gasLimit * batch.length,
      });

      console.log(`  交易已发送: ${tx.hash}`);

      const receipt = await tx.wait();
      console.log(`  批量 Mint 成功! Block: ${receipt.blockNumber}, Gas: ${receipt.gasUsed.toString()}`);

      successCount += batch.length;
    } catch (error) {
      console.log(`  批量 Mint 失败: ${error.message}`);
      failCount += batch.length;
    }

    // 批次间延迟
    if (batchIndex < batches.length - 1) {
      console.log(`  等待 2 秒后继续下一批...`);
      await sleep(2000);
    }
  }

  printResult(successCount, failCount, ipfsHashes.length);
}

// 方式二：逐个 mint
async function executeSingleMint(contract, recipient, tokenIds, ipfsHashes) {
  // 分批处理
  const batches = [];
  for (let i = 0; i < tokenIds.length; i += config.batchSize) {
    batches.push({
      tokenIds: tokenIds.slice(i, i + config.batchSize),
      ipfsHashes: ipfsHashes.slice(i, i + config.batchSize),
    });
  }

  console.log(`分 ${batches.length} 批处理\n`);

  let successCount = 0;
  let failCount = 0;

  for (let batchIndex = 0; batchIndex < batches.length; batchIndex++) {
    const batch = batches[batchIndex];
    console.log(`\n>>> 处理第 ${batchIndex + 1}/${batches.length} 批`);

    for (let i = 0; i < batch.tokenIds.length; i++) {
      const tokenId = batch.tokenIds[i];
      const ipfsHash = batch.ipfsHashes[i];

      try {
        console.log(`  Minting #${tokenId} (${ipfsHash})...`);

        const tx = await contract.mint(recipient, ipfsHash, {
          gasLimit: config.gasLimit,
        });

        console.log(`  交易已发送: ${tx.hash}`);

        const receipt = await tx.wait();
        console.log(`  #${tokenId} Mint 成功! Block: ${receipt.blockNumber}`);

        successCount++;
      } catch (error) {
        console.log(`  #${tokenId} Mint 失败: ${error.message}`);
        failCount++;
      }
    }

    // 批次间延迟
    if (batchIndex < batches.length - 1) {
      console.log(`  等待 2 秒后继续下一批...`);
      await sleep(2000);
    }
  }

  printResult(successCount, failCount, tokenIds.length);
}

// 打印结果
function printResult(successCount, failCount, total) {
  console.log("\n========================================");
  console.log("              Mint 完成");
  console.log("========================================");
  console.log(`成功: ${successCount}`);
  console.log(`失败: ${failCount}`);
  console.log(`总计: ${total}`);
}

// 辅助函数：延迟
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// 执行
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
