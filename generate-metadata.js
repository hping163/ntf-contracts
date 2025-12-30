const fs = require('fs');
const path = require('path');

// ============ 配置区域 ============
const config = {
  // 生成数量
  totalSupply: 49,

  // 起始编号
  startIndex: 1,

  // 集合名称
  collectionName: "Vortex",

  // NFT 描述
  description: "是NFT领域中象征至高专属权与顶级价值的稀缺藏品，以‘主权级’定位定义数字资产的尊享标杆",

  // IPFS 图片目录 CID（上传图片后替换）
  imageCID: "bafybeiamwj4i3pzcbkyduct6fisdeorbtvwubzsiv4ockgdqro2vrv5evi",

  // 图片格式
  imageExtension: ".png",

  // 输出目录
  outputDir: "./metadata",

  // 额外属性（可选）
  attributes: [
    { trait_type: "Background", value: "Blue" },
    { trait_type: "Rarity", value: "Common" }
  ]
};

// ============ 生成逻辑 ============

// 创建输出目录
function createOutputDir() {
  const outputPath = path.resolve(config.outputDir);
  if (!fs.existsSync(outputPath)) {
    fs.mkdirSync(outputPath, { recursive: true });
    console.log(`创建目录: ${outputPath}`);
  }
  return outputPath;
}

// 生成单个 JSON 元数据
function generateMetadata(tokenId) {
  return {
    name: `${config.collectionName} #${tokenId}`,
    description: config.description,
    image: `https://gateway.pinata.cloud/ipfs/${config.imageCID}/${tokenId}${config.imageExtension}`,
    attributes: config.attributes.map(attr => ({
      trait_type: attr.trait_type,
      value: attr.value
    }))
  };
}

// 批量生成所有 JSON 文件
function generateAllMetadata() {
  const outputPath = createOutputDir();
  const endIndex = config.startIndex + config.totalSupply - 1;

  console.log(`\n开始生成 ${config.totalSupply} 个 JSON 文件...`);
  console.log(`编号范围: ${config.startIndex} - ${endIndex}\n`);

  for (let i = config.startIndex; i <= endIndex; i++) {
    const metadata = generateMetadata(i);
    const filePath = path.join(outputPath, `${i}.json`);

    fs.writeFileSync(filePath, JSON.stringify(metadata, null, 2), 'utf8');

    // 每10个打印一次进度
    if (i % 10 === 0 || i === endIndex) {
      console.log(`已生成: ${i - config.startIndex + 1}/${config.totalSupply}`);
    }
  }

  console.log(`\n生成完成！文件保存在: ${outputPath}`);
  console.log(`\n示例文件内容 (${config.startIndex}.json):`);
  console.log(JSON.stringify(generateMetadata(config.startIndex), null, 2));
}

// 执行
generateAllMetadata();
