const { ethers } = require('ethers');

// NFT 合约 ABI（只包含需要的方法）
const NFT_ABI = [
    'function setBaseURI(string memory baseTokenURI) external',
    'function owner() view returns (address)',
    'function name() view returns (string)',
    'function symbol() view returns (string)'
];

// 配置信息 - 请根据实际情况修改
const CONFIG = {
    // RPC 节点地址
    rpcUrl: 'https://rpc.poolz.finance/polygon', // BSC 主网
    // rpcUrl: 'https://data-seed-prebsc-1-s1.binance.org:8545/', // BSC 测试网

    // 已部署的 NFT 合约地址
    contractAddress: '0xdfe61a2E6D2F7AD7A061e10c3F5D3df96062d4bE',

    // 合约 owner 的私钥（注意：不要将私钥提交到代码仓库！）
    privateKey: '5a149ad69a578a71b14d21c36cb10c27dc34c22527fc4145572837875b818809',

    // 新的 baseURI
    newBaseURI: 'https://gateway.pinata.cloud/ipfs/bafybeia2yzke2qgihggzweuudqfon4zwpravhtvqlbq3ohf6rcxqp4kabi/'
};

async function setBaseURI() {
    try {
        // 创建 provider
        const provider = new ethers.JsonRpcProvider(CONFIG.rpcUrl);

        // 创建钱包
        const wallet = new ethers.Wallet(CONFIG.privateKey, provider);
        console.log('钱包地址:', wallet.address);

        // 创建合约实例
        const nftContract = new ethers.Contract(
            CONFIG.contractAddress,
            NFT_ABI,
            wallet
        );

        // 获取合约信息
        const name = await nftContract.name();
        const symbol = await nftContract.symbol();
        const owner = await nftContract.owner();
        console.log(`合约名称: ${name} (${symbol})`);
        console.log('合约 Owner:', owner);

        // 检查当前钱包是否是 owner
        if (wallet.address.toLowerCase() !== owner.toLowerCase()) {
            throw new Error('当前钱包不是合约 owner，无法调用 setBaseURI');
        }

        console.log('\n准备设置新的 BaseURI:', CONFIG.newBaseURI);

        // 调用 setBaseURI
        const tx = await nftContract.setBaseURI(CONFIG.newBaseURI);
        console.log('交易已发送，Hash:', tx.hash);

        // 等待交易确认
        console.log('等待交易确认...');
        const receipt = await tx.wait();
        console.log('交易已确认！');
        console.log('区块号:', receipt.blockNumber);
        console.log('Gas 使用:', receipt.gasUsed.toString());

        console.log('\nBaseURI 设置成功！');

    } catch (error) {
        console.error('错误:', error.message);
        process.exit(1);
    }
}

// 执行
setBaseURI();
